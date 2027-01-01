/**
 * Redaction utilities for creating masked previews and sanitised copies.
 * The display functions (redactEmail etc.) create partially masked strings.
 * buildRedactedText produces a full replacement string safe to send.
 */

import type { DetectionMatch } from "@scamshield/shared-types";

export function redactEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!domain) return "***@***";
  return `${local[0]}***@${domain}`;
}

export function redactIban(iban: string): string {
  const clean = iban.replace(/\s/g, "");
  if (clean.length < 8) return "****";
  return `${clean.slice(0, 4)}${"*".repeat(clean.length - 8)}${clean.slice(-4)}`;
}

export function redactCreditCard(cc: string): string {
  const digits = cc.replace(/\D/g, "");
  if (digits.length < 8) return "****";
  return `${digits.slice(0, 4)} **** **** ${digits.slice(-4)}`;
}

export function redactPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return "****";
  return `${"*".repeat(digits.length - 4)}${digits.slice(-4)}`;
}

export function redactGeneric(text: string): string {
  if (text.length <= 4) return "****";
  return `${text.slice(0, 2)}${"*".repeat(text.length - 4)}${text.slice(-2)}`;
}

export function redactMatch(text: string, category: string): string {
  switch (category) {
    case "email":
      return redactEmail(text);
    case "iban":
      return redactIban(text);
    case "credit_card":
      return redactCreditCard(text);
    case "phone":
      return redactPhone(text);
    default:
      return redactGeneric(text);
  }
}

/** Default replacement labels, written into the cleaned text in square brackets. */
const REDACT_LABELS: Record<string, string> = {
  email: "email",
  phone: "phone number",
  iban: "IBAN",
  swift_bic: "bank code",
  credit_card: "card number",
  address: "address",
  customer_id: "customer ID",
  employee_id: "employee ID",
  secret: "secret",
  hr_data: "HR data",
  custom_keyword: "removed",
};

/** When two matches cover the same characters, the more serious category wins. */
const CATEGORY_PRIORITY: Record<string, number> = {
  secret: 10,
  credit_card: 9,
  iban: 8,
  swift_bic: 8,
  hr_data: 7,
  email: 6,
  phone: 5,
  address: 4,
  employee_id: 3,
  customer_id: 2,
  custom_keyword: 1,
};

/** One piece of the message: plain text, or a detail that was found in it. */
export interface TextSegment {
  text: string;
  /** Set when this piece is a detected detail. */
  match?: DetectionMatch;
  /** What replaces the detail in the cleaned text, e.g. "[email]". */
  label?: string;
}

/**
 * Splits `text` into plain pieces and detected details, in reading order.
 *
 * Overlapping matches are resolved first (the longer one wins, then the more
 * serious category), so a phone pattern inside an IBAN cannot break the text.
 *
 * When a message holds several different values of one kind they are numbered
 * ("[email 1]", "[email 2]"), and a repeated value keeps its number. The reader
 * can still tell who is who without seeing any real value.
 */
export function splitMatches(
  text: string,
  matches: DetectionMatch[],
  labels: Record<string, string> = {},
): TextSegment[] {
  type Positioned = DetectionMatch & { start: number; end: number };

  const byPriority = matches
    .filter(
      (m): m is Positioned => m.start !== undefined && m.end !== undefined,
    )
    .sort(
      (a, b) =>
        b.end - b.start - (a.end - a.start) ||
        (CATEGORY_PRIORITY[b.category] ?? 0) -
          (CATEGORY_PRIORITY[a.category] ?? 0),
    );

  const kept: Positioned[] = [];
  for (const m of byPriority) {
    if (!kept.some((k) => m.start < k.end && m.end > k.start)) kept.push(m);
  }
  kept.sort((a, b) => a.start - b.start);

  const valuesByCategory = new Map<string, string[]>();
  for (const m of kept) {
    const values = valuesByCategory.get(m.category) ?? [];
    const value = text.slice(m.start, m.end).trim();
    if (!values.includes(value)) values.push(value);
    valuesByCategory.set(m.category, values);
  }

  const segments: TextSegment[] = [];
  let at = 0;
  for (const m of kept) {
    if (m.start > at) segments.push({ text: text.slice(at, m.start) });
    const value = text.slice(m.start, m.end);
    const values = valuesByCategory.get(m.category)!;
    const name =
      labels[m.category] ??
      REDACT_LABELS[m.category] ??
      REDACT_LABELS.custom_keyword;
    const number =
      values.length > 1 ? ` ${values.indexOf(value.trim()) + 1}` : "";
    segments.push({ text: value, match: m, label: `[${name}${number}]` });
    at = m.end;
  }
  if (at < text.length) segments.push({ text: text.slice(at) });
  return segments;
}

/**
 * Builds a cleaned copy of `text` in which every detected detail is replaced by
 * its label. Pass `labels` to translate the wording.
 */
export function buildRedactedText(
  text: string,
  matches: DetectionMatch[],
  labels?: Record<string, string>,
): string {
  return splitMatches(text, matches, labels)
    .map((segment) => segment.label ?? segment.text)
    .join("");
}
