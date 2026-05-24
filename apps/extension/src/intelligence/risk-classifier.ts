/**
 * risk-classifier.ts
 * Pure scoring logic — no API calls.
 * Aggregates domain intel, URL reputation, and page context into a final score.
 */

import type { PageContext } from "../context/page-context";
import type { DomainIntelligence } from "./domain-intel";
import type { URLReputationResult } from "./url-reputation";
import { reputationRiskScore } from "./url-reputation";

export type RiskLevel = "safe" | "low" | "medium" | "high" | "critical";

export interface RiskReason {
  code: string;
  label: string;
  score: number; // How much this reason contributed
}

export interface RiskAssessment {
  score: number;          // 0-100
  level: RiskLevel;
  reasons: RiskReason[];
  shouldBlock: boolean;   // auto-block at high/critical
  shouldWarn: boolean;    // show warning at medium+
  attackType: string | null; // "phishing" | "fake-banking" | "social-engineering" | null
}

/** Classify page risk. classifyActionRisk is the main entry point. */
export function classifyActionRisk(
  context: PageContext,
  domain: DomainIntelligence | null,
  reputation: URLReputationResult | null
): RiskAssessment {
  const reasons: RiskReason[] = [];
  let score = 0;

  // ── Domain intelligence signals ─────────────────────────────────────────────
  if (domain) {
    if (domain.isIPAddress) {
      reasons.push({ code: "ip-address-login", label: "Login page hosted on raw IP address", score: 40 });
      score += 40;
    }
    if (domain.isVeryNewDomain) {
      reasons.push({ code: "very-new-domain", label: `Domain registered ${domain.ageInDays} days ago`, score: 35 });
      score += 35;
    } else if (domain.isNewDomain) {
      reasons.push({ code: "new-domain", label: `Domain registered ${domain.ageInDays} days ago`, score: 20 });
      score += 20;
    }
    if (domain.isSuspiciousTLD) {
      reasons.push({ code: "suspicious-tld", label: `Suspicious domain extension (.${domain.domain.split(".").pop()})`, score: 20 });
      score += 20;
    }
    if (domain.hasHomoglyphs) {
      reasons.push({ code: "homoglyph", label: "Domain uses look-alike characters (typosquatting)", score: 30 });
      score += 30;
    }
    if (domain.hasExcessiveSubdomains) {
      reasons.push({ code: "subdomain-abuse", label: "Excessive subdomains — common phishing pattern", score: 15 });
      score += 15;
    }
  }

  // ── URL / reputation signals ─────────────────────────────────────────────────
  if (reputation) {
    const repScore = reputationRiskScore(reputation);
    if (reputation.isKnownMalicious) {
      reasons.push({
        code: "known-malicious",
        label: `Flagged by Google Safe Browsing: ${reputation.safeBrowsingThreats.join(", ")}`,
        score: 100,
      });
      score = 100; // Hard ceiling hit
    } else if (repScore >= 70) {
      reasons.push({ code: "urlscan-malicious", label: "URLScan.io flagged this page as malicious", score: repScore });
      score = Math.max(score, repScore);
    } else if (repScore >= 40) {
      reasons.push({ code: "urlscan-suspicious", label: "URLScan.io flagged this page as suspicious", score: repScore });
      score = Math.max(score, repScore);
    }
  }

  // ── Page content signals ─────────────────────────────────────────────────────

  // Brand impersonation — page mentions a brand but the domain doesn't match
  if (context.detectedBrands.length > 0 && domain) {
    const brand = context.detectedBrands[0];
    const domainMatchesBrand = domain.domain.toLowerCase().includes(brand.replace(/\s+/g, ""));
    if (!domainMatchesBrand) {
      reasons.push({
        code: "brand-impersonation",
        label: `Page claims to be "${brand}" but domain doesn't match`,
        score: 40,
      });
      score += 40;
    }
  }

  // Urgency manipulation
  if (context.urgencyPhrases.length >= 2) {
    reasons.push({
      code: "urgency-manipulation",
      label: `Multiple urgency tactics detected (${context.urgencyPhrases.length} phrases)`,
      score: 20,
    });
    score += 20;
  } else if (context.urgencyPhrases.length === 1) {
    reasons.push({ code: "urgency-phrase", label: "Urgency language detected", score: 10 });
    score += 10;
  }

  // Sensitive form on mismatched context
  if (context.hasPasswordField && domain?.isNewDomain) {
    reasons.push({
      code: "password-on-new-domain",
      label: "Password field on a recently-registered domain",
      score: 25,
    });
    score += 25;
  }

  if (context.hasPaymentForm && (domain?.isNewDomain || domain?.isSuspiciousTLD)) {
    reasons.push({
      code: "payment-on-suspicious-domain",
      label: "Payment form on a suspicious domain",
      score: 30,
    });
    score += 30;
  }

  // No HTTPS
  if (context.url.startsWith("http://") && context.hasSensitiveInputs) {
    reasons.push({ code: "no-https", label: "Submitting sensitive data over unencrypted HTTP", score: 35 });
    score += 35;
  }

  // ── Clamp + classify ─────────────────────────────────────────────────────────
  score = Math.min(score, 100);

  const level: RiskLevel =
    score >= 80 ? "critical" :
    score >= 60 ? "high" :
    score >= 40 ? "medium" :
    score >= 20 ? "low" :
    "safe";

  const attackType = detectAttackType(context, reasons);

  return {
    score,
    level,
    reasons: reasons.sort((a, b) => b.score - a.score),
    shouldBlock: score >= 60,
    shouldWarn: score >= 30,
    attackType,
  };
}

/**
 * Fallback classifier for when API data isn't available yet.
 * Uses only page-level heuristics.
 */
export function fallbackRisk(context: PageContext): RiskAssessment {
  return classifyActionRisk(context, null, null);
}

function detectAttackType(context: PageContext, reasons: RiskReason[]): string | null {
  const codes = new Set(reasons.map((r) => r.code));

  if (codes.has("brand-impersonation") && context.hasPasswordField) return "phishing";
  if (context.hasPaymentForm && (codes.has("new-domain") || codes.has("very-new-domain"))) {
    return "fake-payment-page";
  }
  if (codes.has("known-malicious")) return "known-malware";
  if (context.hasLoginForm && codes.has("homoglyph")) return "typosquatting";
  if (context.urgencyPhrases.length >= 2 && !context.hasPasswordField) return "social-engineering";

  return null;
}
