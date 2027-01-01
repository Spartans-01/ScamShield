import type { DetectionMatch, ReplayPreviewItem } from "@scamshield/shared-types";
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
export declare function maskValue(raw: string): string;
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
export declare function buildLeakReplayPreview(matches: DetectionMatch[]): ReplayPreviewItem[];
//# sourceMappingURL=preview.d.ts.map