import type { Policy, PolicyEvaluationResult, DetectionResult } from "@scamshield/shared-types";
/**
 * Evaluate detection results against organization policies.
 *
 * Conflict resolution:
 * - block > warn > allow
 * - highest severity wins
 * - all matching policies are logged
 */
export declare function evaluatePolicies(detection: DetectionResult, policies: Policy[], toolId: string): PolicyEvaluationResult;
//# sourceMappingURL=evaluate.d.ts.map