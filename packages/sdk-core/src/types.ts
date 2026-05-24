import type {
  Policy,
  CustomPattern,
  DetectionResult,
  PolicyEvaluationResult,
  RiskResult,
  ReplayPreviewItem,
  AiActionRisk,
} from "@scamshield/shared-types";
import type { MLServiceResponse } from "@scamshield/ai-engine";

// ── Init options (static ScamShield.init()) ────────────────────────────────

export interface InitOptions {
  /**
   * Protection mode:
   *   strict     — block on critical risk (default)
   *   warn-only  — always show overlay/warning, never hard-block
   *   monitor    — silent scan, no UI, only fires onDetection callback
   */
  mode?: "strict" | "warn-only" | "monitor";
  /** Store anonymised replay metadata in memory. Default false. */
  enableReplay?: boolean;
  /** Organisation-level policies. Empty = detection-only mode. */
  policies?: Policy[];
  /** Custom regex / keyword patterns on top of the built-in ruleset. */
  customPatterns?: CustomPattern[];
  /** Called every time sensitive data is detected (all modes). */
  onDetection?: (result: ScanResult) => void;
}

// ── Instance options (new ScamShield()) ───────────────────────────────────

export interface ScamShieldOptions extends InitOptions {
  // ── ML Service (Python model, port 8000) ───────────────────────────────

  /**
   * Base URL of the ML phishing-classification service.
   * `scanAsync()` will POST to `<mlServiceUrl>/predict` with `{ url }`.
   *
   * Matches the extension's `ML_SERVICE_URL = "http://localhost:8000/predict"`.
   *
   * @example "http://localhost:8000"
   */
  mlServiceUrl?: string;

  /**
   * Timeout for ML service requests in milliseconds.
   * Matches the extension's `ML_TIMEOUT_MS = 2000`. Default: 2000.
   */
  mlTimeoutMs?: number;

  /**
   * Custom ML transport function.
   *
   * When omitted the SDK uses a direct `fetch()` with AbortController timeout.
   * Override this when the SDK is embedded in a browser extension content
   * script (which cannot call http://localhost from an HTTPS page) to proxy
   * the request through the background service worker instead:
   *
   * ```ts
   * mlTransport: async (url) => {
   *   const res = await chrome.runtime.sendMessage({ type: "ML_PREDICT", url });
   *   return res?.result ?? null;
   * }
   * ```
   */
  mlTransport?: (url: string) => Promise<MLServiceResponse | null>;

  // ── API Backend (Node.js server, port 3000) ────────────────────────────

  /**
   * Base URL of the ScamShield API backend.
   * When set the SDK will:
   *   - Fetch organisation config (policies, patterns) on `fetchConfig()`
   *   - POST incidents to `/api/extension/incident` on every detection
   *
   * @example "http://localhost:3000"
   */
  apiBaseUrl?: string;

  /**
   * Bearer token for the API backend.
   * Sent as `Authorization: Bearer <authToken>` on every API request.
   */
  authToken?: string;

  /**
   * Organisation ID forwarded as `X-Organization-Id` header on API requests.
   */
  organizationId?: string;

  /**
   * @deprecated Use `mlServiceUrl` instead.
   * Kept for backward compatibility — treated as `mlServiceUrl` when set.
   */
  backendUrl?: string;

  /**
   * @deprecated Use `authToken` instead.
   * Kept for backward compatibility — treated as `authToken` when set.
   */
  apiKey?: string;
}

// ── Scan options ──────────────────────────────────────────────────────────

export interface ScanOptions {
  /** Logical name or URL of the destination (used by risk engine). */
  context?: string;
  /** Page title — fed to AI context classifier. */
  pageTitle?: string;
  /** First ~500 chars of visible page text — fed to AI classifier. */
  pageTextSnippet?: string;
  /** Text content of nearby <label> elements — fed to AI classifier. */
  formLabels?: string[];
  /** Type of user action. Default: "form_submit". */
  userAction?: "prompt_send" | "form_submit" | "link_click";
}

// ── Form protection options ───────────────────────────────────────────────

export interface FormProtectionOptions {
  /**
   * Logical context passed to the risk/AI engine as the "destination".
   * Use identifiers like "contact-form", "payment-form", "api-playground".
   */
  context?: string;
  /** Called when a scan produces a block recommendation — form submit prevented. */
  onBlocked?: (result: ScanResult) => void;
  /** Called when sensitive data is detected but action is "warn" only. */
  onWarning?: (result: ScanResult) => void;
  /**
   * Optional page context to improve AI classification.
   * If omitted, the protect-form handler will attempt to auto-collect
   * form labels from the DOM.
   */
  pageContext?: Pick<ScanOptions, "pageTitle" | "pageTextSnippet" | "formLabels">;
}

// ── Scan result ───────────────────────────────────────────────────────────

export interface ScanResult {
  /** Raw detection output — categories, matches, severity. */
  detection: DetectionResult;
  /** Composite risk assessment — score, level, signals. */
  risk: RiskResult;
  /** Policy evaluation — final action, matched policy ids, reasons. */
  policy: PolicyEvaluationResult;
  /**
   * AI context classifier verdict — label, score, explanation.
   * In MVP this is produced by the local fallback classifier.
   * When @scamshield/ai-engine is available it will be used directly.
   */
  aiRisk: AiActionRisk;
  /**
   * Masked Leak Replay preview — safe for display.
   * Raw matched values are never present here.
   */
  leakPreview: ReplayPreviewItem[];
  /** True if no sensitive data was detected. */
  isSafe: boolean;
  /** True if the policy/risk/AI engine recommends blocking the submission. */
  shouldBlock: boolean;
}
