/**
 * ScamShield AI Engine — Feature extraction.
 * Transforms an ActionRiskContext into a flat set of boolean/numeric features
 * used by the weighted scoring classifier.
 */

import type { ActionRiskContext } from "@scamshield/shared-types";
import {
  detectUrgencySignals,
  detectBrandImpersonation,
  hasSensitiveFormLabels,
  isKnownSafeDestination,
} from "./signals";
import { analyzeDomain } from "./domain-analysis";

export interface ExtractedFeatures {
  // ── Destination ─────────────────────────────────────────────────────────
  isKnownSafeDestination: boolean;
  isUnknownDestination: boolean;
  isHttpOnly: boolean;
  isIPAddress: boolean;

  // ── Typo-squatting ───────────────────────────────────────────────────────
  typoSquatTarget: string | null;
  typoSquatScore: number; // Levenshtein distance (lower = more suspicious)

  // ── Suspicious URL structure ─────────────────────────────────────────────
  hasSuspiciousPath: boolean;
  hasSubdomainOfBrand: boolean;
  hasRedirectParam: boolean;
  hasAtSymbol: boolean;

  // ── Page content signals ─────────────────────────────────────────────────
  urgencyPhrases: string[];
  hasUrgencyWords: boolean;
  hasBrandImpersonation: string | null;

  // ── Form signals ─────────────────────────────────────────────────────────
  formLabelsAreSensitive: boolean;

  // ── Behaviour signals ────────────────────────────────────────────────────
  pastedSensitiveData: boolean;
  fastSubmit: boolean;

  // ── Detection signals ────────────────────────────────────────────────────
  hasHighCriticalityCategories: boolean;
  categoryCount: number;
  matchVolume: number;

  // ── Action type ──────────────────────────────────────────────────────────
  userActionIsFormSubmit: boolean;
  userActionIsLinkClick: boolean;
  userActionIsPromptSend: boolean;
}

const HIGH_CRITICALITY_CATEGORIES = new Set(["secret", "credit_card", "iban"]);

export function extractFeatures(ctx: ActionRiskContext): ExtractedFeatures {
  const knownSafe = isKnownSafeDestination(ctx.destinationUrl);
  const domain = analyzeDomain(ctx.destinationUrl);

  let hostname = "";
  try {
    hostname = new URL(ctx.destinationUrl).hostname;
  } catch {
    hostname = ctx.destinationUrl;
  }

  const urgencyPhrases = detectUrgencySignals(ctx.pageTitle ?? "", ctx.pageTextSnippet ?? "");

  const brandImpersonation = detectBrandImpersonation(
    ctx.pageTextSnippet ?? "",
    ctx.pageTitle ?? "",
    hostname,
  );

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
    hasHighCriticalityCategories: ctx.detectedCategories.some((c) =>
      HIGH_CRITICALITY_CATEGORIES.has(c),
    ),
    categoryCount: ctx.detectedCategories.length,
    matchVolume: ctx.matchCount,

    // Action
    userActionIsFormSubmit: ctx.userAction === "form_submit",
    userActionIsLinkClick: ctx.userAction === "link_click",
    userActionIsPromptSend: ctx.userAction === "prompt_send",
  };
}
