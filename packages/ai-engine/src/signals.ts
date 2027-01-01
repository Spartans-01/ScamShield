/**
 * ScamShield AI Engine — Urgency words, brand signals, scam patterns.
 * All data is imported from the JSON knowledge base at build time.
 */

import scamPatterns from "../data/scam-patterns.json";
import actionRiskRules from "../data/action-risk-rules.json";
import brandDirectory from "../data/brand-directory.json";

// ── Urgency signals ──────────────────────────────────────────────────────────

const URGENCY_PHRASES: string[] = [
  ...scamPatterns.urgency,
  ...scamPatterns.credentialHarvesting,
  ...scamPatterns.financialScam,
  ...scamPatterns.deliveryScam,
  ...scamPatterns.supportScam,
];

/**
 * Scans page title + text snippet for urgency / scam phrases.
 * Returns the list of phrases that matched (never raw user text).
 */
export function detectUrgencySignals(title: string, text: string): string[] {
  const combined = `${title} ${text}`.toLowerCase();
  return URGENCY_PHRASES.filter((phrase) => combined.includes(phrase.toLowerCase()));
}

// ── Brand impersonation ──────────────────────────────────────────────────────

type BrandEntry = {
  officialDomains: string[];
  keywords: string[];
};

const BRAND_DIRECTORY = brandDirectory as Record<string, BrandEntry>;

/** Whole words only: "purchase" is not the bank Chase, and "groups" is not the parcel service UPS. */
function mentions(text: string, keyword: string): boolean {
  const word = keyword.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${word}(?![a-z0-9])`).test(text);
}

/**
 * Checks whether the page text/title mentions a known brand but the current
 * hostname is NOT one of that brand's official domains.
 * Returns the impersonated brand name, or null if no impersonation detected.
 */
export function detectBrandImpersonation(
  pageText: string,
  pageTitle: string,
  currentHostname: string,
): string | null {
  const combined = `${pageTitle} ${pageText}`.toLowerCase();
  const hostname = currentHostname.toLowerCase();

  for (const [brandName, entry] of Object.entries(BRAND_DIRECTORY)) {
    // Skip if current domain IS the official domain
    const isOfficialDomain = entry.officialDomains.some(
      (d) => hostname === d || hostname.endsWith(`.${d}`),
    );
    if (isOfficialDomain) continue;

    // Check if any brand keyword appears prominently in the page content
    const mentioned = entry.keywords.some((kw) => mentions(combined, kw));
    if (mentioned) return brandName;
  }
  return null;
}

// ── Sensitive form labels ────────────────────────────────────────────────────

const SENSITIVE_LABEL_TERMS: string[] = actionRiskRules.sensitiveFormLabels;

/**
 * Returns true if any form label contains terms associated with credential
 * or financial data harvesting.
 */
export function hasSensitiveFormLabels(formLabels: string[]): boolean {
  const combined = formLabels.join(" ").toLowerCase();
  return SENSITIVE_LABEL_TERMS.some((term) => combined.includes(term.toLowerCase()));
}

// ── Known safe destinations ──────────────────────────────────────────────────

const KNOWN_SAFE_DESTINATIONS: string[] = actionRiskRules.knownSafeDestinations;

/**
 * Returns true if the destination URL hostname is a known-safe service
 * (major AI tools that have clear data policies and are not phishing targets).
 */
export function isKnownSafeDestination(url: string): boolean {
  try {
    const hostname = new URL(url).hostname.toLowerCase();
    return KNOWN_SAFE_DESTINATIONS.some(
      (safe) => hostname === safe || hostname.endsWith(`.${safe}`),
    );
  } catch {
    return false;
  }
}

// ── Export raw data for domain analysis ──────────────────────────────────────

export const KNOWN_BRANDS: string[] = actionRiskRules.knownBrands;
export const SUSPICIOUS_PATHS: string[] = actionRiskRules.suspiciousPaths;
export const REDIRECT_PARAMS: string[] = actionRiskRules.redirectParams;
