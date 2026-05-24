/**
 * AI Action Risk — Local Fallback Classifier
 *
 * This is a synchronous, deterministic weighted feature classifier used when
 * @scamshield/ai-engine is not available (MVP / pre-AI-engine builds).
 *
 * It does NOT use a neural network. This is intentional for v1:
 *  - Zero latency (no async/await required)
 *  - No model download or network dependency
 *  - Fully testable with deterministic inputs
 *  - Transparent (every score contribution is traceable)
 *
 * Upgrade path: once packages/ai-engine is built, sdk.ts will call
 * classifyActionRisk(context) instead. This fallback remains as a safe default.
 */
// ── Keyword banks ─────────────────────────────────────────────────────────────
const URGENCY_PHRASES = [
    "verify now",
    "account suspended",
    "action required",
    "urgent",
    "limited time",
    "your account will be blocked",
    "confirm your identity",
    "unusual activity",
    "security alert",
    "click here to restore",
    "sign in to verify",
];
const CREDENTIAL_FORM_LABEL_KEYWORDS = [
    "password",
    "pin",
    "cvv",
    "card number",
    "id number",
    "identity number",
    "secret",
    "token",
    "passcode",
    "security code",
    "verification code",
];
// ── Feature detection ─────────────────────────────────────────────────────────
function hasUrgencySignals(title, snippet) {
    const combined = `${title} ${snippet}`.toLowerCase();
    return URGENCY_PHRASES.some((p) => combined.includes(p));
}
function hasCredentialFormLabels(labels) {
    return labels.some((l) => CREDENTIAL_FORM_LABEL_KEYWORDS.some((kw) => l.toLowerCase().includes(kw)));
}
// ── Core fallback classifier ──────────────────────────────────────────────────
/**
 * Produces an AiActionRisk verdict from detection + optional page context.
 *
 * Label priority:
 *   scam_form          — urgency language + credential form labels
 *   credential_theft   — API keys/secrets detected OR credential form labels
 *                         with sensitive categories
 *   data_leakage       — financial / multiple PII categories
 *   safe               — no significant signals
 */
export function fallbackClassifyRisk(detection, options = {}) {
    const cats = new Set(detection.categories);
    const explanation = [];
    const pageTitle = options.pageTitle ?? "";
    const snippet = options.pageTextSnippet ?? "";
    const formLabels = options.formLabels ?? [];
    const context = options.context ?? "default";
    const urgency = hasUrgencySignals(pageTitle, snippet);
    const credLabels = hasCredentialFormLabels(formLabels);
    // ── scam_form: urgency language + credential-harvesting form ──────────────
    if (urgency && credLabels) {
        explanation.push("Page contains urgency language");
        explanation.push("Form collects sensitive credentials (password, ID, PIN)");
        if (cats.has("email") || cats.has("phone")) {
            explanation.push("Personal identity data detected in submission");
        }
        return { score: 94, label: "scam_form", confidence: 0.91, explanation };
    }
    // ── scam_form: urgency + financial data ────────────────────────────────────
    if (urgency && (cats.has("credit_card") || cats.has("iban"))) {
        explanation.push("Page contains urgency language");
        explanation.push("Financial data detected in a suspicious-context form");
        return { score: 88, label: "scam_form", confidence: 0.85, explanation };
    }
    // ── credential_theft: credential form labels + secrets or financial data ───
    if (credLabels && (cats.has("secret") || cats.has("credit_card") || cats.has("iban"))) {
        explanation.push("Form requests sensitive credentials");
        if (cats.has("secret"))
            explanation.push("API key or secret token detected in submission");
        if (cats.has("credit_card"))
            explanation.push("Payment card data detected");
        if (cats.has("iban"))
            explanation.push("Banking IBAN data detected");
        return { score: 90, label: "credential_theft", confidence: 0.88, explanation };
    }
    // ── credential_theft: multiple secrets detected ────────────────────────────
    if (cats.has("secret") && detection.matches.length >= 2) {
        explanation.push("Multiple API keys or secret tokens detected");
        explanation.push("Credential data must not be transmitted via forms");
        if (context !== "default") {
            explanation.push(`Destination: "${context}"`);
        }
        return { score: 88, label: "credential_theft", confidence: 0.86, explanation };
    }
    // ── credential_theft: single secret ───────────────────────────────────────
    if (cats.has("secret")) {
        explanation.push("API key or secret token detected");
        explanation.push("Leaking credentials enables unauthorised system access");
        return { score: 80, label: "credential_theft", confidence: 0.80, explanation };
    }
    // ── data_leakage: financial + identity combo ───────────────────────────────
    if ((cats.has("credit_card") || cats.has("iban")) && (cats.has("email") || cats.has("phone"))) {
        explanation.push("Financial and identity data detected together");
        explanation.push("Combined exposure creates high fraud and identity-theft risk");
        return { score: 84, label: "data_leakage", confidence: 0.83, explanation };
    }
    // ── data_leakage: financial data alone ────────────────────────────────────
    if (cats.has("credit_card") || cats.has("iban")) {
        explanation.push("Financial account data detected in form submission");
        return { score: 76, label: "data_leakage", confidence: 0.78, explanation };
    }
    // ── data_leakage: 3+ PII categories ───────────────────────────────────────
    if (detection.categories.length >= 3) {
        explanation.push(`${detection.categories.length} sensitive data categories detected simultaneously`);
        explanation.push("Multiple PII fields increase exfiltration risk");
        return { score: 68, label: "data_leakage", confidence: 0.72, explanation };
    }
    // ── data_leakage: some PII ─────────────────────────────────────────────────
    if (detection.matches.length > 0) {
        explanation.push("Sensitive data detected in form submission");
        return { score: 38, label: "data_leakage", confidence: 0.60, explanation };
    }
    // ── safe ───────────────────────────────────────────────────────────────────
    return { score: 4, label: "safe", confidence: 0.97, explanation: [] };
}
//# sourceMappingURL=ai-fallback.js.map