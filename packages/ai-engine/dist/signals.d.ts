/**
 * ScamShield AI Engine — Urgency words, brand signals, scam patterns.
 * All data is imported from the JSON knowledge base at build time.
 */
/**
 * Scans page title + text snippet for urgency / scam phrases.
 * Returns the list of phrases that matched (never raw user text).
 */
export declare function detectUrgencySignals(title: string, text: string): string[];
/**
 * Checks whether the page text/title mentions a known brand but the current
 * hostname is NOT one of that brand's official domains.
 * Returns the impersonated brand name, or null if no impersonation detected.
 */
export declare function detectBrandImpersonation(pageText: string, pageTitle: string, currentHostname: string): string | null;
/**
 * Returns true if any form label contains terms associated with credential
 * or financial data harvesting.
 */
export declare function hasSensitiveFormLabels(formLabels: string[]): boolean;
/**
 * Returns true if the destination URL hostname is a known-safe service
 * (major AI tools that have clear data policies and are not phishing targets).
 */
export declare function isKnownSafeDestination(url: string): boolean;
export declare const KNOWN_BRANDS: string[];
export declare const SUSPICIOUS_PATHS: string[];
export declare const REDIRECT_PARAMS: string[];
//# sourceMappingURL=signals.d.ts.map