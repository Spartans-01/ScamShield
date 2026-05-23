import { describe, it, expect } from "vitest";
import { buildLeakReplayPreview } from "../preview";
// ── Helpers ──────────────────────────────────────────────────────────────────
function match(category, matchedText) {
    return { category, ruleId: `${category}-test`, matchedText };
}
// ── Masking ───────────────────────────────────────────────────────────────────
describe("buildLeakReplayPreview — value masking", () => {
    it("masks a long secret API key (keeps prefix + suffix, hides middle)", () => {
        const items = buildLeakReplayPreview([
            match("secret", "sk_live_51Jx9abcDEFGH1234567890"),
        ]);
        expect(items).toHaveLength(1);
        const { maskedValue } = items[0];
        // Prefix 3 chars visible
        expect(maskedValue.startsWith("sk_")).toBe(true);
        // Suffix 2 chars visible (original ends in "90")
        expect(maskedValue.endsWith("90")).toBe(true);
        // Stars in the middle
        expect(maskedValue).toMatch(/\*+/);
    });
    it("masks a short value (4 chars) as all stars", () => {
        const items = buildLeakReplayPreview([match("secret", "1234")]);
        expect(items[0].maskedValue).toBe("****");
    });
    it("masks a medium value (≤8 chars) keeping only first 2 chars", () => {
        const items = buildLeakReplayPreview([match("secret", "sk_abc")]);
        const { maskedValue } = items[0];
        expect(maskedValue.startsWith("sk")).toBe(true);
        expect(maskedValue).toMatch(/\*+/);
        // Length should match original (no expansion)
        expect(maskedValue.length).toBe("sk_abc".length);
    });
    it("masks a credit card number preserving prefix and suffix only", () => {
        const items = buildLeakReplayPreview([
            match("credit_card", "4111 1111 1111 1111"),
        ]);
        const { maskedValue } = items[0];
        expect(maskedValue.startsWith("411")).toBe(true);
        expect(maskedValue.endsWith("11")).toBe(true);
        expect(maskedValue).toMatch(/\*{1,14}/);
    });
    it("masks an email address preserving prefix and suffix only", () => {
        const items = buildLeakReplayPreview([
            match("email", "thabo@company.co.za"),
        ]);
        const { maskedValue } = items[0];
        expect(maskedValue.startsWith("th")).toBe(true);
        expect(maskedValue.endsWith("za")).toBe(true);
    });
});
// ── Raw value not in output ───────────────────────────────────────────────────
describe("buildLeakReplayPreview — raw value never in output", () => {
    it("does not expose a raw API key in maskedValue", () => {
        const rawKey = "ghp_ABCDEFGHIJKLMNOPQRSTUVWXYZabc";
        const items = buildLeakReplayPreview([match("secret", rawKey)]);
        expect(items[0].maskedValue).not.toBe(rawKey);
        expect(items[0].maskedValue).not.toContain("ABCDEFGHIJKLMNOPQRSTUVWX");
    });
    it("does not expose a raw credit card number in maskedValue", () => {
        const rawCard = "5500005555555559";
        const items = buildLeakReplayPreview([match("credit_card", rawCard)]);
        expect(items[0].maskedValue).not.toBe(rawCard);
        // Middle section must be masked
        expect(items[0].maskedValue).toContain("*");
    });
    it("does not expose a raw IBAN in maskedValue", () => {
        const rawIban = "DE89370400440532013000";
        const items = buildLeakReplayPreview([match("iban", rawIban)]);
        expect(items[0].maskedValue).not.toBe(rawIban);
        expect(items[0].maskedValue).toContain("*");
    });
});
// ── De-duplication ────────────────────────────────────────────────────────────
describe("buildLeakReplayPreview — duplicate removal", () => {
    it("removes duplicate entries with the same category and value", () => {
        const key = "sk_live_abc123xyz";
        const items = buildLeakReplayPreview([
            match("secret", key),
            match("secret", key), // exact duplicate
            match("secret", key), // triplicate
        ]);
        expect(items).toHaveLength(1);
    });
    it("keeps distinct values within the same category", () => {
        const items = buildLeakReplayPreview([
            match("email", "alice@example.com"),
            match("email", "bob@example.com"),
        ]);
        expect(items).toHaveLength(2);
    });
    it("keeps distinct categories even with different values", () => {
        const items = buildLeakReplayPreview([
            match("secret", "sk_live_abc123xyz456"),
            match("email", "alice@example.com"),
            match("credit_card", "4111 1111 1111 1111"),
        ]);
        expect(items).toHaveLength(3);
    });
    it("de-dupes across a mixed list of real and repeated matches", () => {
        const items = buildLeakReplayPreview([
            match("secret", "sk_test_abc12345678"),
            match("email", "thabo@corp.com"),
            match("secret", "sk_test_abc12345678"), // duplicate
            match("email", "thabo@corp.com"), // duplicate
        ]);
        expect(items).toHaveLength(2);
    });
});
// ── Placeholder for absent matchedText ───────────────────────────────────────
describe("buildLeakReplayPreview — placeholder when matchedText is absent", () => {
    it("shows a bracketed placeholder when matchedText is undefined", () => {
        const items = buildLeakReplayPreview([match("secret")]);
        expect(items).toHaveLength(1);
        expect(items[0].maskedValue).toBe("[SECRET]");
    });
    it("uses uppercase category name in placeholder for multi-word categories", () => {
        const items = buildLeakReplayPreview([match("custom_keyword")]);
        expect(items[0].maskedValue).toBe("[CUSTOM KEYWORD]");
    });
    it("de-dupes by category when matchedText is absent", () => {
        const items = buildLeakReplayPreview([
            match("email"), // no matchedText
            match("email"), // same — should collapse
        ]);
        expect(items).toHaveLength(1);
    });
    it("keeps absent + present matchedText as separate entries for the same category", () => {
        // One has a real value, the other has none — they should both appear
        const items = buildLeakReplayPreview([
            match("email"),
            match("email", "alice@example.com"),
        ]);
        // The absent one de-dupes by category key; with a real value it's a different key
        // Behavior: absent → dedupeKey = "email"; present → "email:alice@example.com"
        expect(items).toHaveLength(2);
    });
});
// ── Exposure type & possible impact ──────────────────────────────────────────
describe("buildLeakReplayPreview — exposureType metadata", () => {
    it("returns correct exposureType for 'secret' category", () => {
        const items = buildLeakReplayPreview([match("secret", "ghp_abc123defGHI")]);
        expect(items[0].exposureType).toBe("Credential / API Key Exposure");
    });
    it("returns correct exposureType for 'email' category", () => {
        const items = buildLeakReplayPreview([
            match("email", "user@example.com"),
        ]);
        expect(items[0].exposureType).toBe("Personal Identity Exposure");
    });
    it("returns correct exposureType for 'credit_card' category", () => {
        const items = buildLeakReplayPreview([
            match("credit_card", "4111 1111 1111 1111"),
        ]);
        expect(items[0].exposureType).toBe("Payment Data Exposure");
    });
    it("returns correct exposureType for 'iban' category", () => {
        const items = buildLeakReplayPreview([match("iban", "DE89370400440532013000")]);
        expect(items[0].exposureType).toBe("Banking Data Exposure");
    });
    it("returns correct exposureType for 'phone' category", () => {
        const items = buildLeakReplayPreview([match("phone", "+27821234567")]);
        expect(items[0].exposureType).toBe("Direct Contact Exposure");
    });
});
describe("buildLeakReplayPreview — possibleImpact metadata", () => {
    it("returns possibleImpact for 'secret' containing API/system access risk", () => {
        const items = buildLeakReplayPreview([match("secret", "ghp_abc123defGHI")]);
        expect(items[0].possibleImpact).toContain("unauthorized");
    });
    it("returns possibleImpact for 'email' referencing GDPR", () => {
        const items = buildLeakReplayPreview([
            match("email", "user@example.com"),
        ]);
        expect(items[0].possibleImpact).toMatch(/GDPR|POPIA|identity/i);
    });
    it("returns possibleImpact for 'credit_card' referencing fraud", () => {
        const items = buildLeakReplayPreview([
            match("credit_card", "4111 1111 1111 1111"),
        ]);
        expect(items[0].possibleImpact).toMatch(/fraud|transaction/i);
    });
    it("returns possibleImpact for 'hr_data' referencing GDPR Art. 9", () => {
        const items = buildLeakReplayPreview([match("hr_data", "John Doe — Salary: R85000")]);
        expect(items[0].possibleImpact).toMatch(/GDPR|POPIA/i);
    });
    it("returns non-empty possibleImpact for every supported category", () => {
        const categories = [
            "secret",
            "credit_card",
            "iban",
            "swift_bic",
            "hr_data",
            "email",
            "phone",
            "address",
            "employee_id",
            "customer_id",
            "custom_keyword",
        ];
        for (const cat of categories) {
            const items = buildLeakReplayPreview([match(cat, "some-test-value-xyz")]);
            expect(items[0].possibleImpact.length, `possibleImpact empty for ${cat}`).toBeGreaterThan(0);
        }
    });
});
// ── Output shape ──────────────────────────────────────────────────────────────
describe("buildLeakReplayPreview — output shape", () => {
    it("returns an empty array when given no matches", () => {
        expect(buildLeakReplayPreview([])).toEqual([]);
    });
    it("returns items with the correct category set", () => {
        const items = buildLeakReplayPreview([
            match("secret", "sk_live_abc12345678"),
        ]);
        expect(items[0].category).toBe("secret");
    });
    it("preserves insertion order for distinct matches", () => {
        const items = buildLeakReplayPreview([
            match("email", "alice@example.com"),
            match("secret", "ghp_ABCDEF12345xyz"),
            match("credit_card", "4111 1111 1111 1111"),
        ]);
        expect(items[0].category).toBe("email");
        expect(items[1].category).toBe("secret");
        expect(items[2].category).toBe("credit_card");
    });
});
//# sourceMappingURL=preview.test.js.map