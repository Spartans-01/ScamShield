import type {
  AdapterContext,
  DetectionCategory,
  PolicyAction,
  PolicyEvaluationResult,
  ExtensionConfig,
  IncidentAction,
  SiteAdapter,
  RiskResult,
} from "@scamshield/shared-types";
import { detect } from "@scamshield/detection-engine";
import { evaluatePolicies } from "@scamshield/policy-engine";
import { calculateRisk } from "@scamshield/risk-engine";
import { createReplayRecord } from "@scamshield/replay-engine";
import { getAdapterForUrl } from "./adapters";
import { showOverlay } from "./overlay/overlay";
import { collectPageContext } from "./context/page-context";
import { attachFormProtection } from "./adapters/generic-form";
import { setTheme, showToast } from "./ui/shell";
import { t } from "./i18n";

const CLIENT_VERSION = "0.3.0";
const CONFIG_LOAD_TIMEOUT_MS = 3000;

/** At critical risk these may only leave as cleaned text. */
const NEVER_SEND = new Set<DetectionCategory>(["secret", "credit_card", "iban"]);

const FALLBACK_CONFIG: ExtensionConfig = {
  policies: [],
  customPatterns: [],
  settings: {
    storeRedactedPreview: false,
    enabledTools: ["chatgpt", "claude", "gemini", "perplexity", "gmail", "outlook"],
  },
};

let config: ExtensionConfig | null = null;
/** Module-level adapter reference — needed to set input text for redacted sends. */
let currentAdapter: SiteAdapter | null = null;
/** True once init() has completed — gates handlers that depend on adapter/config. */
let isInitialized = false;

// ── Behaviour signal tracking ─────────────────────────────────────────────────

/** True if the user pasted data into the input rather than typed it. */
let hasPastedData = false;

/**
 * Initialize the content script.
 * Detects which AI tool is active, loads config, and installs hooks.
 * Also initializes scam detection by collecting page context and attaching form protection.
 */
async function init() {
  setTheme((await chrome.storage.local.get("theme")).theme);

  const url = window.location.href;
  const adapter = getAdapterForUrl(url);

  if (!adapter) {
    // Not on a supported AI tool site, but still run scam detection
    initScamDetection();
    return;
  }

  currentAdapter = adapter;

  // Load config from background
  config = await loadConfig();

  // Report usage event
  reportUsageEvent(adapter.id, window.location.hostname);

  // Set up adapter context
  const ctx: AdapterContext = {
    toolId: adapter.id,
    domain: window.location.hostname,
    onBeforeSend: (text: string) => handleBeforeSend(text, adapter.id),
    onPaste: () => {
      hasPastedData = true;
    },
  };

  adapter.installHooks(ctx);
  isInitialized = true;

  // Also initialize scam detection
  initScamDetection();
}

/**
 * Initialize scam detection: collect page context and attach form protection.
 */
function initScamDetection() {
  try {
    // Collect and send page context to background
    const pageContext = collectPageContext();
    chrome.runtime.sendMessage({
      type: "PAGE_CONTEXT",
      payload: pageContext,
    }).catch(() => {
      // Background might not be ready yet
    });

    // Attach form interception and link click protection
    attachFormProtection();
  } catch (err) {
    console.error("[ScamShield] Failed to initialize scam detection:", err);
  }
}

async function loadConfig(): Promise<ExtensionConfig> {
  const request = new Promise<ExtensionConfig>((resolve) => {
    chrome.runtime.sendMessage({ type: "GET_CONFIG" }, (response) => {
      resolve(response?.config ?? FALLBACK_CONFIG);
    });
  });
  const timeout = new Promise<ExtensionConfig>((resolve) => {
    setTimeout(() => resolve(FALLBACK_CONFIG), CONFIG_LOAD_TIMEOUT_MS);
  });
  return Promise.race([request, timeout]);
}

// ── Before-send handler ───────────────────────────────────────────────────────

async function handleBeforeSend(
  text: string,
  toolId: string,
): Promise<{
  allowed: boolean;
  action?: PolicyAction;
  result?: PolicyEvaluationResult;
}> {
  // Guard: if init() hasn't finished yet, adapter/config may be incomplete.
  // Fail open (same posture as the fallback config) rather than crash.
  if (!isInitialized || !currentAdapter) {
    return { allowed: true };
  }

  // Run detection
  const detectionResult = detect(text, config?.customPatterns ?? [], []);

  // If nothing detected, allow
  if (detectionResult.matches.length === 0) {
    hasPastedData = false;
    return { allowed: true };
  }

  hasPastedData = false; // reset for next submission

  // Run risk assessment (composite score with category weights, correlations,
  // destination multiplier — more nuanced than detection severity alone)
  const riskResult: RiskResult = calculateRisk(detectionResult, toolId);

  // Run policy evaluation
  const policyResult = evaluatePolicies(detectionResult, config?.policies ?? [], toolId);

  // Use the stricter of the two. An email warns but is never blocked: a bank
  // detail that goes to one chosen person can be exactly what was meant.
  const strictest = mergeActions(policyResult.finalAction, riskResult.recommendation);
  if (strictest === "allow") return { allowed: true };
  const isEmail = currentAdapter.isEmailAdapter === true;
  const finalAction: PolicyAction = isEmail ? "warn" : strictest;

  // Keys, card numbers and bank accounts at critical risk cannot be sent as they are.
  const allowOverride =
    isEmail ||
    riskResult.level !== "critical" ||
    !detectionResult.categories.some((c) => NEVER_SEND.has(c));

  /** Counts the outcome in the popup and keeps a record without any text. */
  const record = (actionTaken: IncidentAction, cleaned = false) => {
    reportIncident(
      toolId,
      actionTaken,
      detectionResult.categories,
      detectionResult.severityScore,
      policyResult.matchedPolicyIds,
      riskResult,
      cleaned,
    );
    storeReplayRecord(
      toolId,
      detectionResult.categories,
      detectionResult.matches.length,
      text.length,
      riskResult,
      policyResult,
      actionTaken,
    );
  };

  // Show the window and wait for the person's decision
  return new Promise((resolve) => {
    showOverlay({
      action: finalAction,
      toolId,
      categories: detectionResult.categories,
      // Without a matching rule these are notes of the engine, not of the company
      reasons: policyResult.matchedPolicyIds.length ? policyResult.reasons : [],
      userMessage: policyResult.userMessage,
      originalText: text,
      matches: detectionResult.matches,
      riskScore: riskResult.score,
      riskLevel: riskResult.level,
      riskSignals: riskResult.signals,
      allowOverride,

      onContinue: () => {
        record("allow_after_warning");
        resolve({ allowed: true, action: "warn", result: policyResult });
      },

      onGoBack: () => {
        record(finalAction === "block" ? "block" : "warn");
        resolve({ allowed: false, action: finalAction, result: policyResult });
      },

      onSendRedacted: (redactedText: string) => {
        // Put the cleaned text into the input field, then let the adapter
        // send it once this promise resolves.
        currentAdapter?.setInputText(redactedText);
        record("allow_after_warning", true);
        showToast(t("toast_clean_sent"));
        resolve({ allowed: true, action: finalAction, result: policyResult });
      },
    });
  });
}

/**
 * Returns the stricter of two policy actions (block > warn > allow).
 */
function mergeActions(a: PolicyAction, b: PolicyAction): PolicyAction {
  if (a === "block" || b === "block") return "block";
  if (a === "warn" || b === "warn") return "warn";
  return "allow";
}

function reportUsageEvent(toolId: string, domain: string) {
  chrome.runtime.sendMessage({
    type: "USAGE_EVENT",
    payload: {
      toolId,
      domain,
      timestamp: new Date().toISOString(),
      clientVersion: CLIENT_VERSION,
      browser: navigator.userAgent,
    },
  });
}

function storeReplayRecord(
  toolId: string,
  categories: import("@scamshield/shared-types").DetectionCategory[],
  matchCount: number,
  originalTextLength: number,
  riskResult: RiskResult,
  policyResult: PolicyEvaluationResult,
  actionTaken: IncidentAction,
): void {
  const record = createReplayRecord({
    toolId,
    domain: window.location.hostname,
    categories,
    matchCount,
    originalTextLength,
    riskResult,
    policyResult,
    actionTaken,
  });
  chrome.runtime.sendMessage({ type: "REPLAY_RECORD", payload: record });
}

function reportIncident(
  toolId: string,
  actionTaken: IncidentAction,
  categories: string[],
  severityScore: number,
  matchedPolicyIds: string[],
  riskResult?: RiskResult,
  cleaned = false,
) {
  chrome.runtime.sendMessage({
    type: "INCIDENT",
    payload: {
      toolId,
      domain: window.location.hostname,
      actionTaken,
      categories,
      severityScore,
      matchedPolicyIds,
      riskScore: riskResult?.score,
      riskLevel: riskResult?.level,
      cleaned,
      timestamp: new Date().toISOString(),
      clientVersion: CLIENT_VERSION,
      browser: navigator.userAgent,
    },
  });
}

// ── Prompt insertion ──────────────────────────────────────────────────────────

/**
 * Listens for INSERT_PROMPT messages forwarded by the background service.
 * The popup sends these when the user clicks "Verwenden" on a prompt.
 */
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "INSERT_PROMPT") {
    if (currentAdapter) {
      currentAdapter.setInputText(message.payload.content as string);
      sendResponse({ success: true });
    } else {
      sendResponse({ success: false, reason: "No active adapter" });
    }
    return true;
  }

});

// Follow the theme chosen in the popup
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes["theme"]) setTheme(changes["theme"].newValue);
});

// Initialize when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
