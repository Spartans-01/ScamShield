import type { DetectionCategory, DetectionMatch, ReplayPreviewItem } from "@scamshield/shared-types";

// ── Exposure metadata ─────────────────────────────────────────────────────────

const EXPOSURE_TYPE: Record<DetectionCategory, string> = {
  secret:         "Credential / API Key Exposure",
  credit_card:    "Payment Data Exposure",
  iban:           "Banking Data Exposure",
  swift_bic:      "Financial Routing Exposure",
  hr_data:        "Employee Confidential Data Exposure",
  email:          "Personal Identity Exposure",
  phone:          "Direct Contact Exposure",
  address:        "Physical Location Exposure",
  employee_id:    "Internal Identifier Exposure",
  customer_id:    "Customer Reference Exposure",
  custom_keyword: "Restricted Information Exposure",
};

const POSSIBLE_IMPACT: Record<DetectionCategory, string> = {
  secret:         "Could allow unauthorized API or system access",
  credit_card:    "Could enable financial fraud or unauthorized transactions",
  iban:           "Could enable unauthorized bank transfers or financial exfiltration",
  swift_bic:      "Could expose international banking routing data",
  hr_data:        "Could expose employee confidential records — GDPR/POPIA Art. 9",
  email:          "Could expose personal identity information — GDPR/POPIA Art. 4",
  phone:          "Could enable direct targeting or social engineering attacks",
  address:        "Could allow physical tracking or enable identity theft",
  employee_id:    "Could link to employee records or internal systems",
  customer_id:    "Could be used to access or correlate customer data",
  custom_keyword: "Could expose organisation-restricted information",
};

// ── Value masking ────────────────────────────────────────────────────────────

/**
 * Masks a raw matched value for safe display in the Leak Replay panel.
 * Keeps a small prefix and suffix visible so the user can recognise their
 * own data — without exposing the full secret.
 *
 * Examples:
 *   "sk_live_51Jx9abc..."  → "sk_**********bc"
 *   "thabo@company.co.za"  → "th**************za"
 *   "4111 1111 1111 1111"  → "41**************11"
 *
 * IMPORTANT: This function is intentionally pure — it receives the raw value
 * in memory, returns the masked string, and the caller never stores the raw.
 */
export function maskValue(raw: string): string {
  const v = raw.trim();
  if (v.length <= 4)  return "*".repeat(v.length);
  if (v.length <= 8)  return v.slice(0, 2) + "*".repeat(v.length - 2);
  const stars = Math.min(v.length - 5, 14);
  return v.slice(0, 3) + "*".repeat(stars) + v.slice(-2);
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Builds a Leak Replay preview from the detection engine's match list.
 *
 * Each entry shows what *would* have been exposed if the message had been
 * sent — using masked values only. De-duplicates by category+value so the
 * same credential is not shown twice.
 *
 * Raw matched values are only held in the local `matches` parameter; they
 * are masked immediately and never returned in unmasked form.
 */
export function buildLeakReplayPreview(matches: DetectionMatch[]): ReplayPreviewItem[] {
  const seen = new Set<string>();
  const items: ReplayPreviewItem[] = [];

  for (const match of matches) {
    const cat = match.category;
    const dedupeKey = match.matchedText ? `${cat}:${match.matchedText}` : cat;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    items.push({
      category: cat,
      maskedValue: match.matchedText
        ? maskValue(match.matchedText)
        : `[${cat.toUpperCase().replace(/_/g, " ")}]`,
      exposureType: EXPOSURE_TYPE[cat] ?? "Sensitive Data Exposure",
      possibleImpact: POSSIBLE_IMPACT[cat] ?? "Could expose sensitive information",
    });
  }

  return items;
}
