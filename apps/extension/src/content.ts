import type {
  AdapterContext,
  PolicyAction,
  PolicyEvaluationResult,
  ExtensionConfig,
  IncidentAction,
  SiteAdapter,
  RiskResult,
  ActionRiskContext,
  AiActionRisk,
} from "@scamshield/shared-types";
import { detect } from "@scamshield/detection-engine";
import { evaluatePolicies } from "@scamshield/policy-engine";
import { calculateRisk } from "@scamshield/risk-engine";
import { createReplayRecord, buildLeakReplayPreview } from "@scamshield/replay-engine";
import { classifyActionRisk } from "@scamshield/ai-engine";
import { getAdapterForUrl } from "./adapters";
import { showOverlay } from "./overlay/overlay";
import { collectPageContext } from "./context/page-context";
import { attachFormProtection, showRiskWarning, type UserAction } from "./adapters/generic-form";
import type { RiskAssessment } from "./intelligence/risk-classifier";

const CLIENT_VERSION = "0.3.0";
const CONFIG_LOAD_TIMEOUT_MS = 3000;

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
/** Current UI theme, read from storage once on init. */
let currentTheme: "light" | "dark" = "dark";
/** True once init() has completed — gates handlers that depend on adapter/config. */
let isInitialized = false;

// ── Behaviour signal tracking ─────────────────────────────────────────────────

/** Tracks the time when the page first loaded — used for fast-submit detection. */
const pageLoadTime = Date.now();

/** True if the user pasted data into the input rather than typing it. */
let hasPastedData = false;

// ── Page context extraction ────────────────────────────────────────────────────

/**
 * Extracts page context for the AI action risk classifier.
 * Must be called fresh on each submission (SPAs change their DOM dynamically).
 */
function extractPageContext(): {
  pageTitle: string;
  pageTextSnippet: string;
  formLabels: string[];
} {
  const pageTitle = document.title ?? "";
  const pageTextSnippet = (document.body?.innerText ?? "").slice(0, 500);
  const formLabels = Array.from(document.querySelectorAll<HTMLElement>("label"))
    .map((el) => el.innerText.trim().toLowerCase())
    .filter((text) => text.length > 0 && text.length < 100);
  return { pageTitle, pageTextSnippet, formLabels };
}

/**
 * Initialize the content script.
 * Detects which AI tool is active, loads config, and installs hooks.
 * Also initializes scam detection by collecting page context and attaching form protection.
 */
async function init() {
  const url = window.location.href;
  const adapter = getAdapterForUrl(url);

  if (!adapter) {
    // Not on a supported AI tool site, but still run scam detection
    initScamDetection();
    return;
  }

  currentAdapter = adapter;

  // Load theme preference
  const stored = await chrome.storage.local.get("theme");
  currentTheme = stored.theme === "light" ? "light" : "dark";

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
    attachFormProtection((action: UserAction, risk: RiskAssessment) => {
      if (risk.shouldWarn || risk.shouldBlock) {
        showRiskWarning(risk, () => {
          // Default behavior if user proceeds
        });
      }
    });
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

  // Run AI engine risk classification
  const { pageTitle, pageTextSnippet, formLabels } = extractPageContext();
  const fastSubmit = Date.now() - pageLoadTime < 3000;
  const aiContext: ActionRiskContext = {
    destinationUrl: window.location.href,
    pageTitle,
    pageTextSnippet,
    formLabels,
    detectedCategories: detectionResult.categories,
    matchCount: detectionResult.matches.length,
    userAction: "prompt_send",
    behaviorSignals: {
      pastedSensitiveData: hasPastedData,
      fastSubmit,
    },
  };
  const aiRisk: AiActionRisk = classifyActionRisk(aiContext);
  hasPastedData = false; // reset for next submission

  // Run risk assessment (composite score with category weights, correlations,
  // destination multiplier — more nuanced than detection severity alone)
  const riskResult: RiskResult = calculateRisk(detectionResult, toolId);

  // Run policy evaluation
  const policyResult = evaluatePolicies(detectionResult, config?.policies ?? [], toolId);

  // Merge: use the stricter of policy action and risk recommendation
  const finalAction = mergeActions(policyResult.finalAction, riskResult.recommendation);

  // Build Leak Replay preview — masked values only, never stored
  const leakPreview = buildLeakReplayPreview(detectionResult.matches);

  // Policy: critical risk combined with a high-value category cannot be overridden.
  // "If the user can override, how are you really preventing leakage?" — judges.
  // For these categories + critical level, the answer is: they can't.
  const BLOCK_ONLY_CATEGORIES = new Set<import("@scamshield/shared-types").DetectionCategory>([
    "secret",
    "credit_card",
    "iban",
  ]);
  const allowOverride =
    !(
      riskResult.level === "critical" &&
      detectionResult.categories.some((c) => BLOCK_ONLY_CATEGORIES.has(c))
    );

  if (finalAction === "allow") {
    return { allowed: true };
  }

  // Show overlay and wait for user decision
  return new Promise((resolve) => {
    showOverlay({
      action: finalAction,
      categories: detectionResult.categories,
      reasons: policyResult.reasons,
      userMessage: policyResult.userMessage,
      // Pass raw text + matches so the overlay can compute the redacted version
      originalText: text,
      matches: detectionResult.matches,
      theme: currentTheme,
      riskScore: riskResult.score,
      riskLevel: riskResult.level,
      riskSignals: riskResult.signals,
      leakPreview,
      allowOverride,
      aiRisk,

      onContinue: () => {
        reportIncident(
          toolId,
          "allow_after_warning",
          detectionResult.categories,
          detectionResult.severityScore,
          policyResult.matchedPolicyIds,
          riskResult,
        );
        storeReplayRecord(
          toolId,
          detectionResult.categories,
          detectionResult.matches.length,
          text.length,
          riskResult,
          policyResult,
          "allow_after_warning",
        );
        resolve({ allowed: true, action: "warn", result: policyResult });
      },

      onGoBack: () => {
        const action: IncidentAction = finalAction === "block" ? "block" : "warn";
        reportIncident(
          toolId,
          action,
          detectionResult.categories,
          detectionResult.severityScore,
          policyResult.matchedPolicyIds,
          riskResult,
        );
        storeReplayRecord(
          toolId,
          detectionResult.categories,
          detectionResult.matches.length,
          text.length,
          riskResult,
          policyResult,
          action,
        );
        resolve({
          allowed: false,
          action: finalAction,
          result: policyResult,
        });
      },

      onSendRedacted: (redactedText: string) => {
        // Put the sanitised text into the input field, then let the adapter
        // re-dispatch the send event via the resolved promise.
        currentAdapter?.setInputText(redactedText);
        reportIncident(
          toolId,
          "allow_after_warning",
          detectionResult.categories,
          detectionResult.severityScore,
          policyResult.matchedPolicyIds,
          riskResult,
        );
        storeReplayRecord(
          toolId,
          detectionResult.categories,
          detectionResult.matches.length,
          text.length,
          riskResult,
          policyResult,
          "allow_after_warning",
        );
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

  // Handle risk assessment updates from the background
  if (message.type === "RISK_UPDATED") {
    const assessment: RiskAssessment = message.payload;
    // Store assessment for later use if needed
    // UI is handled by showRiskWarning which is called from attachFormProtection
    return;
  }
});

// Keep currentTheme in sync when the user toggles it in the popup
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes["theme"]) {
    const newTheme = changes["theme"].newValue;
    currentTheme = newTheme === "light" ? "light" : "dark";
  }
});

// Initialize when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
