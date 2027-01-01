import type { ExtensionConfig, Prompt, ReplayRecord } from "@scamshield/shared-types";
import { fetchDomainIntelligence, quickDomainRisk } from "./intelligence/domain-intel";
import { checkURLReputation } from "./intelligence/url-reputation";
import { classifyActionRisk, fallbackRisk, type RiskAssessment } from "./intelligence/risk-classifier";
import type { PageContext } from "./context/page-context";
import type { UserAction } from "./adapters/generic-form";
import { t } from "./i18n";

const API_BASE_URL = "http://localhost:3000/api/extension";

let cachedConfig: ExtensionConfig | null = null;
let configFetchedAt = 0;
const CONFIG_TTL_MS = 5 * 60 * 1000;

const MAX_RECENT = 12;
const MAX_REPLAY = 50;

// ─── Per-tab state cache for scam detection ──────────────────────────────────
interface TabState {
  pageContext: PageContext | null;
  lastAssessment: RiskAssessment | null;
  domainFetched: boolean;
}

const tabState = new Map<number, TabState>();

function getTabState(tabId: number): TabState {
  if (!tabState.has(tabId)) {
    tabState.set(tabId, { pageContext: null, lastAssessment: null, domainFetched: false });
  }
  return tabState.get(tabId)!;
}

/**
 * Background service worker.
 * Handles communication between content scripts, popup, and the backend API.
 * Also orchestrates scam detection and risk assessment.
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const tabId = sender.tab?.id;

  switch (message.type) {
    case "GET_CONFIG":
      getConfig().then((config) => sendResponse({ config }));
      return true;

    case "GET_STATS":
      getStats().then((stats) => sendResponse(stats));
      return true;

    case "USAGE_EVENT":
      sendUsageEvent(message.payload);
      break;

    case "INCIDENT":
      handleIncident(message.payload);
      break;

    // ── Prompt library ────────────────────────────────────────────────────────

    case "GET_PROMPTS":
      getPrompts().then((prompts) => sendResponse(prompts));
      return true;

    case "SAVE_PROMPT":
      savePersonalPrompt(message.payload as Prompt).then(() => sendResponse({ success: true }));
      return true;

    case "DELETE_PROMPT":
      deletePersonalPrompt(message.payload.id as string).then(() =>
        sendResponse({ success: true }),
      );
      return true;

    case "INSERT_PROMPT":
      // Forward the prompt content to the active tab's content script.
      forwardToActiveTab(message.payload).then((result) => sendResponse(result));
      return true;

    // ── Replay Engine ────────────────────────────────────────────────

    case "REPLAY_RECORD":
      saveReplayRecord(message.payload as ReplayRecord);
      break;

    case "GET_REPLAY_HISTORY":
      getReplayHistory().then((records) => sendResponse({ records }));
      return true;

    case "CLEAR_REPLAY_HISTORY":
      clearReplayHistory().then(() => sendResponse({ success: true }));
      return true;

    // ── Scam Detection Engine ────────────────────────────────────────────────

    case "PAGE_CONTEXT":
      if (tabId) {
        handlePageContext(tabId, message.payload as PageContext);
        sendResponse({ ok: true });
      }
      break;

    case "ASSESS_RISK":
      if (tabId) {
        handleRiskAssessment(tabId, message.payload as UserAction).then(sendResponse);
        return true; // Keep the message channel open for async response
      }
      break;

    case "GET_TAB_ASSESSMENT":
      if (tabId) {
        sendResponse(getTabState(tabId).lastAssessment);
      }
      break;

    // ── ML Service proxy ─────────────────────────────────────────────────────
    // Content scripts run on HTTPS pages and cannot fetch http://localhost.
    // The background service worker is exempt from mixed-content blocking.

    case "ML_PREDICT":
      queryMLBackend(message.url as string).then((result) => sendResponse({ result }));
      return true;

    // ── Email full-pipeline scanner ──────────────────────────────────────────
    // Runs ML + domain intel (WHOIS) + URL reputation (Safe Browsing + URLScan)
    // in parallel for a list of email links.

    case "EMAIL_SCAN_LINKS":
      handleEmailScanLinks(message.urls as string[]).then(sendResponse);
      return true;
  }
});

// ── ML Service proxy ────────────────────────────────────────────────────────

const ML_SERVICE_URL = "http://localhost:8000/predict";
const ML_TIMEOUT_MS = 2000;

async function queryMLBackend(url: string): Promise<object | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ML_TIMEOUT_MS);
  try {
    const res = await fetch(ML_SERVICE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// ── Email link scanner ────────────────────────────────────────────────────

interface EmailLinkAnalysis {
  url: string;
  mlRiskScore: number;
  mlIsPhishing: boolean;
  mlRiskLevel: string;
  mlExplanation: string;
  isKnownMalicious: boolean;
  safeBrowsingThreats: string[];
  urlScanVerdict: string | null;
  urlScanScore: number | null;
  domainAgeInDays: number | null;
  isNewDomain: boolean;
  isVeryNewDomain: boolean;
  isSuspiciousTLD: boolean;
  hasHomoglyphs: boolean;
  overallScore: number;
  reasons: string[];
  isSuspicious: boolean;
}

async function handleEmailScanLinks(urls: string[]): Promise<{ results: EmailLinkAnalysis[] }> {
  const capped = urls.slice(0, 10);
  const results = await Promise.all(capped.map(analyzeEmailLink));
  return { results };
}

async function analyzeEmailLink(url: string): Promise<EmailLinkAnalysis> {
  let hostname: string;
  try {
    hostname = new URL(url).hostname;
  } catch {
    return {
      url, mlRiskScore: 0, mlIsPhishing: false, mlRiskLevel: "safe", mlExplanation: "",
      isKnownMalicious: false, safeBrowsingThreats: [], urlScanVerdict: null, urlScanScore: null,
      domainAgeInDays: null, isNewDomain: false, isVeryNewDomain: false,
      isSuspiciousTLD: false, hasHomoglyphs: false,
      overallScore: 0, reasons: [], isSuspicious: false,
    };
  }

  // Run all three intelligence sources in parallel
  const [mlRaw, domainResult, repResult] = await Promise.allSettled([
    queryMLBackend(url),
    fetchDomainIntelligence(hostname),
    checkURLReputation(url),
  ]);

  type MLRaw = { is_phishing: boolean; risk_score: number; confidence: number; risk_level: string; explanation: string };
  const ml = mlRaw.status === "fulfilled" ? (mlRaw.value as MLRaw | null) : null;
  const domain = domainResult.status === "fulfilled" ? domainResult.value : null;
  const rep = repResult.status === "fulfilled" ? repResult.value : null;

  const reasons: string[] = [];
  let overallScore = 0;

  // ML model signals
  if (ml) {
    const mlScore = Math.round((ml.risk_score ?? 0) * 100);
    overallScore = Math.max(overallScore, mlScore);
    if (ml.is_phishing || mlScore >= 40) {
      reasons.push(t("why_model", [String(mlScore)]));
    }
  }

  // Domain intelligence signals (WHOIS)
  if (domain) {
    if (domain.isVeryNewDomain && domain.ageInDays !== null) {
      overallScore = Math.max(overallScore, 70);
      reasons.push(t("why_new_domain", [String(domain.ageInDays)]));
    } else if (domain.isNewDomain && domain.ageInDays !== null) {
      overallScore = Math.max(overallScore, 40);
      reasons.push(t("why_new_domain", [String(domain.ageInDays)]));
    }
    if (domain.isSuspiciousTLD) {
      overallScore = Math.max(overallScore, 35);
      reasons.push(t("why_ending", [`.${hostname.split(".").pop()}`]));
    }
    if (domain.hasHomoglyphs) {
      overallScore = Math.max(overallScore, 60);
      reasons.push(t("why_letters"));
    }
    if (domain.hasExcessiveSubdomains) {
      overallScore = Math.max(overallScore, 30);
      reasons.push(t("why_subdomains"));
    }
    if (domain.isIPAddress) {
      overallScore = Math.max(overallScore, 55);
      reasons.push(t("sig_ip"));
    }
  }

  // URL reputation signals (Safe Browsing + URLScan)
  if (rep) {
    if (rep.isKnownMalicious) {
      overallScore = 100;
      reasons.unshift(t("why_reported"));
    } else if (rep.urlScanVerdict === "malicious") {
      overallScore = Math.max(overallScore, 90);
      reasons.push(t("why_scan_bad"));
    } else if (rep.urlScanVerdict === "suspicious") {
      overallScore = Math.max(overallScore, 55);
      reasons.push(t("why_scan_doubt"));
    }
  }

  return {
    url,
    mlRiskScore: ml ? Math.round((ml.risk_score ?? 0) * 100) : 0,
    mlIsPhishing: ml?.is_phishing ?? false,
    mlRiskLevel: ml?.risk_level ?? "safe",
    mlExplanation: ml?.explanation ?? "",
    isKnownMalicious: rep?.isKnownMalicious ?? false,
    safeBrowsingThreats: rep?.safeBrowsingThreats ?? [],
    urlScanVerdict: rep?.urlScanVerdict ?? null,
    urlScanScore: rep?.urlScanScore ?? null,
    domainAgeInDays: domain?.ageInDays ?? null,
    isNewDomain: domain?.isNewDomain ?? false,
    isVeryNewDomain: domain?.isVeryNewDomain ?? false,
    isSuspiciousTLD: domain?.isSuspiciousTLD ?? false,
    hasHomoglyphs: domain?.hasHomoglyphs ?? false,
    overallScore,
    reasons,
    isSuspicious: overallScore >= 35,
  };
}

// ── Stats ──────────────────────────────────────────────────────────────────

interface SessionStats {
  detections: number;
  blocked: number;
  overridden: number;
  /** Sent as cleaned text, without the private details. */
  cleaned: number;
  date: string; // YYYY-MM-DD — reset on new day
}

interface RecentDetection {
  categories: string[];
  toolId: string;
  actionTaken: string;
  timestamp: string;
  riskScore?: number;
  riskLevel?: string;
  matchCount?: number;
  cleaned?: boolean;
}

/** The numbers of today. The numbers of another day start again at zero. */
function statsOfToday(stored: unknown): SessionStats {
  const stats = stored as SessionStats | undefined;
  return stats?.date === todayStr() ? { ...freshStats(), ...stats } : freshStats();
}

async function getStats(): Promise<{ stats: SessionStats; recent: RecentDetection[] }> {
  const raw = await chrome.storage.local.get(["sessionStats", "recentDetections"]);
  return {
    stats: statsOfToday(raw.sessionStats),
    recent: (raw.recentDetections as RecentDetection[] | undefined) ?? [],
  };
}

function freshStats(): SessionStats {
  return { detections: 0, blocked: 0, overridden: 0, cleaned: 0, date: todayStr() };
}

function todayStr(): string {
  // The day on the clock of the person, not in UTC
  return new Date().toLocaleDateString("sv-SE");
}

async function trackIncident(payload: Record<string, unknown>) {
  const raw = await chrome.storage.local.get(["sessionStats", "recentDetections"]);
  const stats = statsOfToday(raw.sessionStats);
  const recentDetections = (raw.recentDetections as RecentDetection[] | undefined) ?? [];

  const action = payload.actionTaken as string;
  stats.detections++;
  if (action === "block") stats.blocked++;
  if (action === "allow_after_warning") {
    if (payload.cleaned) stats.cleaned++;
    else stats.overridden++;
  }

  const entry: RecentDetection = {
    categories: (payload.categories as string[]) ?? [],
    toolId: (payload.toolId as string) ?? "unknown",
    actionTaken: action,
    cleaned: payload.cleaned === true,
    timestamp: (payload.timestamp as string) ?? new Date().toISOString(),
    riskScore: payload.riskScore as number | undefined,
    riskLevel: payload.riskLevel as string | undefined,
  };

  const updated: RecentDetection[] = [entry, ...recentDetections].slice(0, MAX_RECENT);

  await chrome.storage.local.set({
    sessionStats: stats,
    recentDetections: updated,
  });
}

// ── Config ─────────────────────────────────────────────────────────────────

async function getConfig(): Promise<ExtensionConfig> {
  const now = Date.now();
  if (cachedConfig && now - configFetchedAt < CONFIG_TTL_MS) return cachedConfig;

  try {
    const raw = await chrome.storage.local.get(["authToken", "organizationId"]);
    const authToken = raw.authToken as string | undefined;
    const organizationId = (raw.organizationId as string | undefined) ?? "";

    if (!authToken) return getDefaultConfig();

    const response = await fetch(`${API_BASE_URL}/config`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
        "X-Organization-Id": organizationId,
      },
    });

    if (!response.ok) {
      console.warn("[ScamShield] Failed to fetch config, using defaults");
      return getDefaultConfig();
    }

    const data = await response.json();
    cachedConfig = data.data as ExtensionConfig;
    configFetchedAt = now;
    return cachedConfig;
  } catch {
    return getDefaultConfig();
  }
}

// ── Events ─────────────────────────────────────────────────────────────────

async function sendUsageEvent(payload: Record<string, unknown>) {
  try {
    const raw = await chrome.storage.local.get(["authToken", "organizationId", "userId"]);
    const authToken = raw.authToken as string | undefined;
    const organizationId = (raw.organizationId as string | undefined) ?? "";
    const userId = raw.userId as string | undefined;
    if (!authToken) return;

    await fetch(`${API_BASE_URL}/usage-event`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
        "X-Organization-Id": organizationId,
      },
      body: JSON.stringify({ ...payload, organizationId, userId }),
    });
  } catch {
    console.warn("[ScamShield] Failed to send usage event");
  }
}

async function handleIncident(incident: Record<string, unknown>) {
  // Always track locally for popup stats
  await trackIncident(incident);

  // The dashboard knows the action only; "cleaned" is for the popup
  const { cleaned: _cleaned, ...payload } = incident;

  try {
    const raw = await chrome.storage.local.get(["authToken", "organizationId", "userId"]);
    const authToken = raw.authToken as string | undefined;
    const organizationId = (raw.organizationId as string | undefined) ?? "";
    const userId = raw.userId as string | undefined;

    if (!authToken) {
      const stored = await chrome.storage.local.get("pendingIncidents");
      const pendingIncidents = ((stored.pendingIncidents as Record<string, unknown>[] | undefined) ?? []);
      pendingIncidents.push({ ...payload, timestamp: new Date().toISOString() });
      await chrome.storage.local.set({ pendingIncidents });
      return;
    }

    await fetch(`${API_BASE_URL}/incident`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
        "X-Organization-Id": organizationId,
      },
      body: JSON.stringify({ ...payload, organizationId, userId, status: "open" }),
    });
  } catch {
    console.warn("[ScamShield] Failed to send incident");
  }
}

// ── Prompt Library ─────────────────────────────────────────────────────────

async function getPrompts(): Promise<{ company: Prompt[]; personal: Prompt[] }> {
  const config = await getConfig();
  const { personalPrompts = [] } = await chrome.storage.local.get("personalPrompts");
  return {
    company: config.companyPrompts ?? [],
    personal: personalPrompts as Prompt[],
  };
}

async function savePersonalPrompt(prompt: Prompt): Promise<void> {
  const { personalPrompts = [] } = await chrome.storage.local.get("personalPrompts");
  const existing = personalPrompts as Prompt[];
  const idx = existing.findIndex((p) => p.id === prompt.id);
  if (idx >= 0) {
    existing[idx] = prompt;
  } else {
    existing.push(prompt);
  }
  await chrome.storage.local.set({ personalPrompts: existing });
}

async function deletePersonalPrompt(id: string): Promise<void> {
  const { personalPrompts = [] } = await chrome.storage.local.get("personalPrompts");
  const updated = (personalPrompts as Prompt[]).filter((p) => p.id !== id);
  await chrome.storage.local.set({ personalPrompts: updated });
}

/**
 * Forwards an INSERT_PROMPT payload to the currently active tab's content
 * script so it can inject the prompt text into the AI tool's input field.
 */
async function forwardToActiveTab(payload: unknown): Promise<{ success: boolean }> {
  return new Promise((resolve) => {
    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
      if (!tab?.id) return resolve({ success: false });
      chrome.tabs.sendMessage(tab.id, { type: "INSERT_PROMPT", payload }, (response) => {
        if (chrome.runtime.lastError) {
          resolve({ success: false });
          return;
        }
        resolve(response ?? { success: false });
      });
    });
  });
}

function getDefaultConfig(): ExtensionConfig {
  return {
    policies: [],
    customPatterns: [],
    settings: {
      storeRedactedPreview: false,
      enabledTools: ["chatgpt", "claude", "gemini", "perplexity", "gmail", "outlook"],
    },
  };
}

// ── Replay History ──────────────────────────────────────────────────────────

async function saveReplayRecord(record: ReplayRecord): Promise<void> {
  const { replayHistory = [] } = await chrome.storage.local.get("replayHistory");
  const updated = [record, ...(replayHistory as ReplayRecord[])].slice(0, MAX_REPLAY);
  await chrome.storage.local.set({ replayHistory: updated });
}

async function getReplayHistory(): Promise<ReplayRecord[]> {
  const { replayHistory = [] } = await chrome.storage.local.get("replayHistory");
  return replayHistory as ReplayRecord[];
}

async function clearReplayHistory(): Promise<void> {
  await chrome.storage.local.set({ replayHistory: [] });
}

// ── Scam Detection Handlers ────────────────────────────────────────────────

/**
 * Called when the content script sends page context after DOM is ready.
 * Kicks off background intelligence fetches without blocking the page.
 */
async function handlePageContext(tabId: number, context: PageContext): Promise<void> {
  const state = getTabState(tabId);
  state.pageContext = context;

  const hostname = new URL(context.url).hostname;

  // Quick structural check — instant, no API
  const quickScore = quickDomainRisk(hostname);
  if (quickScore >= 60) {
    // Pre-emptively warn the tab before full API data arrives
    state.lastAssessment = fallbackRisk(context);
    notifyContentScript(tabId, state.lastAssessment);
  }

  // Kick off full intelligence checks in background (parallel)
  try {
    const [domainIntel, urlRep] = await Promise.allSettled([
      fetchDomainIntelligence(hostname),
      checkURLReputation(context.url),
    ]);

    const domain = domainIntel.status === "fulfilled" ? domainIntel.value : null;
    const reputation = urlRep.status === "fulfilled" ? urlRep.value : null;

    const assessment = classifyActionRisk(context, domain, reputation);
    state.lastAssessment = assessment;
    state.domainFetched = true;

    // Push updated assessment to content script (e.g. to update badge/popup)
    notifyContentScript(tabId, assessment);

    // Update extension badge
    updateBadge(tabId, assessment);

  } catch (err) {
    console.error("[ScamShield] Background intelligence error:", err);
    state.lastAssessment = fallbackRisk(context);
    notifyContentScript(tabId, state.lastAssessment);
  }
}

/**
 * Called just before a form submit or link click.
 * Uses cached intelligence if available, runs fresh if not.
 */
async function handleRiskAssessment(tabId: number, action: UserAction): Promise<RiskAssessment> {
  const state = getTabState(tabId);

  // If we already have a full assessment for this tab, return it immediately
  if (state.lastAssessment && state.domainFetched) {
    return state.lastAssessment;
  }

  // If we have page context but not full intel yet, run a quick assessment
  if (state.pageContext) {
    const hostname = new URL(state.pageContext.url).hostname;

    // Use the mock/fallback path if AI engine isn't ready
    const assessment = classifyActionRisk(state.pageContext, null, null);
    state.lastAssessment = assessment;
    return assessment;
  }

  // No context at all — minimal fallback
  return {
    score: 0,
    level: "safe",
    reasons: [],
    shouldBlock: false,
    shouldWarn: false,
    attackType: null,
  };
}

function notifyContentScript(tabId: number, assessment: RiskAssessment): void {
  chrome.tabs.sendMessage(tabId, { type: "RISK_UPDATED", payload: assessment }).catch(() => {
    // Tab might be gone — ignore
  });
}

function updateBadge(tabId: number, assessment: RiskAssessment): void {
  const colors: Record<string, string> = {
    critical: "#ef4444",
    high: "#f97316",
    medium: "#eab308",
    low: "#3b82f6",
    safe: "#22c55e",
  };

  const text = assessment.level === "safe" ? "" : assessment.score.toString();

  chrome.action.setBadgeText({ tabId, text });
  chrome.action.setBadgeBackgroundColor({
    tabId,
    color: colors[assessment.level] ?? "#6b7280",
  });
}

// ── Tab Lifecycle ──────────────────────────────────────────────────────────

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === "loading") {
    // Clear stale state on navigation
    tabState.delete(tabId);
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  tabState.delete(tabId);
});
