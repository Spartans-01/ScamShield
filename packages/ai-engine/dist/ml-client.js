/**
 * ScamShield AI Engine — ML Service Client
 *
 * Calls the local Python ML service (scamshield-ai-service) for URL-level
 * phishing classification using the trained Random Forest model.
 *
 * Requests are proxied through the extension background service worker to
 * avoid mixed-content blocking (content scripts run on HTTPS pages and
 * cannot directly fetch http://localhost).
 *
 * Falls back gracefully if the service is unavailable.
 */
/**
 * Maps the ML service risk_level to an AiActionRisk label.
 * Uses risk_level directly — is_phishing is advisory only.
 */
function mapRiskLevel(riskLevel, isPhishing) {
    switch (riskLevel) {
        case "dangerous":
            return "credential_theft";
        case "suspicious":
            return isPhishing ? "credential_theft" : "suspicious_link";
        default:
            return "safe";
    }
}
/**
 * Queries the local ML service via a provided transport function.
 * The transport is injected by the caller (e.g. chrome.runtime.sendMessage
 * in the extension, or a direct fetch in tests/SDK).
 * Returns null if the service is unavailable or the transport throws.
 */
export async function queryMLService(url, transport) {
    try {
        const data = await transport(url);
        if (!data)
            return null;
        if (!data.is_phishing)
            return null;
        return {
            score: Math.round(data.risk_score * 100),
            label: mapRiskLevel(data.risk_level, data.is_phishing),
            confidence: data.confidence,
            explanation: data.explanation ? [data.explanation] : [],
        };
    }
    catch {
        return null;
    }
}
/**
 * Merges a local classifier result with an ML service result.
 * Takes the more severe verdict; ML result boosts but never softens local score.
 */
export function mergeWithMLResult(local, ml) {
    if (!ml)
        return local;
    // ML dominates when its score and confidence are meaningfully higher
    const mlDominates = ml.score > local.score && ml.confidence > 0.5 && ml.label !== "safe";
    // Always surface the ML verdict as an explanation line so users know it was consulted
    const mlExplanationLine = ml.explanation.length > 0
        ? `[ML model] ${ml.explanation[0]}`
        : ml.label !== "safe"
            ? `[ML model] Classified as ${ml.label.replace(/_/g, " ")} (confidence: ${Math.round(ml.confidence * 100)}%)`
            : `[ML model] No phishing indicators detected (score: ${ml.score}/100)`;
    return {
        score: Math.max(local.score, ml.score),
        label: mlDominates ? ml.label : local.label,
        confidence: mlDominates ? ml.confidence : local.confidence,
        explanation: [...local.explanation, mlExplanationLine],
    };
}
//# sourceMappingURL=ml-client.js.map