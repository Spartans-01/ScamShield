import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { ScamShield } from "../sdk";
import { configureAiBackend, getAiBackendConfig } from "../ai-backend-client";
// ── Test data ─────────────────────────────────────────────────────────────────
const CLEAN_TEXT = "Hello, I would like to request a product demo.";
const SECRET_TEXT = "STRIPE_SECRET_KEY=sk_live_51Jx9abcDEFGHIJKLMNOPQRSTUVWXYZ1234567890\n" +
    "OPENAI_API_TOKEN=sk-abcdefghijklmnopqrstuvwxyz1234567890ABCDE\n" +
    "DATABASE_URL=postgresql://admin:S3cur3P@ssw0rd@db.prod.internal:5432/app";
// ── Backend AI Integration Tests ──────────────────────────────────────────────
describe("AI Backend Integration — configureAiBackend()", () => {
    afterEach(() => {
        // Reset backend config between tests
        configureAiBackend({
            baseUrl: "",
            enabled: false,
        });
    });
    it("stores backend configuration", () => {
        const config = {
            baseUrl: "http://localhost:8000",
            timeout: 5000,
            enabled: true,
        };
        configureAiBackend(config);
        expect(getAiBackendConfig()).toEqual(config);
    });
    it("getAiBackendConfig returns null when not configured", () => {
        configureAiBackend({ baseUrl: "", enabled: false });
        expect(getAiBackendConfig()?.enabled).toBe(false);
    });
});
// ── Backend AI Integration Tests ──────────────────────────────────────────────
describe("ScamShield.scanAsync() with Backend", () => {
    let shield;
    beforeEach(() => {
        shield = new ScamShield({ policies: [] });
    });
    afterEach(() => {
        vi.restoreAllMocks();
        configureAiBackend({ baseUrl: "", enabled: false });
    });
    it("scanAsync returns a valid ScanResult structure", async () => {
        configureAiBackend({
            baseUrl: "http://localhost:8000",
            enabled: false, // Disabled so it uses fallback
        });
        const result = await shield.scanAsync(SECRET_TEXT, {
            context: "api-playground",
            pageTitle: "API Test",
        });
        expect(result).toBeDefined();
        expect(result.aiRisk).toBeDefined();
        expect(result.detection).toBeDefined();
        expect(result.isSafe).toBe(false);
    });
    it("scanAsync falls back to local classifier when backend disabled", async () => {
        configureAiBackend({
            baseUrl: "http://localhost:8000",
            enabled: false,
        });
        const result = await shield.scanAsync(SECRET_TEXT);
        expect(result.aiRisk.label).toBe("credential_theft");
    });
    it("scanAsync returns same structure as scan()", async () => {
        const syncResult = shield.scan(SECRET_TEXT);
        const asyncResult = await shield.scanAsync(SECRET_TEXT);
        expect(syncResult.detection).toBeDefined();
        expect(asyncResult.detection).toBeDefined();
        expect(syncResult.risk).toBeDefined();
        expect(asyncResult.risk).toBeDefined();
        expect(typeof syncResult.aiRisk.score).toBe("number");
        expect(typeof asyncResult.aiRisk.score).toBe("number");
    });
    it("falls back on backend error gracefully", async () => {
        const mockFetch = vi.fn().mockRejectedValueOnce(new Error("Network error"));
        global.fetch = mockFetch;
        configureAiBackend({
            baseUrl: "http://localhost:8000",
            enabled: true,
        });
        const result = await shield.scanAsync(SECRET_TEXT);
        // Should still return a valid result from fallback
        expect(result.aiRisk).toBeDefined();
        expect(result.aiRisk.label).toBe("credential_theft");
    });
    it("respects backend disabled configuration", async () => {
        const mockFetch = vi.fn();
        global.fetch = mockFetch;
        configureAiBackend({
            baseUrl: "http://localhost:8000",
            enabled: false,
        });
        await shield.scanAsync(SECRET_TEXT);
        // Should NOT call fetch when disabled
        expect(mockFetch).not.toHaveBeenCalled();
    });
    it("clean text through scanAsync returns safe", async () => {
        const result = await shield.scanAsync(CLEAN_TEXT);
        expect(result.isSafe).toBe(true);
        expect(result.aiRisk.label).toBe("safe");
    });
});
// ── Static API with Backend ───────────────────────────────────────────────────
describe("ScamShield.init() with aiBackend configuration", () => {
    afterEach(() => {
        ScamShield._instance = null;
        configureAiBackend({ baseUrl: "", enabled: false });
        vi.restoreAllMocks();
    });
    it("init() configures backend when aiBackend option is provided", () => {
        ScamShield.init({
            aiBackend: {
                baseUrl: "http://localhost:8000",
                enabled: true,
                timeout: 5000,
            },
        });
        const config = getAiBackendConfig();
        expect(config).toBeDefined();
        expect(config?.baseUrl).toBe("http://localhost:8000");
        expect(config?.enabled).toBe(true);
    });
    it("static method returns valid instance", async () => {
        ScamShield.init();
        const shield = ScamShield.getInstance();
        const result = await shield.scanAsync(CLEAN_TEXT);
        expect(result).toBeDefined();
        expect(result.aiRisk).toBeDefined();
    });
});
// ── Sync vs Async Behavior ────────────────────────────────────────────────────
describe("ScamShield.scan() vs scanAsync()", () => {
    let shield;
    beforeEach(() => {
        shield = new ScamShield();
    });
    afterEach(() => {
        configureAiBackend({ baseUrl: "", enabled: false });
    });
    it("scan() is synchronous", () => {
        const result = shield.scan(SECRET_TEXT);
        expect(result.aiRisk).toBeDefined();
        expect(typeof result.aiRisk.label).toBe("string");
    });
    it("scanAsync() is asynchronous", async () => {
        const resultPromise = shield.scanAsync(SECRET_TEXT);
        expect(resultPromise instanceof Promise).toBe(true);
        const result = await resultPromise;
        expect(result.aiRisk).toBeDefined();
    });
    it("both return same structure for detection output", async () => {
        const syncResult = shield.scan(SECRET_TEXT);
        const asyncResult = await shield.scanAsync(SECRET_TEXT);
        expect(syncResult.detection).toBeDefined();
        expect(asyncResult.detection).toBeDefined();
        expect(syncResult.detection.categories.length).toBe(asyncResult.detection.categories.length);
    });
});
//# sourceMappingURL=backend-integration.test.js.map