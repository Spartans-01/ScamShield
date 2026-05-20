import type { DetectionResult, CustomPattern } from "@scamshield/shared-types";
import { type DetectionRule } from "./rules";
/**
 * Main detection engine.
 * Runs all rules against input text and produces a structured result.
 */
export declare function detect(text: string, customPatterns?: CustomPattern[], customKeywords?: string[]): DetectionResult;
export type { DetectionRule };
//# sourceMappingURL=detector.d.ts.map