import type { DetectionCategory } from "@scamshield/shared-types";
export interface DetectionRule {
    id: string;
    category: DetectionCategory;
    name: string;
    pattern: RegExp;
    severity: number;
    validate?: (match: string) => boolean;
}
declare function luhnCheck(num: string): boolean;
export declare const BUILT_IN_RULES: DetectionRule[];
export { luhnCheck };
//# sourceMappingURL=rules.d.ts.map