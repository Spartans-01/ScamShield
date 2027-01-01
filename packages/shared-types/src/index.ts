// ============================================================
// ScamShield — Shared Types
// ============================================================

// --- Detection ---

export type DetectionCategory =
  | "email"
  | "phone"
  | "iban"
  | "swift_bic"
  | "credit_card"
  | "address"
  | "customer_id"
  | "employee_id"
  | "secret"
  | "hr_data"
  | "custom_keyword";

export interface DetectionMatch {
  category: DetectionCategory;
  ruleId: string;
  matchedText?: string;
  start?: number;
  end?: number;
  confidence?: number;
}

export interface DetectionResult {
  categories: DetectionCategory[];
  matches: DetectionMatch[];
  severityScore: number;
  recommendation: PolicyAction;
  reasons: string[];
}

// --- Policy ---

export type PolicyAction = "allow" | "warn" | "block";

export interface Policy {
  id: string;
  organizationId: string;
  name: string;
  description?: string;
  enabled: boolean;
  action: PolicyAction;
  categories?: DetectionCategory[];
  tools?: string[];
  minSeverityScore?: number;
  customRuleIds?: string[];
  userMessage?: string;
}

export interface PolicyEvaluationResult {
  finalAction: PolicyAction;
  matchedPolicyIds: string[];
  userMessage?: string;
  reasons: string[];
}

// --- Tool ---

export interface SupportedTool {
  id: string;
  key: string;
  displayName: string;
  domain: string;
  isSupported: boolean;
}

export const SUPPORTED_TOOLS: SupportedTool[] = [
  {
    id: "chatgpt",
    key: "chatgpt",
    displayName: "ChatGPT",
    domain: "chatgpt.com",
    isSupported: true,
  },
  {
    id: "chatgpt-legacy",
    key: "chatgpt",
    displayName: "ChatGPT (Legacy)",
    domain: "chat.openai.com",
    isSupported: true,
  },
  { id: "claude", key: "claude", displayName: "Claude", domain: "claude.ai", isSupported: true },
  {
    id: "gemini",
    key: "gemini",
    displayName: "Gemini",
    domain: "gemini.google.com",
    isSupported: true,
  },
  {
    id: "perplexity",
    key: "perplexity",
    displayName: "Perplexity",
    domain: "perplexity.ai",
    isSupported: true,
  },
  {
    id: "gmail",
    key: "gmail",
    displayName: "Gmail",
    domain: "mail.google.com",
    isSupported: true,
  },
  {
    id: "outlook",
    key: "outlook",
    displayName: "Outlook",
    domain: "outlook.live.com",
    isSupported: true,
  },
  {
    id: "outlook-office",
    key: "outlook",
    displayName: "Outlook",
    domain: "outlook.office.com",
    isSupported: true,
  },
  {
    id: "outlook-office365",
    key: "outlook",
    displayName: "Outlook",
    domain: "outlook.office365.com",
    isSupported: true,
  },
];

// --- Usage Event ---

export interface UsageEvent {
  organizationId: string;
  userId: string;
  toolId: string;
  domain: string;
  timestamp: string;
  clientVersion: string;
  browser: string;
}

// --- Incident ---

export type IncidentStatus = "open" | "reviewed" | "resolved" | "dismissed";
export type IncidentAction = "warn" | "block" | "allow_after_warning";

export interface Incident {
  id?: string;
  organizationId: string;
  userId: string;
  toolId: string;
  domain: string;
  actionTaken: IncidentAction;
  categories: DetectionCategory[];
  severityScore: number;
  matchedPolicyIds: string[];
  status: IncidentStatus;
  redactedPreview?: string | null;
  timestamp: string;
  clientVersion: string;
  browser: string;
}

// --- Prompt Library ---

export interface Prompt {
  id: string;
  title: string;
  content: string;
  tags?: string[];
  createdAt: string;
}

// --- Extension Config ---

export interface ExtensionConfig {
  policies: Policy[];
  customPatterns: CustomPattern[];
  companyPrompts?: Prompt[];
  settings: {
    storeRedactedPreview: boolean;
    enabledTools: string[];
  };
}

export interface CustomPattern {
  id: string;
  name: string;
  category: DetectionCategory;
  pattern: string; // regex string
  severity: number;
}

// --- Dashboard ---

export interface DashboardOverview {
  totalUsageEvents: number;
  totalIncidents: number;
  incidentsBySeverity: Record<string, number>;
  incidentsByTool: Record<string, number>;
  topCategories: { category: string; count: number }[];
  complianceScore: number;
  recentIncidents: Incident[];
}

// --- Compliance Score ---

export interface ComplianceScoreBreakdown {
  score: number;
  deductions: { reason: string; points: number }[];
  bonuses: { reason: string; points: number }[];
}

// --- API ---

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// ── Risk Engine ──────────────────────────────────────────────────────────────

export type RiskLevel = "low" | "medium" | "high" | "critical";

/**
 * A single factor that contributed to the composite risk score.
 */
export interface RiskSignal {
  /** Machine-readable signal identifier. */
  signal: string;
  /** Points contributed by this signal to the total score. */
  weight: number;
  /** Human-readable explanation shown in the overlay / popup. */
  description: string;
  /** Categories this signal is about, so an interface can use its own wording. */
  categories?: DetectionCategory[];
  /** Number of details found (volume signal only). */
  count?: number;
}

/**
 * Output of the risk-engine's calculateRisk() function.
 */
export interface RiskResult {
  /** Composite risk score 0–100. */
  score: number;
  /** Bucketed risk level derived from the score. */
  level: RiskLevel;
  /** Ordered list of signals that drove the score. */
  signals: RiskSignal[];
  /** Policy action recommended by the risk engine. */
  recommendation: PolicyAction;
}

// ── Replay Engine ────────────────────────────────────────────────────────────

/**
 * A stored record of a single interception event, used for incident replay
 * in the popup and demo-app.
 *
 * Sensitive text is intentionally NOT stored — only category metadata,
 * risk scores, and the action taken.
 */
export interface ReplayRecord {
  id: string;
  timestamp: string;
  toolId: string;
  domain: string;
  /** Categories detected in the intercepted message. */
  categories: DetectionCategory[];
  /** Number of distinct sensitive matches found. */
  matchCount: number;
  /** Length of the original message (for context — no raw text stored). */
  originalTextLength: number;
  /** Risk engine output. */
  riskResult: RiskResult;
  /** Policy engine output. */
  policyResult: PolicyEvaluationResult;
  /** The user's final decision. */
  actionTaken: IncidentAction;
}

// ── Leak Replay Preview ──────────────────────────────────────────────────────

/**
 * A single masked item in the Leak Replay preview panel shown to the user
 * immediately after interception.
 *
 * Raw text is NEVER stored — the masked value is generated in-memory and
 * discarded once the overlay closes.
 */
export interface ReplayPreviewItem {
  category: DetectionCategory;
  /** Masked representation of the matched value (e.g. "sk_li**********9a"). */
  maskedValue: string;
  /** Human-readable exposure type (e.g. "Credential / API Key Exposure"). */
  exposureType: string;
  /** Potential consequence if this data had been transmitted. */
  possibleImpact: string;
}

// ── AI Engine ────────────────────────────────────────────────────────────────

/**
 * Full context of the user action being evaluated.
 * Produced by the extension content script or the SDK before calling classifyActionRisk().
 */
export interface ActionRiskContext {
  /** Full URL (or logical ID) of the destination. */
  destinationUrl: string;
  /** document.title of the current page. */
  pageTitle?: string;
  /** First ~500 chars of visible page body text for urgency/brand scanning. */
  pageTextSnippet?: string;
  /** Text content of all <label> elements near the form being submitted. */
  formLabels?: string[];
  /** detectionResult.categories — which PII/secret categories were found. */
  detectedCategories: string[];
  /** Total number of distinct sensitive matches. */
  matchCount: number;
  /** The type of user action that triggered the scan. */
  userAction: "prompt_send" | "form_submit" | "link_click";
  /** Signals collected from user behaviour. */
  behaviorSignals: {
    /** User pasted text rather than typing character-by-character. */
    pastedSensitiveData?: boolean;
    /** User hit submit within 3 seconds of page load. */
    fastSubmit?: boolean;
  };
}

/**
 * Output of classifyActionRisk() — the AI engine verdict.
 */
export interface AiActionRisk {
  /** 0 = safe, 100 = maximum risk. */
  score: number;
  /**
   * safe               — no significant signals
   * data_leakage       — sensitive data sent to an untrusted destination
   * credential_theft   — destination looks like a credential-harvesting page
   * scam_form          — form shows signs of being a fake/impersonation page
   * suspicious_link    — URL contains phishing/redirect signals
   */
  label: "safe" | "data_leakage" | "credential_theft" | "scam_form" | "suspicious_link";
  /** 0–1 confidence in the assigned label. */
  confidence: number;
  /** Human-readable reasons shown in the overlay/UI "Why?" section. */
  explanation: string[];
}

/**
 * Unified decision object consumed by the extension overlay, SDK result, demo UI,
 * and email warning. Combines output from all engine layers.
 */
export interface ScamShieldDecision {
  finalAction: "allow" | "warn" | "block" | "redact";
  score: number;
  level: RiskLevel;
  aiLabel: AiActionRisk["label"];
  confidence: number;
  reasons: string[];
  leakPreview: ReplayPreviewItem[];
}

// --- Site Adapter ---

export interface AdapterContext {
  toolId: string;
  domain: string;
  onBeforeSend: (
    text: string,
  ) => Promise<{ allowed: boolean; action?: PolicyAction; result?: PolicyEvaluationResult }>;
  /** Called when the user pastes into the monitored input field. */
  onPaste?: () => void;
}

export interface SiteAdapter {
  id: string;
  /** Email sites warn but never block: a bank detail in an email can be intended. */
  isEmailAdapter?: boolean;
  matches(url: string): boolean;
  findInputElement(): HTMLElement | null;
  findSendButton(): HTMLElement | null;
  extractText(input: HTMLElement): string;
  setInputText(text: string): void;
  installHooks(ctx: AdapterContext): void;
  destroy(): void;
}
