/**
 * domain-intel.ts
 * Runs in the background service worker.
 * Fetches domain metadata from the proxy and scores the domain.
 */

import { PROXY_BASE_URL } from "../config";

export interface DomainIntelligence {
  domain: string;
  creationDate: string | null;
  ageInDays: number | null;
  registrar: string | null;
  country: string | null;
  isNewDomain: boolean;        // < 90 days old
  isVeryNewDomain: boolean;    // < 14 days old
  isSuspiciousTLD: boolean;
  hasHomoglyphs: boolean;      // e.g. paypa1.com, g00gle.com
  isIPAddress: boolean;
  hasExcessiveSubdomains: boolean;
  structuralRiskScore: number; // 0-100 based on structure alone
  fetchError: string | null;
}

// TLDs commonly abused for phishing
const SUSPICIOUS_TLDS = new Set([
  ".xyz", ".top", ".click", ".loan", ".work", ".date", ".bid",
  ".win", ".download", ".stream", ".gq", ".cf", ".ml", ".ga", ".tk",
  ".buzz", ".icu", ".vip", ".cyou", ".bar", ".monster",
]);

// Homoglyph patterns
const HOMOGLYPH_PATTERN = /[0o](?=.*[a-z])|[1il](?=.*[a-z])|rn(?=.*[a-z])/i;

export async function fetchDomainIntelligence(hostname: string): Promise<DomainIntelligence> {
  const base: DomainIntelligence = {
    domain: hostname,
    creationDate: null,
    ageInDays: null,
    registrar: null,
    country: null,
    isNewDomain: false,
    isVeryNewDomain: false,
    isSuspiciousTLD: false,
    hasHomoglyphs: false,
    isIPAddress: false,
    hasExcessiveSubdomains: false,
    structuralRiskScore: 0,
    fetchError: null,
  };

  // --- Structural checks (no API needed) ---
  base.isIPAddress = /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname);

  const parts = hostname.split(".");
  base.isSuspiciousTLD = SUSPICIOUS_TLDS.has("." + parts[parts.length - 1]);
  base.hasExcessiveSubdomains = parts.length > 4;
  base.hasHomoglyphs = HOMOGLYPH_PATTERN.test(hostname);

  // --- Fetch WHOIS data from proxy ---
  try {
    const response = await fetch(`${PROXY_BASE_URL}/domain-intel?domain=${encodeURIComponent(hostname)}`, {
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      throw new Error(`Proxy returned ${response.status}`);
    }

    const data = await response.json();

    if (data.creationDate) {
      base.creationDate = data.creationDate;
      const ageMs = Date.now() - new Date(data.creationDate).getTime();
      base.ageInDays = Math.floor(ageMs / (1000 * 60 * 60 * 24));
      base.isNewDomain = base.ageInDays < 90;
      base.isVeryNewDomain = base.ageInDays < 14;
    }

    base.registrar = data.registrar || null;
    base.country = data.country || null;

  } catch (err) {
    base.fetchError = (err as Error).message;
    // Continue with structural signals only — don't block on API failure
  }

  // --- Compute structural risk score ---
  let score = 0;
  if (base.isIPAddress) score += 40;
  if (base.isVeryNewDomain) score += 35;
  else if (base.isNewDomain) score += 20;
  if (base.isSuspiciousTLD) score += 20;
  if (base.hasHomoglyphs) score += 25;
  if (base.hasExcessiveSubdomains) score += 15;
  base.structuralRiskScore = Math.min(score, 100);

  return base;
}

/**
 * Quick structural-only check — no API round-trip.
 * Use this as an immediate first pass before the async fetch resolves.
 */
export function quickDomainRisk(hostname: string): number {
  let score = 0;
  const parts = hostname.split(".");

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) score += 40;
  if (SUSPICIOUS_TLDS.has("." + parts[parts.length - 1])) score += 20;
  if (parts.length > 4) score += 15;
  if (HOMOGLYPH_PATTERN.test(hostname)) score += 25;

  return Math.min(score, 100);
}
