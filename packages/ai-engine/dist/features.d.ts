/**
 * ScamShield AI Engine — Feature extraction.
 * Transforms an ActionRiskContext into a flat set of boolean/numeric features
 * used by the weighted scoring classifier.
 */
import type { ActionRiskContext } from "@scamshield/shared-types";
export interface ExtractedFeatures {
    isKnownSafeDestination: boolean;
    isUnknownDestination: boolean;
    isHttpOnly: boolean;
    isIPAddress: boolean;
    typoSquatTarget: string | null;
    typoSquatScore: number;
    hasSuspiciousPath: boolean;
    hasSubdomainOfBrand: boolean;
    hasRedirectParam: boolean;
    hasAtSymbol: boolean;
    urgencyPhrases: string[];
    hasUrgencyWords: boolean;
    hasBrandImpersonation: string | null;
    formLabelsAreSensitive: boolean;
    pastedSensitiveData: boolean;
    fastSubmit: boolean;
    hasHighCriticalityCategories: boolean;
    categoryCount: number;
    matchVolume: number;
    userActionIsFormSubmit: boolean;
    userActionIsLinkClick: boolean;
    userActionIsPromptSend: boolean;
}
export declare function extractFeatures(ctx: ActionRiskContext): ExtractedFeatures;
//# sourceMappingURL=features.d.ts.map