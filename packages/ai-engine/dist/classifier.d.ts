/**
 * ScamShield AI Engine — Core classifier.
 *
 * Weighted feature scorer — no model download, no network, fully synchronous.
 * Each feature contributes score delta(s) to one or more risk buckets.
 * The bucket with the highest accumulated score determines the risk label.
 * Final score is clamped to 0–100.
 */
import type { ActionRiskContext, AiActionRisk } from "@scamshield/shared-types";
/**
 * Classifies the risk of a user action based on the full context.
 * Returns a structured verdict with a score (0–100), label, confidence,
 * and human-readable explanation strings.
 *
 * This is the primary export used by both the extension content script
 * and the SDK core.
 */
export declare function classifyActionRisk(ctx: ActionRiskContext): AiActionRisk;
//# sourceMappingURL=classifier.d.ts.map