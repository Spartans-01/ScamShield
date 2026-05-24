import { describe, it, expect } from "vitest";
import { classifyActionRisk } from "../classifier";
// ── Helpers ───────────────────────────────────────────────────────────────────
function makeCtx(overrides = {}) {
    return {
        destinationUrl: "https://unknown-site.com/form",
        pageTitle: "",
        pageTextSnippet: "",
        formLabels: [],
        detectedCategories: [],
        matchCount: 0,
        userAction: "form_submit",
        behaviorSignals: {},
        ...overrides,
    };
}
// ── Label: safe ───────────────────────────────────────────────────────────────
describe("classifyActionRisk — safe scenarios", () => {
    it("returns safe label when sending normal text to ChatGPT", () => {
        const result = classifyActionRisk(makeCtx({
            destinationUrl: "https://chatgpt.com/c/abc",
            pageTitle: "ChatGPT",
            pageTextSnippet: "You are a helpful assistant.",
            userAction: "prompt_send",
        }));
        expect(result.label).toBe("safe");
        expect(result.score).toBeLessThanOrEqual(40);
    });
    it("returns safe label for Claude with no sensitive data", () => {
        const result = classifyActionRisk(makeCtx({
            destinationUrl: "https://claude.ai/chat",
            pageTitle: "Claude",
            userAction: "prompt_send",
        }));
        expect(result.label).toBe("safe");
    });
    it("has confidence 1.0 when no risk signals fire", () => {
        const result = classifyActionRisk(makeCtx({
            destinationUrl: "https://chatgpt.com/c/abc",
            pageTitle: "ChatGPT",
            userAction: "prompt_send",
        }));
        expect(result.confidence).toBe(1.0);
    });
});
// ── Label: data_leakage ───────────────────────────────────────────────────────
describe("classifyActionRisk — data_leakage scenarios", () => {
    it("flags data_leakage for API key sent to unknown domain", () => {
        const result = classifyActionRisk(makeCtx({
            destinationUrl: "https://random-tool.io/submit",
            detectedCategories: ["secret"],
            matchCount: 2,
            userAction: "form_submit",
            behaviorSignals: { pastedSensitiveData: true },
        }));
        expect(result.label).toBe("data_leakage");
        expect(result.score).toBeGreaterThanOrEqual(40);
    });
    it("flags data_leakage for multiple high-criticality categories", () => {
        const result = classifyActionRisk(makeCtx({
            destinationUrl: "https://unknown.xyz/upload",
            detectedCategories: ["secret", "credit_card", "iban", "email"],
            matchCount: 8,
            userAction: "form_submit",
        }));
        expect(result.label).toBe("data_leakage");
        expect(result.score).toBeGreaterThanOrEqual(55);
    });
    it("includes explanation mentioning high-criticality data", () => {
        const result = classifyActionRisk(makeCtx({
            destinationUrl: "https://unknown.xyz",
            detectedCategories: ["credit_card"],
            matchCount: 1,
        }));
        expect(result.explanation.some((e) => /criticality|credit card|iban|api key/i.test(e))).toBe(true);
    });
});
// ── Label: credential_theft ───────────────────────────────────────────────────
describe("classifyActionRisk — credential_theft scenarios", () => {
    it("flags credential_theft for fake PayPal page", () => {
        const result = classifyActionRisk(makeCtx({
            destinationUrl: "http://paypa1-secure.com/login",
            pageTitle: "PayPal – Verify your account",
            pageTextSnippet: "Your PayPal account has been suspended. Please verify your identity immediately.",
            formLabels: ["email", "password"],
            detectedCategories: ["email"],
            matchCount: 1,
            userAction: "form_submit",
        }));
        expect(result.label).toBe("credential_theft");
        expect(result.score).toBeGreaterThanOrEqual(60);
    });
    it("flags credential_theft when brand impersonation + sensitive form labels", () => {
        const result = classifyActionRisk(makeCtx({
            destinationUrl: "https://microsoft-support.net/login",
            pageTitle: "Microsoft Account",
            pageTextSnippet: "Sign in to your Microsoft account to continue.",
            formLabels: ["username", "password", "token"],
            userAction: "form_submit",
        }));
        expect(result.label).toBe("credential_theft");
    });
    it("includes brand impersonation in explanation", () => {
        const result = classifyActionRisk(makeCtx({
            destinationUrl: "https://fakesite.com/login",
            pageTitle: "FNB Online Banking",
            pageTextSnippet: "Welcome to FNB online banking. Enter your details.",
            formLabels: ["account number", "pin"],
            userAction: "form_submit",
        }));
        const hasImpersonation = result.explanation.some((e) => /fnb|brand|official/i.test(e));
        expect(hasImpersonation).toBe(true);
    });
});
// ── Label: scam_form ──────────────────────────────────────────────────────────
describe("classifyActionRisk — scam_form scenarios", () => {
    it("flags scam_form for fake SARS refund page", () => {
        const result = classifyActionRisk(makeCtx({
            destinationUrl: "https://sars-refund-claim.xyz/apply",
            pageTitle: "SARS eFiling – Tax Refund Claim",
            pageTextSnippet: "Your SARS tax refund of R4,200 is ready. Verify your identity now to claim it. Urgent.",
            formLabels: ["id number", "tax number", "bank account"],
            detectedCategories: ["hr_data"],
            matchCount: 2,
            userAction: "form_submit",
            behaviorSignals: { pastedSensitiveData: true },
        }));
        expect(["scam_form", "credential_theft"]).toContain(result.label);
        expect(result.score).toBeGreaterThanOrEqual(50);
    });
    it("flags scam_form for HTTP-only page with urgency + fast submit", () => {
        const result = classifyActionRisk(makeCtx({
            destinationUrl: "http://win-prize-now.com/claim",
            pageTitle: "You Won! Claim Your Reward Now!",
            pageTextSnippet: "You have won R10,000! Act now — limited time offer. Verify immediately.",
            formLabels: ["name", "bank account"],
            userAction: "form_submit",
            behaviorSignals: { fastSubmit: true },
        }));
        expect(result.label).toBe("scam_form");
        expect(result.score).toBeGreaterThanOrEqual(60);
    });
    it("includes urgency language in explanation", () => {
        const result = classifyActionRisk(makeCtx({
            destinationUrl: "http://account-verify.io/login",
            pageTitle: "Account Suspended",
            pageTextSnippet: "Your account has been suspended. Action required. Verify now.",
            userAction: "form_submit",
        }));
        expect(result.explanation.some((e) => /urgency|suspended|verify/i.test(e))).toBe(true);
    });
});
// ── Label: suspicious_link ────────────────────────────────────────────────────
describe("classifyActionRisk — suspicious_link scenarios", () => {
    it("flags suspicious_link for link click with typo-squatted domain", () => {
        const result = classifyActionRisk(makeCtx({
            destinationUrl: "http://paypa1.com/login",
            userAction: "link_click",
        }));
        expect(result.label).toBe("suspicious_link");
        expect(result.score).toBeGreaterThanOrEqual(60);
    });
    it("flags suspicious_link for @ in URL", () => {
        const result = classifyActionRisk(makeCtx({
            destinationUrl: "http://paypal.com@evil.com/",
            userAction: "link_click",
        }));
        expect(result.label).toBe("suspicious_link");
        expect(result.score).toBeGreaterThanOrEqual(40);
    });
    it("flags suspicious_link for IP address destination", () => {
        const result = classifyActionRisk(makeCtx({
            destinationUrl: "http://192.168.1.100/login",
            userAction: "link_click",
        }));
        expect(result.label).toBe("suspicious_link");
    });
    it("includes explanation about the suspicious link", () => {
        const result = classifyActionRisk(makeCtx({
            destinationUrl: "http://paypa1.com/verify",
            userAction: "link_click",
        }));
        expect(result.explanation.length).toBeGreaterThan(0);
        expect(result.explanation.some((e) => /typo|squatt|resemble/i.test(e))).toBe(true);
    });
});
// ── Output shape ──────────────────────────────────────────────────────────────
describe("classifyActionRisk — output shape", () => {
    it("always returns score in 0–100 range", () => {
        const contexts = [
            makeCtx({ destinationUrl: "https://chatgpt.com/c/abc", userAction: "prompt_send" }),
            makeCtx({ destinationUrl: "http://evil.com/login", detectedCategories: ["secret", "credit_card"], matchCount: 10 }),
            makeCtx({ destinationUrl: "http://paypa1.com/login", userAction: "link_click" }),
        ];
        for (const ctx of contexts) {
            const r = classifyActionRisk(ctx);
            expect(r.score).toBeGreaterThanOrEqual(0);
            expect(r.score).toBeLessThanOrEqual(100);
        }
    });
    it("always returns confidence in 0–1 range", () => {
        const result = classifyActionRisk(makeCtx({ destinationUrl: "https://evil-site.xyz", detectedCategories: ["secret"] }));
        expect(result.confidence).toBeGreaterThanOrEqual(0);
        expect(result.confidence).toBeLessThanOrEqual(1);
    });
    it("always returns at least one explanation string", () => {
        const result = classifyActionRisk(makeCtx());
        expect(result.explanation.length).toBeGreaterThanOrEqual(1);
    });
    it("returns a valid label from the allowed set", () => {
        const validLabels = new Set([
            "safe",
            "data_leakage",
            "credential_theft",
            "scam_form",
            "suspicious_link",
        ]);
        const result = classifyActionRisk(makeCtx());
        expect(validLabels.has(result.label)).toBe(true);
    });
});
//# sourceMappingURL=classifier.test.js.map