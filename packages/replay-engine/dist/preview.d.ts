import type { DetectionMatch, ReplayPreviewItem } from "@scamshield/shared-types";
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