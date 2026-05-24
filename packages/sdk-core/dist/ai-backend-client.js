/**
 * AI Backend Client
 *
 * Communicates with the scamshield-ai-service Python backend to classify action risk.
 * Falls back to local classifier if backend is unavailable.
 */
import { fallbackClassifyRisk } from "./ai-fallback";
// ── Singleton client ──────────────────────────────────────────────────────
let _backendConfig = null;
/**
 * Configure the AI backend client.
 * Call this once during app initialization.
 *
 * ```ts
 * configureAiBackend({
 *   baseUrl: "http://localhost:8000",
 *   timeout: 5000,
 *   enabled: true
 * });
 * ```
 */
export function configureAiBackend(config) {
    _backendConfig = config;
}
/**
 * Get the current backend configuration.
 */
export function getAiBackendConfig() {
    return _backendConfig;
}
// ── Mapping functions ─────────────────────────────────────────────────────
/**
 * Map backend response to SDK AiActionRisk interface.
 */
function mapBackendResponseToAiRisk(response, detection) {
    // Convert risk_score (0-1) to score (0-100)
    const score = Math.round(response.risk_score * 100);
    // Map backend risk_level to SDK label
    let label = "safe";
    if (response.is_phishing) {
        label = "scam_form";
    }
    else if (response.risk_level === "high_risk") {
        label = "credential_theft";
    }
    else if (response.risk_level === "suspicious") {
        // Determine label based on detected categories
        const hasCreds = detection.categories.some((c) => ["secret", "email", "phone"].includes(c));
        const hasFinancial = detection.categories.some((c) => ["credit_card", "iban", "swift_bic"].includes(c));
        label = hasCreds ? "credential_theft" : hasFinancial ? "data_leakage" : "suspicious_link";
    }
    return {
        score,
        label,
        confidence: response.confidence,
        explanation: [response.explanation],
    };
}
function buildBackendRequest(detection, options = {}) {
    return {
        destination_url: options.context ?? "unknown",
        page_title: options.pageTitle,
        page_text_snippet: options.pageTextSnippet,
        form_labels: options.formLabels,
        detected_categories: detection.categories,
        match_count: detection.matches.length,
        user_action: options.userAction ?? "form_submit",
    };
}
// ── Core API ──────────────────────────────────────────────────────────────
/**
 * Classify action risk using the backend AI service, with fallback to local classifier.
 *
 * @param detection Detection result from the detection engine
 * @param options Scan options (context, page info, etc.)
 * @returns AI action risk classification
 */
export async function classifyActionRiskWithBackend(detection, options = {}) {
    const config = getAiBackendConfig();
    // If backend not configured or disabled, use fallback
    if (!config || !config.enabled) {
        return fallbackClassifyRisk(detection, options);
    }
    try {
        const payload = buildBackendRequest(detection, options);
        const controller = new AbortController();
        const timeoutMs = config.timeout ?? 5000;
        const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
        const response = await fetch(`${config.baseUrl}/predict`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
            signal: controller.signal,
        });
        clearTimeout(timeoutId);
        if (!response.ok) {
            console.warn(`[ScamShield AI] Backend returned ${response.status}, using fallback classifier`);
            return fallbackClassifyRisk(detection, options);
        }
        const data = (await response.json());
        const aiRisk = mapBackendResponseToAiRisk(data, detection);
        return aiRisk;
    }
    catch (error) {
        // Network error, timeout, or parse error — fall back to local classifier
        const errorMsg = error instanceof Error ? error.message : String(error);
        console.warn(`[ScamShield AI] Backend error (${errorMsg}), using fallback classifier`);
        return fallbackClassifyRisk(detection, options);
    }
}
/**
 * Synchronous version that uses the local fallback (for non-async contexts).
 * Does NOT call the backend.
 *
 * Use classifyActionRiskWithBackend() for actual backend integration.
 */
export function classifyActionRiskSync(detection, options = {}) {
    return fallbackClassifyRisk(detection, options);
}
//# sourceMappingURL=ai-backend-client.js.map