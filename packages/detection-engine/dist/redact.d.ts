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
/**
 * Builds a sanitised copy of `text` by replacing every detection match with
 * its category label (e.g. "[E-MAIL]").
 *
 * Replacements are applied right-to-left so earlier offsets stay valid.
 * Overlapping matches are resolved first (longer / higher-severity match wins)
 * so that structural false-positives — e.g. the phone regex matching digits
 * inside an IBAN — cannot corrupt the surrounding replacements.
 */
export declare function buildRedactedText(text: string, matches: DetectionMatch[]): string;
//# sourceMappingURL=redact.d.ts.map