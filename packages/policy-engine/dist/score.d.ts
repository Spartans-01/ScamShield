import type { ComplianceScoreBreakdown } from "@scamshield/shared-types";
export interface ScoreInput {
    hasPoliciesConfigured: boolean;
    blockedIncidentsLast30Days: number;
    warningIncidentsLast30Days: number;
    hasUnapprovedTools: boolean;
    toolCoverageComplete: boolean;
    policiesExistForAllTools: boolean;
}
/**
 * Calculate compliance score (0-100).
 * Starts at 100, deducts for risk factors, adds bonuses.
 * This is an internal operational score, not a legal certification.
 */
export declare function calculateComplianceScore(input: ScoreInput): ComplianceScoreBreakdown;
//# sourceMappingURL=score.d.ts.map