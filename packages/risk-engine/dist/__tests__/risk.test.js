import { describe, it, expect } from "vitest";
import { calculateRisk } from "../risk";
function mockResult(categories, matchCount = 1, severityScore = 50) {
    return {
        categories,
        matches: Array.from({ length: matchCount }, (_, i) => ({
            category: categories[i % categories.length],
            ruleId: `test-rule-${i}`,
            confidence: 0.9,
        })),
        severityScore,
        recommendation: "warn",
        reasons: [],
    };
}
describe("calculateRisk", () => {
    it("returns critical for credit_card + email combination", () => {
        const result = calculateRisk(mockResult(["credit_card", "email"], 2, 80), "chatgpt");
        expect(result.level).toBe("critical");
        expect(result.score).toBeGreaterThanOrEqual(80);
    });
    it("returns high or critical for IBAN alone", () => {
        const result = calculateRisk(mockResult(["iban"], 1, 70), "chatgpt");
        expect(["high", "critical"]).toContain(result.level);
    });
    it("applies tool risk multiplier — perplexity scores higher than chatgpt", () => {
        const base = calculateRisk(mockResult(["email"], 1, 40), "chatgpt");
        const elevated = calculateRisk(mockResult(["email"], 1, 40), "perplexity");
        expect(elevated.score).toBeGreaterThan(base.score);
    });
    it("volume bonus increases score when many matches detected", () => {
        const one = calculateRisk(mockResult(["email"], 1, 40), "chatgpt");
        const many = calculateRisk(mockResult(["email"], 5, 40), "chatgpt");
        expect(many.score).toBeGreaterThan(one.score);
    });
    it("low risk for low-severity single category", () => {
        const result = calculateRisk(mockResult(["customer_id"], 1, 10), "chatgpt");
        expect(["low", "medium"]).toContain(result.level);
    });
    it("returns recommendation aligned with level", () => {
        const critical = calculateRisk(mockResult(["secret"], 1, 90), "chatgpt");
        expect(critical.recommendation).toBe("block");
        const low = calculateRisk(mockResult(["customer_id"], 1, 10), "chatgpt");
        expect(["allow", "warn"]).toContain(low.recommendation);
    });
    it("includes signals for each contributing factor", () => {
        const result = calculateRisk(mockResult(["credit_card", "email"], 3, 90), "perplexity");
        const signalTypes = result.signals.map((s) => s.signal);
        expect(signalTypes).toContain("category_criticality");
        expect(signalTypes).toContain("volume");
        expect(signalTypes).toContain("category_correlation");
        expect(signalTypes).toContain("destination_risk");
    });
    it("score is capped at 100", () => {
        // Max-risk scenario
        const result = calculateRisk(mockResult(["secret", "credit_card", "iban", "email"], 10, 100), "perplexity");
        expect(result.score).toBeLessThanOrEqual(100);
    });
    it("returns allow for empty detection", () => {
        const empty = calculateRisk({ categories: [], matches: [], severityScore: 0, recommendation: "allow", reasons: [] }, "chatgpt");
        expect(empty.level).toBe("low");
        expect(empty.recommendation).toBe("allow");
    });
});
//# sourceMappingURL=risk.test.js.map