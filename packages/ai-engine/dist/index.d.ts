/**
 * ScamShield AI Engine — Public API
 *
 * Exports:
 *   classifyActionRisk(ctx: ActionRiskContext): AiActionRisk
 *     The core function. Classifies the risk of a user action based on
 *     destination URL, page context, detected data categories, and behaviour
 *     signals. Returns a structured risk verdict with score (0–100), label,
 *     confidence, and human-readable explanation.
 *
 *   analyzeDomain(url: string): DomainRiskSignals
 *     Exposes the domain analysis layer for direct use in adapters / link
 *     interceptors without running the full classifier.
 *
 *   detectUrgencySignals(title, text): string[]
 *     Returns urgency/scam phrases found in the given text. Used by email
 *     adapters to scan incoming email content before the user clicks a link.
 *
 *   detectBrandImpersonation(text, title, hostname): string | null
 *     Returns the impersonated brand name, or null. Used by email adapters
 *     to flag brand-impersonation attacks in received emails.
 */
export { classifyActionRisk } from "./classifier";
export { analyzeDomain } from "./domain-analysis";
export { detectUrgencySignals, detectBrandImpersonation, isKnownSafeDestination, KNOWN_BRANDS } from "./signals";
export { queryMLService, mergeWithMLResult } from "./ml-client";
export type { MLServiceResponse } from "./ml-client";
export type { DomainRiskSignals } from "./domain-analysis";
export type { ExtractedFeatures } from "./features";
//# sourceMappingURL=index.d.ts.map