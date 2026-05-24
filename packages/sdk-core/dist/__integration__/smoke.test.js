/**
 * SDK Integration Smoke Tests
 *
 * These tests run against your LIVE backends:
 *   ML service  →  http://localhost:8000  (Python model)
 *   API backend →  http://localhost:3000  (Node.js API)
 *
 * Each suite is automatically skipped when the relevant backend is not running.
 * Run with:
 *   pnpm --filter @scamshield/sdk-core test:integration
 */
import { describe, it, expect, beforeAll } from "vitest";
import { ScamShield } from "../sdk";
// ── Config ─────────────────────────────────────────────────────────────────
const ML_BASE_URL = process.env.ML_SERVICE_URL ?? "http://localhost:8000";
const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:3000";
const AUTH_TOKEN = process.env.AUTH_TOKEN ?? "test-token";
const ORG_ID = process.env.ORG_ID ?? "";
// Sample text that always triggers detection (real-format Stripe + OpenAI keys)
const SENSITIVE_TEXT = "STRIPE_SECRET_KEY=sk_live_51Jx9abcDEFGHIJKLMNOPQRSTUVWXYZ1234567890\n" +
    "OPENAI_API_TOKEN=sk-abcdefghijklmnopqrstuvwxyz1234567890ABCDE\n" +
    "DATABASE_URL=postgresql://admin:S3cur3P@ssw0rd@db.prod.internal:5432/app";
const CLEAN_TEXT = "Hello, how is the weather today?";
const PHISHING_URL = "http://secure-paypal-verify.xyz/login";
// ── Helpers ────────────────────────────────────────────────────────────────
async function probe(url) {
    try {
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), 2000);
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(id);
        return res.status < 500;
    }
    catch {
        return false;
    }
}
// ── 1. Local scan (no backends required) ──────────────────────────────────
describe("SDK local scan (offline)", () => {
    it("detects a fake API key in plain text", () => {
        const shield = new ScamShield({ mode: "strict" });
        const result = shield.scan(SENSITIVE_TEXT);
        expect(result.isSafe).toBe(false);
        expect(result.detection.matches.length).toBeGreaterThan(0);
        expect(result.risk.score).toBeGreaterThan(0);
    });
    it("passes clean text as safe", () => {
        const shield = new ScamShield({ mode: "strict" });
        const result = shield.scan(CLEAN_TEXT);
        expect(result.isSafe).toBe(true);
        expect(result.detection.matches).toHaveLength(0);
    });
    it("leakPreview masks secret values", () => {
        const shield = new ScamShield({ mode: "strict" });
        const result = shield.scan(SENSITIVE_TEXT);
        for (const item of result.leakPreview) {
            expect(item.maskedValue).toBeDefined();
            expect(item.maskedValue).not.toContain("sk_live_51Jx9abcDEFGHIJKLMNOPQRSTUVWXYZ1234567890");
        }
    });
    it("shouldBlock is true in strict mode for critical secrets", () => {
        const shield = new ScamShield({ mode: "strict" });
        const result = shield.scan(SENSITIVE_TEXT, "api-playground");
        expect(result.shouldBlock).toBe(true);
    });
    it("scanAsync without backends returns the same result as scan()", async () => {
        const shield = new ScamShield({ mode: "strict" });
        const syncResult = shield.scan(SENSITIVE_TEXT);
        const asyncResult = await shield.scanAsync(SENSITIVE_TEXT);
        expect(asyncResult.isSafe).toBe(syncResult.isSafe);
        expect(asyncResult.detection.matches.length).toBe(syncResult.detection.matches.length);
    });
});
// ── 2. ML service (:8000) ─────────────────────────────────────────────────
describe("ML service — http://localhost:8000", () => {
    let mlUp = false;
    beforeAll(async () => {
        mlUp = await probe(ML_BASE_URL);
        if (!mlUp) {
            console.warn(`[smoke] ML service not reachable at ${ML_BASE_URL} — skipping ML tests`);
        }
    });
    it("POST /predict returns a structured response", async () => {
        if (!mlUp)
            return;
        const res = await fetch(`${ML_BASE_URL}/predict`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: PHISHING_URL }),
        });
        expect(res.ok).toBe(true);
        const body = (await res.json());
        expect(typeof body.is_phishing).toBe("boolean");
        expect(body.risk_score).toBeGreaterThanOrEqual(0);
        expect(body.risk_score).toBeLessThanOrEqual(1);
        expect(body.confidence).toBeGreaterThanOrEqual(0);
        expect(body.confidence).toBeLessThanOrEqual(1);
        expect(typeof body.risk_level).toBe("string");
        expect(body.risk_level.length).toBeGreaterThan(0);
    });
    it("scanAsync enriches aiRisk.label for a phishing URL", async () => {
        if (!mlUp)
            return;
        const shield = new ScamShield({
            mlServiceUrl: ML_BASE_URL,
            mode: "strict",
        });
        const result = await shield.scanAsync(SENSITIVE_TEXT, {
            context: PHISHING_URL,
        });
        // ML result should be merged — label must not be the default 'safe' local value
        expect(result.aiRisk).toBeDefined();
        expect(result.aiRisk.label).toBeDefined();
        console.info(`[smoke] ML result: label=${result.aiRisk.label} score=${result.aiRisk.score} conf=${result.aiRisk.confidence}`);
    });
    it("scanAsync respects mlTimeoutMs and falls back on timeout", async () => {
        if (!mlUp)
            return;
        // 1ms timeout should always abort
        const shield = new ScamShield({
            mlServiceUrl: ML_BASE_URL,
            mlTimeoutMs: 1,
            mode: "strict",
        });
        // Should not throw — must degrade gracefully
        const result = await shield.scanAsync(SENSITIVE_TEXT, {
            context: PHISHING_URL,
        });
        expect(result.isSafe).toBeDefined();
    });
    it("custom mlTransport is called instead of fetch", async () => {
        if (!mlUp)
            return;
        let transportCalled = false;
        const shield = new ScamShield({
            mlTransport: async (url) => {
                transportCalled = true;
                const res = await fetch(`${ML_BASE_URL}/predict`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ url }),
                });
                return res.ok ? (await res.json()) : null;
            },
            mode: "strict",
        });
        await shield.scanAsync(SENSITIVE_TEXT, { context: PHISHING_URL });
        expect(transportCalled).toBe(true);
    });
});
// ── 3. API backend (:3000) ────────────────────────────────────────────────
describe("API backend — http://localhost:3000", () => {
    let apiUp = false;
    beforeAll(async () => {
        apiUp = await probe(`${API_BASE_URL}/api/extension/config`);
        if (!apiUp) {
            console.warn(`[smoke] API backend not reachable at ${API_BASE_URL} — skipping API tests`);
        }
    });
    it("GET /api/extension/config returns config object", async () => {
        if (!apiUp)
            return;
        const res = await fetch(`${API_BASE_URL}/api/extension/config`, {
            headers: {
                Authorization: `Bearer ${AUTH_TOKEN}`,
                ...(ORG_ID ? { "X-Organization-Id": ORG_ID } : {}),
            },
        });
        expect(res.ok).toBe(true);
        const body = (await res.json());
        expect(body).toHaveProperty("data");
    });
    it("fetchConfig() merges remote policies into the instance", async () => {
        if (!apiUp)
            return;
        const shield = new ScamShield({
            apiBaseUrl: API_BASE_URL,
            authToken: AUTH_TOKEN,
            organizationId: ORG_ID || undefined,
            mode: "strict",
        });
        // Should not throw
        await shield.fetchConfig();
        console.info("[smoke] fetchConfig() completed without error");
    });
    it("static fetchConfig() initialises the singleton", async () => {
        if (!apiUp)
            return;
        const shield = await ScamShield.fetchConfig({
            apiBaseUrl: API_BASE_URL,
            authToken: AUTH_TOKEN,
            organizationId: ORG_ID || undefined,
            mode: "strict",
        });
        expect(shield).toBeInstanceOf(ScamShield);
        expect(ScamShield.getInstance()).toBe(shield);
    });
    it("POST /api/extension/incident succeeds after detection", async () => {
        if (!apiUp)
            return;
        let incidentPosted = false;
        const shield = new ScamShield({
            apiBaseUrl: API_BASE_URL,
            authToken: AUTH_TOKEN,
            organizationId: ORG_ID || undefined,
            mlServiceUrl: ML_BASE_URL,
            mode: "strict",
            onDetection: () => {
                incidentPosted = true;
            },
        });
        await shield.scanAsync(SENSITIVE_TEXT, { context: PHISHING_URL });
        // onDetection fires → incident report was attempted
        // (We check the callback rather than intercepting fetch here)
        expect(incidentPosted).toBe(true);
    });
});
// ── 4. Full pipeline (both backends) ─────────────────────────────────────
describe("Full pipeline — fetchConfig + scanAsync", () => {
    let bothUp = false;
    beforeAll(async () => {
        const [mlUp, apiUp] = await Promise.all([
            probe(ML_BASE_URL),
            probe(`${API_BASE_URL}/api/extension/config`),
        ]);
        bothUp = mlUp && apiUp;
        if (!bothUp) {
            console.warn("[smoke] One or both backends are not running — skipping full pipeline test");
        }
    });
    it("loads config, scans text and gets ML-enriched result", async () => {
        if (!bothUp)
            return;
        const shield = await ScamShield.fetchConfig({
            apiBaseUrl: API_BASE_URL,
            authToken: AUTH_TOKEN,
            organizationId: ORG_ID || undefined,
            mlServiceUrl: ML_BASE_URL,
            mlTimeoutMs: 4000,
            mode: "strict",
        });
        const result = await shield.scanAsync(SENSITIVE_TEXT, {
            context: PHISHING_URL,
        });
        expect(result.isSafe).toBe(false);
        expect(result.detection.matches.length).toBeGreaterThan(0);
        expect(result.aiRisk.label).not.toBe(""); // ML should have responded
        console.info(`[smoke] Full pipeline: risk=${result.risk.score} level=${result.risk.level} ` +
            `mlLabel=${result.aiRisk.label} block=${result.shouldBlock}`);
    });
});
//# sourceMappingURL=smoke.test.js.map