import type { Policy, CustomPattern, DetectionResult, PolicyEvaluationResult, RiskResult, ReplayPreviewItem } from "@scamshield/shared-types";

// ── SDK init options ──────────────────────────────────────────────────────────

export interface ScamShieldOptions {
  /** Organisation-level policies. Empty = detection-only mode, no blocking. */
  policies?: Policy[];
  /** Custom regex / keyword patterns on top of the built-in ruleset. */
  customPatterns?: CustomPattern[];
}

// ── Form protection options ───────────────────────────────────────────────────

export interface FormProtectionOptions {
  /**
   * Logical context passed to the risk engine as the "destination".
   * Use identifiers like "contact-form", "support-ticket", "api-playground".
   */
  context?: string;
  /** Called when a scan produces a block/warn recommendation. */
  onBlocked?: (result: ScanResult) => void;
  /** Called when sensitive data is detected but action is "warn" only. */
  onWarning?: (result: ScanResult) => void;
}

// ── Scan result ───────────────────────────────────────────────────────────────

export interface ScanResult {
  /** Raw detection output — categories, matches, severity. */
  detection: DetectionResult;
  /** Composite risk assessment — score, level, signals. */
  risk: RiskResult;
  /** Policy evaluation — final action, matched policy ids, reasons. */
  policy: PolicyEvaluationResult;
  /**
   * Masked Leak Replay preview — safe for display.
   * Raw matched values are never present here.
   */
  leakPreview: ReplayPreviewItem[];
  /** True if no sensitive data was detected. */
  isSafe: boolean;
  /** True if the policy/risk engine recommends blocking the submission. */
  shouldBlock: boolean;
}
