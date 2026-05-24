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
import type { DetectionResult, AiActionRisk } from "@scamshield/shared-types";
import type { ScanOptions } from "./types";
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
export declare function fallbackClassifyRisk(detection: DetectionResult, options?: ScanOptions): AiActionRisk;
//# sourceMappingURL=ai-fallback.d.ts.map