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
import type { AiActionRisk } from "@scamshield/shared-types";
export interface MLServiceResponse {
    is_phishing: boolean;
    risk_score: number;
    confidence: number;
    risk_level: "safe" | "suspicious" | "dangerous";
    explanation: string;
}
/**
 * Queries the local ML service via a provided transport function.
 * The transport is injected by the caller (e.g. chrome.runtime.sendMessage
 * in the extension, or a direct fetch in tests/SDK).
 * Returns null if the service is unavailable or the transport throws.
 */
export declare function queryMLService(url: string, transport: (url: string) => Promise<MLServiceResponse | null>): Promise<AiActionRisk | null>;
/**
 * Merges a local classifier result with an ML service result.
 * Takes the more severe verdict; ML result boosts but never softens local score.
 */
export declare function mergeWithMLResult(local: AiActionRisk, ml: AiActionRisk | null): AiActionRisk;
//# sourceMappingURL=ml-client.d.ts.map