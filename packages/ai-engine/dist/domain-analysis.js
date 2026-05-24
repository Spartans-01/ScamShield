/**
 * ScamShield AI Engine — Domain risk analysis.
 * Analyses destination URLs for typo-squatting, HTTP-only, suspicious paths,
 * IP addresses, and subdomain brand abuse — all without network requests.
 */
import { KNOWN_BRANDS, SUSPICIOUS_PATHS, REDIRECT_PARAMS } from "./signals";
// ── Levenshtein distance ─────────────────────────────────────────────────────
function levenshtein(a, b) {
    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            dp[i][j] =
                a[i - 1] === b[j - 1]
                    ? dp[i - 1][j - 1]
                    : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
        }
    }
    return dp[m][n];
}
// ── Strip TLD to get apex label ──────────────────────────────────────────────
/** Returns the registrable domain label without TLD, e.g. "paypal" from "paypal.co.uk". */
function apexLabel(hostname) {
    const parts = hostname.split(".");
    // Remove known multi-part TLDs (co.uk, com.au, gov.za, etc.)
    if (parts.length >= 3) {
        const last2 = `${parts[parts.length - 2]}.${parts[parts.length - 1]}`;
        const multiTlds = ["co.uk", "com.au", "co.za", "org.uk", "gov.uk", "gov.za", "gov.au"];
        if (multiTlds.includes(last2)) {
            return parts[parts.length - 3] ?? "";
        }
    }
    return parts[parts.length - 2] ?? "";
}
const IPV4_RE = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/;
export function analyzeDomain(url) {
    let parsed;
    try {
        parsed = new URL(url);
    }
    catch {
        // Un-parseable URL — treat as maximally suspicious
        return {
            isHttpOnly: true,
            typoSquatTarget: null,
            typoSquatDistance: 99,
            hasSuspiciousPath: false,
            isIPAddress: false,
            hasSubdomainOfBrand: false,
            hasRedirectParam: false,
            hasAtSymbol: url.includes("@"),
        };
    }
    const hostname = parsed.hostname.toLowerCase();
    const scheme = parsed.protocol; // "https:" or "http:"
    const pathname = parsed.pathname.toLowerCase();
    const search = parsed.search.toLowerCase();
    // ── HTTP-only check ──────────────────────────────────────────────────────
    const isHttpOnly = scheme === "http:";
    // ── IP address check ─────────────────────────────────────────────────────
    const isIPAddress = IPV4_RE.test(hostname);
    // ── Typo-squatting detection ─────────────────────────────────────────────
    const apex = apexLabel(hostname);
    let typoSquatTarget = null;
    let typoSquatDistance = 99;
    if (!isIPAddress && apex) {
        for (const brand of KNOWN_BRANDS) {
            // Skip if this IS the brand's real domain
            if (apex === brand)
                continue;
            const dist = levenshtein(apex, brand);
            if (dist <= 2 && dist < typoSquatDistance) {
                typoSquatDistance = dist;
                typoSquatTarget = brand;
            }
        }
    }
    // ── Suspicious path ──────────────────────────────────────────────────────
    const hasSuspiciousPath = SUSPICIOUS_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));
    // ── Redirect param ───────────────────────────────────────────────────────
    const hasRedirectParam = REDIRECT_PARAMS.some((p) => search.includes(`${p}=`));
    // ── @ symbol in URL (credential bypass) ─────────────────────────────────
    const hasAtSymbol = parsed.href.includes("@");
    // ── Subdomain brand abuse ────────────────────────────────────────────────
    // E.g. "paypal.login-verify.xyz" — "paypal" appears in subdomain, not apex
    const domainParts = hostname.split(".");
    const hasSubdomainOfBrand = !isIPAddress &&
        domainParts.length > 2 &&
        KNOWN_BRANDS.some((brand) => {
            const brandInSubdomain = domainParts.slice(0, -2).some((part) => part.includes(brand));
            const brandIsApex = apex === brand;
            return brandInSubdomain && !brandIsApex;
        });
    return {
        isHttpOnly,
        typoSquatTarget,
        typoSquatDistance,
        hasSuspiciousPath,
        isIPAddress,
        hasSubdomainOfBrand,
        hasRedirectParam,
        hasAtSymbol,
    };
}
//# sourceMappingURL=domain-analysis.js.map