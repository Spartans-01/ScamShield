/**
 * Redaction utilities for creating masked previews and sanitised copies.
 * The display functions (redactEmail etc.) create partially masked strings.
 * buildRedactedText produces a full replacement string safe to send.
 */
import type { DetectionMatch } from "@scamshield/shared-types";
export declare function redactEmail(email: string): string;
export declare function redactIban(iban: string): string;
export declare function redactCreditCard(cc: string): string;
export declare function redactPhone(phone: string): string;
export declare function redactGeneric(text: string): string;
export declare function redactMatch(text: string, category: string): string;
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
export declare function splitMatches(text: string, matches: DetectionMatch[], labels?: Record<string, string>): TextSegment[];
/**
 * Builds a cleaned copy of `text` in which every detected detail is replaced by
 * its label. Pass `labels` to translate the wording.
 */
export declare function buildRedactedText(text: string, matches: DetectionMatch[], labels?: Record<string, string>): string;
//# sourceMappingURL=redact.d.ts.map