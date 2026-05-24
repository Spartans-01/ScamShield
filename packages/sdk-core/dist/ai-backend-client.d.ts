/**
 * AI Backend Client
 *
 * Communicates with the scamshield-ai-service Python backend to classify action risk.
 * Falls back to local classifier if backend is unavailable.
 */
import type { AiActionRisk, DetectionResult } from "@scamshield/shared-types";
import type { ScanOptions } from "./types";
export interface AiBackendConfig {
    /** Backend service URL (e.g. "http://localhost:8000") */
    baseUrl: string;
    /** Timeout in milliseconds for backend requests */
    timeout?: number;
    /** If true, use backend; if false, always use fallback */
    enabled?: boolean;
}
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
export declare function configureAiBackend(config: AiBackendConfig): void;
/**
 * Get the current backend configuration.
 */
export declare function getAiBackendConfig(): AiBackendConfig | null;
/**
 * Classify action risk using the backend AI service, with fallback to local classifier.
 *
 * @param detection Detection result from the detection engine
 * @param options Scan options (context, page info, etc.)
 * @returns AI action risk classification
 */
export declare function classifyActionRiskWithBackend(detection: DetectionResult, options?: ScanOptions): Promise<AiActionRisk>;
/**
 * Synchronous version that uses the local fallback (for non-async contexts).
 * Does NOT call the backend.
 *
 * Use classifyActionRiskWithBackend() for actual backend integration.
 */
export declare function classifyActionRiskSync(detection: DetectionResult, options?: ScanOptions): AiActionRisk;
//# sourceMappingURL=ai-backend-client.d.ts.map