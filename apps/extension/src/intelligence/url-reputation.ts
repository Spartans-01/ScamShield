/**
 * url-reputation.ts
 * Runs in the background service worker.
 * Queries reputation APIs via the secure proxy.
 */

import { PROXY_BASE_URL } from "../config";

export interface URLReputationResult {
  url: string;
  isKnownMalicious: boolean;         // Google Safe Browsing hit
  safeBrowsingThreats: string[];     // ["MALWARE", "SOCIAL_ENGINEERING", ...]
  urlScanScore: number | null;       // 0-100 from URLScan (null = not scanned)
  urlScanVerdict: string | null;     // "malicious" | "suspicious" | "clean" | null
  urlScanScreenshotUrl: string | null;
  fetchError: string | null;
  fromCache: boolean;
}

// In-memory cache to avoid repeat API calls on the same URL
const reputationCache = new Map<string, { result: URLReputationResult; timestamp: number }>();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

function getCacheKey(url: string): string {
  try {
    const u = new URL(url);
    // Cache at the origin+path level (ignore query params to reduce cache misses)
    return u.origin + u.pathname;
  } catch {
    return url;
  }
}

export async function checkURLReputation(url: string): Promise<URLReputationResult> {
  const cacheKey = getCacheKey(url);
  const cached = reputationCache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return { ...cached.result, fromCache: true };
  }

  const result: URLReputationResult = {
    url,
    isKnownMalicious: false,
    safeBrowsingThreats: [],
    urlScanScore: null,
    urlScanVerdict: null,
    urlScanScreenshotUrl: null,
    fetchError: null,
    fromCache: false,
  };

  // Run both checks in parallel
  const [sbResult, scanResult] = await Promise.allSettled([
    checkSafeBrowsing(url),
    checkURLScan(url),
  ]);

  if (sbResult.status === "fulfilled") {
    result.isKnownMalicious = sbResult.value.isKnownMalicious;
    result.safeBrowsingThreats = sbResult.value.threats;
  } else {
    result.fetchError = sbResult.reason?.message || "Safe Browsing check failed";
  }

  if (scanResult.status === "fulfilled") {
    result.urlScanScore = scanResult.value.score;
    result.urlScanVerdict = scanResult.value.verdict;
    result.urlScanScreenshotUrl = scanResult.value.screenshotUrl;
  }

  reputationCache.set(cacheKey, { result, timestamp: Date.now() });
  return result;
}

async function checkSafeBrowsing(
  url: string
): Promise<{ isKnownMalicious: boolean; threats: string[] }> {
  const response = await fetch(`${PROXY_BASE_URL}/safe-browsing`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
    signal: AbortSignal.timeout(4000),
  });

  if (!response.ok) throw new Error(`Safe Browsing proxy error: ${response.status}`);

  const data = await response.json();
  // Your proxy returns { threats: string[] } — empty array = clean
  return {
    isKnownMalicious: data.threats.length > 0,
    threats: data.threats,
  };
}

async function checkURLScan(
  url: string
): Promise<{ score: number | null; verdict: string | null; screenshotUrl: string | null }> {
  const response = await fetch(`${PROXY_BASE_URL}/url-scan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
    signal: AbortSignal.timeout(8000), // URLScan is slower
  });

  if (!response.ok) throw new Error(`URLScan proxy error: ${response.status}`);

  const data = await response.json();
  // Your proxy returns { score, verdict, screenshotUrl } or { notFound: true }
  if (data.notFound) return { score: null, verdict: null, screenshotUrl: null };

  return {
    score: data.score ?? null,
    verdict: data.verdict ?? null,
    screenshotUrl: data.screenshotUrl ?? null,
  };
}

/** Derive a 0-100 reputation risk score from the combined result. */
export function reputationRiskScore(rep: URLReputationResult): number {
  if (rep.isKnownMalicious) return 100;

  let score = 0;
  if (rep.urlScanVerdict === "malicious") score = Math.max(score, 90);
  else if (rep.urlScanVerdict === "suspicious") score = Math.max(score, 50);

  if (rep.urlScanScore !== null) score = Math.max(score, rep.urlScanScore);

  return Math.min(score, 100);
}
