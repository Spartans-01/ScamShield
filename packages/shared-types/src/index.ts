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

// --- Site Adapter ---

export interface AdapterContext {
  toolId: string;
  domain: string;
  onBeforeSend: (
    text: string,
  ) => Promise<{ allowed: boolean; action?: PolicyAction; result?: PolicyEvaluationResult }>;
}

export interface SiteAdapter {
  id: string;
  matches(url: string): boolean;
  findInputElement(): HTMLElement | null;
  findSendButton(): HTMLElement | null;
  extractText(input: HTMLElement): string;
  setInputText(text: string): void;
  installHooks(ctx: AdapterContext): void;
  destroy(): void;
}
