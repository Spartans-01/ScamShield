/**
 * ScamShield AI Engine — Domain risk analysis.
 * Analyses destination URLs for typo-squatting, HTTP-only, suspicious paths,
 * IP addresses, and subdomain brand abuse — all without network requests.
 */
export interface DomainRiskSignals {
    /** URL uses http:// instead of https:// */
    isHttpOnly: boolean;
    /** The brand name this domain appears to impersonate, or null */
    typoSquatTarget: string | null;
    /** Levenshtein distance to the closest brand (0 = exact match) */
    typoSquatDistance: number;
    /** URL path matches a known phishing pattern */
    hasSuspiciousPath: boolean;
    /** Hostname is a plain IP address */
    isIPAddress: boolean;
    /** A known brand appears in a subdomain but NOT in the apex domain */
    hasSubdomainOfBrand: boolean;
    /** URL contains redirect query parameters (often used in phishing) */
    hasRedirectParam: boolean;
    /** URL contains @ (credential-bypass trick) */
    hasAtSymbol: boolean;
}
export declare function analyzeDomain(url: string): DomainRiskSignals;
//# sourceMappingURL=domain-analysis.d.ts.map