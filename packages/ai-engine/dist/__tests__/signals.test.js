import { describe, expect, it } from "vitest";
import { detectBrandImpersonation } from "../signals";
describe("detectBrandImpersonation", () => {
    it("finds a name that the sender does not own", () => {
        expect(detectBrandImpersonation("", "FNB Security", "fnb-secure-verify.xyz")).toBe("fnb");
    });
    it("lets a company write about itself", () => {
        expect(detectBrandImpersonation("", "FNB Security", "mail.fnb.co.za")).toBe(null);
    });
    it.each([
        "Thank you for your purchase",
        "Running groups for beginners",
        "Your first lesson",
        "Pineapple recipes",
    ])("does not see a brand inside another word: %s", (subject) => {
        expect(detectBrandImpersonation("", subject, "shop.co.za")).toBe(null);
    });
});
//# sourceMappingURL=signals.test.js.map