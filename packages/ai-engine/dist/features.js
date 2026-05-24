/**
 * ScamShield AI Engine — Feature extraction.
 * Transforms an ActionRiskContext into a flat set of boolean/numeric features
 * used by the weighted scoring classifier.
 */
import { detectUrgencySignals, detectBrandImpersonation, hasSensitiveFormLabels, isKnownSafeDestination, } from "./signals";
import { analyzeDomain } from "./domain-analysis";
const HIGH_CRITICALITY_CATEGORIES = new Set(["secret", "credit_card", "iban"]);
export function extractFeatures(ctx) {
    const knownSafe = isKnownSafeDestination(ctx.destinationUrl);
    const domain = analyzeDomain(ctx.destinationUrl);
    let hostname = "";
    try {
        hostname = new URL(ctx.destinationUrl).hostname;
    }
    catch {
        hostname = ctx.destinationUrl;
    }
    const urgencyPhrases = detectUrgencySignals(ctx.pageTitle ?? "", ctx.pageTextSnippet ?? "");
    const brandImpersonation = detectBrandImpersonation(ctx.pageTextSnippet ?? "", ctx.pageTitle ?? "", hostname);
    return {
        // Destination
        isKnownSafeDestination: knownSafe,
        isUnknownDestination: !knownSafe,
        isHttpOnly: domain.isHttpOnly,
        isIPAddress: domain.isIPAddress,
        // Typo-squatting
        typoSquatTarget: domain.typoSquatTarget,
        typoSquatScore: domain.typoSquatDistance,
        // Suspicious structure
        hasSuspiciousPath: domain.hasSuspiciousPath,
        hasSubdomainOfBrand: domain.hasSubdomainOfBrand,
        hasRedirectParam: domain.hasRedirectParam,
        hasAtSymbol: domain.hasAtSymbol,
        // Page content
        urgencyPhrases,
        hasUrgencyWords: urgencyPhrases.length > 0,
        hasBrandImpersonation: brandImpersonation,
        // Form
        formLabelsAreSensitive: hasSensitiveFormLabels(ctx.formLabels ?? []),
        // Behaviour
        pastedSensitiveData: ctx.behaviorSignals.pastedSensitiveData === true,
        fastSubmit: ctx.behaviorSignals.fastSubmit === true,
        // Detection
        hasHighCriticalityCategories: ctx.detectedCategories.some((c) => HIGH_CRITICALITY_CATEGORIES.has(c)),
        categoryCount: ctx.detectedCategories.length,
        matchVolume: ctx.matchCount,
        // Action
        userActionIsFormSubmit: ctx.userAction === "form_submit",
        userActionIsLinkClick: ctx.userAction === "link_click",
        userActionIsPromptSend: ctx.userAction === "prompt_send",
    };
}
//# sourceMappingURL=features.js.map