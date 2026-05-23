import type { DetectionResult, RiskResult } from "@scamshield/shared-types";
/**
 * Calculates a composite risk score for a detection result being sent to a
 * specific AI tool.
 *
 * Score components:
 *  1. Category criticality — worst-case single-category score
 *  2. Volume — more distinct sensitive items = higher exposure
 *  3. Category correlation — dangerous combinations add bonus points
 *  4. Tool risk — per-tool multiplier for governance uncertainty
 *
 * Returns a structured RiskResult with score (0–100), level, explanation
 * signals, and a policy-aligned recommendation.
 */
export declare function calculateRisk(detection: DetectionResult, toolId: string): RiskResult;
//# sourceMappingURL=risk.d.ts.map