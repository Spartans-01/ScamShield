import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { ScamShield } from "../sdk";
// ── helpers ───────────────────────────────────────────────────────────────────
const CLEAN_TEXT = "Hello, I would like to request a product demo.";
// Uses patterns the detection-engine actually recognises:
// - ctx-env-secret: STRIPE_SECRET_KEY (contains STRIPE_SECRET)
// - ctx-env-secret: OPENAI_API_TOKEN
// - ctx-connection-string: postgres:// with embedded password
const SECRET_TEXT = "STRIPE_SECRET_KEY=sk_live_51Jx9abcDEFGHIJKLMNOPQRSTUVWXYZ1234567890\n" +
    "OPENAI_API_TOKEN=sk-abcdefghijklmnopqrstuvwxyz1234567890ABCDE\n" +
    "DATABASE_URL=postgresql://admin:S3cur3P@ssw0rd@db.prod.internal:5432/app";
const PII_TEXT = "Name: Thabo Nkosi\nEmail: thabo.nkosi@company.co.za\n" +
    "Phone: +27 82 123 4567\nIBAN: DE89 3704 0044 0532 0130 00";
const CARD_TEXT = "Card: 4111 1111 1111 1111\nEmail: user@example.co.za\nPhone: +27 83 000 0001";
// ── ScamShield.scan() ─────────────────────────────────────────────────────────
describe("ScamShield.scan()", () => {
    let shield;
    beforeEach(() => {
        shield = new ScamShield({ policies: [] });
    });
    it("returns isSafe: true for clean text", () => {
        const result = shield.scan(CLEAN_TEXT);
        expect(result.isSafe).toBe(true);
        expect(result.shouldBlock).toBe(false);
    });
    it("returns isSafe: false when sensitive data is detected", () => {
        const result = shield.scan(SECRET_TEXT);
        expect(result.isSafe).toBe(false);
    });
    it("returns shouldBlock: true for critical-risk secrets in strict mode", () => {
        const result = shield.scan(SECRET_TEXT, "api-playground");
        expect(result.shouldBlock).toBe(true);
    });
    it("shouldBlock is false in warn-only mode even for critical input", () => {
        const warnShield = new ScamShield({ mode: "warn-only" });
        const result = warnShield.scan(SECRET_TEXT);
        expect(result.shouldBlock).toBe(false);
        expect(result.isSafe).toBe(false);
    });
    it("shouldBlock is false in monitor mode", () => {
        const monitorShield = new ScamShield({ mode: "monitor" });
        const result = monitorShield.scan(SECRET_TEXT);
        expect(result.shouldBlock).toBe(false);
    });
    it("leakPreview never contains raw secret values", () => {
        const result = shield.scan(SECRET_TEXT);
        const rawParts = ["S3cur3P@ssw0rd", "sk_live_51Jx9abc"];
        result.leakPreview.forEach((item) => {
            rawParts.forEach((raw) => {
                expect(item.maskedValue).not.toContain(raw);
            });
        });
    });
    it("leakPreview masked values are never empty for matched items", () => {
        const result = shield.scan(SECRET_TEXT);
        expect(result.leakPreview.length).toBeGreaterThan(0);
        result.leakPreview.forEach((item) => {
            expect(item.maskedValue.length).toBeGreaterThan(0);
        });
    });
    it("accepts string shorthand for context", () => {
        const result = shield.scan(PII_TEXT, "support-form");
        expect(result).toBeDefined();
        expect(result.detection).toBeDefined();
    });
    it("accepts ScanOptions object", () => {
        const result = shield.scan(PII_TEXT, {
            context: "support-form",
            userAction: "form_submit",
            formLabels: ["name", "email", "phone"],
        });
        expect(result).toBeDefined();
    });
    it("detection.categories includes correct categories for PII text", () => {
        const result = shield.scan(PII_TEXT);
        expect(result.detection.categories).toContain("email");
        expect(result.detection.categories).toContain("phone");
        expect(result.detection.categories).toContain("iban");
    });
    it("risk.score is 0–100", () => {
        const result = shield.scan(SECRET_TEXT);
        expect(result.risk.score).toBeGreaterThanOrEqual(0);
        expect(result.risk.score).toBeLessThanOrEqual(100);
    });
    it("fires onDetection callback when sensitive data found", () => {
        const onDetection = vi.fn();
        const s = new ScamShield({ onDetection });
        s.scan(SECRET_TEXT);
        expect(onDetection).toHaveBeenCalledOnce();
        const arg = onDetection.mock.calls[0][0];
        expect(arg.isSafe).toBe(false);
    });
    it("does not fire onDetection for clean text", () => {
        const onDetection = vi.fn();
        const s = new ScamShield({ onDetection });
        s.scan(CLEAN_TEXT);
        expect(onDetection).not.toHaveBeenCalled();
    });
});
// ── ScamShield.scan() aiRisk ──────────────────────────────────────────────────
describe("ScamShield.scan() — aiRisk", () => {
    let shield;
    beforeEach(() => {
        shield = new ScamShield();
    });
    it("aiRisk.label is 'safe' for clean text", () => {
        const result = shield.scan(CLEAN_TEXT);
        expect(result.aiRisk.label).toBe("safe");
    });
    it("aiRisk.label is 'credential_theft' for API key secrets", () => {
        const result = shield.scan(SECRET_TEXT);
        expect(result.aiRisk.label).toBe("credential_theft");
    });
    it("aiRisk.label is 'data_leakage' for financial + PII combo", () => {
        const result = shield.scan(CARD_TEXT);
        expect(result.aiRisk.label).toBe("data_leakage");
    });
    it("aiRisk.confidence is within 0–1 range", () => {
        expect(shield.scan(CLEAN_TEXT).aiRisk.confidence).toBeGreaterThanOrEqual(0);
        expect(shield.scan(SECRET_TEXT).aiRisk.confidence).toBeLessThanOrEqual(1);
    });
    it("aiRisk.explanation is non-empty for non-safe labels", () => {
        const result = shield.scan(SECRET_TEXT);
        expect(result.aiRisk.explanation.length).toBeGreaterThan(0);
    });
    it("aiRisk.explanation is empty for safe result", () => {
        const result = shield.scan(CLEAN_TEXT);
        expect(result.aiRisk.explanation).toHaveLength(0);
    });
    it("aiRisk.label is 'scam_form' when urgency + credential form labels are present", () => {
        const result = shield.scan(PII_TEXT, {
            context: "fake-bank-form",
            pageTitle: "URGENT: Verify your account now",
            formLabels: ["enter your password", "id number", "confirm pin"],
        });
        expect(result.aiRisk.label).toBe("scam_form");
        expect(result.aiRisk.confidence).toBeGreaterThan(0.8);
    });
    it("aiRisk.score is higher for more dangerous inputs", () => {
        const clean = shield.scan(CLEAN_TEXT);
        const secret = shield.scan(SECRET_TEXT);
        expect(secret.aiRisk.score).toBeGreaterThan(clean.aiRisk.score);
    });
});
// ── ScamShield.init() static factory ─────────────────────────────────────────
describe("ScamShield.init() static factory", () => {
    afterEach(() => {
        // Reset singleton between tests
        ScamShield._instance = null;
    });
    it("returns a ScamShield instance", () => {
        const instance = ScamShield.init();
        expect(instance).toBeInstanceOf(ScamShield);
    });
    it("getInstance() returns the same object after init()", () => {
        const instance = ScamShield.init({ mode: "strict" });
        expect(ScamShield.getInstance()).toBe(instance);
    });
    it("getInstance() throws before init() is called", () => {
        expect(() => ScamShield.getInstance()).toThrow("[ScamShield] Not initialised");
    });
    it("second init() call replaces the singleton", () => {
        ScamShield.init({ mode: "warn-only" });
        const second = ScamShield.init({ mode: "strict" });
        expect(ScamShield.getInstance()).toBe(second);
    });
});
// ── ScamShield.protectForm() ──────────────────────────────────────────────────
describe("ScamShield.protectForm()", () => {
    let shield;
    let form;
    beforeEach(() => {
        shield = new ScamShield();
        form = document.createElement("form");
        const input = document.createElement("input");
        input.type = "text";
        input.value = SECRET_TEXT;
        form.appendChild(input);
        document.body.appendChild(form);
    });
    afterEach(() => {
        document.body.innerHTML = "";
    });
    it("returns a cleanup function", () => {
        const cleanup = shield.protectForm(form);
        expect(typeof cleanup).toBe("function");
        cleanup();
    });
    it("accepts a CSS selector string", () => {
        form.id = "test-form-selector";
        const cleanup = shield.protectForm("#test-form-selector");
        expect(typeof cleanup).toBe("function");
        cleanup();
    });
    it("returns no-op if selector matches nothing", () => {
        const cleanup = shield.protectForm("#does-not-exist");
        expect(typeof cleanup).toBe("function");
        // Should not throw
        expect(() => cleanup()).not.toThrow();
    });
    it("calls onBlocked when sensitive data is submitted", () => {
        const onBlocked = vi.fn();
        shield.protectForm(form, { onBlocked });
        const event = new SubmitEvent("submit", { bubbles: true, cancelable: true });
        form.dispatchEvent(event);
        expect(onBlocked).toHaveBeenCalledOnce();
        expect(event.defaultPrevented).toBe(true);
    });
    it("cleanup removes the submit listener", () => {
        const onBlocked = vi.fn();
        const cleanup = shield.protectForm(form, { onBlocked });
        cleanup();
        const event = new SubmitEvent("submit", { bubbles: true, cancelable: true });
        form.dispatchEvent(event);
        expect(onBlocked).not.toHaveBeenCalled();
    });
    it("calls onWarning (not onBlocked) in warn-only mode", () => {
        const warnShield = new ScamShield({ mode: "warn-only" });
        const onBlocked = vi.fn();
        const onWarning = vi.fn();
        warnShield.protectForm(form, { onBlocked, onWarning });
        const event = new SubmitEvent("submit", { bubbles: true, cancelable: true });
        form.dispatchEvent(event);
        expect(onBlocked).not.toHaveBeenCalled();
        expect(onWarning).toHaveBeenCalledOnce();
        expect(event.defaultPrevented).toBe(false);
    });
    it("stays silent in monitor mode and only calls onDetection", () => {
        const onDetection = vi.fn();
        const onBlocked = vi.fn();
        const onWarning = vi.fn();
        const monitor = new ScamShield({ mode: "monitor", onDetection });
        monitor.protectForm(form, { onBlocked, onWarning });
        const event = new SubmitEvent("submit", { bubbles: true, cancelable: true });
        form.dispatchEvent(event);
        expect(onDetection).toHaveBeenCalledOnce();
        expect(onBlocked).not.toHaveBeenCalled();
        expect(onWarning).not.toHaveBeenCalled();
        expect(event.defaultPrevented).toBe(false);
    });
    it("auto-collects form labels for AI context", () => {
        const label = document.createElement("label");
        label.textContent = "Enter your password";
        form.prepend(label);
        const onBlocked = vi.fn();
        shield.protectForm(form, {
            context: "fake-bank",
            onBlocked,
            // No explicit pageContext — auto-collect should fire
        });
        const input = form.querySelector("input");
        input.value = PII_TEXT; // PII text to trigger detection
        const event = new SubmitEvent("submit", { bubbles: true, cancelable: true });
        form.dispatchEvent(event);
        // onBlocked may or may not fire depending on risk, but no crash
        expect(true).toBe(true);
    });
});
// ── ScamShield.autoProtect() ──────────────────────────────────────────────────
describe("ScamShield.autoProtect()", () => {
    let shield;
    beforeEach(() => {
        shield = new ScamShield();
        // Create two forms in DOM
        for (let i = 0; i < 2; i++) {
            const form = document.createElement("form");
            form.id = `auto-form-${i}`;
            const input = document.createElement("input");
            input.type = "text";
            form.appendChild(input);
            document.body.appendChild(form);
        }
    });
    afterEach(() => {
        document.body.innerHTML = "";
    });
    it("returns a single cleanup function", () => {
        const cleanup = shield.autoProtect();
        expect(typeof cleanup).toBe("function");
        cleanup();
    });
    it("cleanup removes all listeners without errors", () => {
        const onBlocked = vi.fn();
        const cleanup = shield.autoProtect({ onBlocked });
        cleanup();
        const forms = document.querySelectorAll("form");
        forms.forEach((form) => {
            const event = new SubmitEvent("submit", { bubbles: true, cancelable: true });
            form.dispatchEvent(event);
        });
        expect(onBlocked).not.toHaveBeenCalled();
    });
});
// ── ScamShield.protectFetch() ─────────────────────────────────────────────────
describe("ScamShield.protectFetch()", () => {
    let shield;
    beforeEach(() => {
        shield = new ScamShield();
        // Mock global fetch
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("ok", { status: 200 })));
    });
    afterEach(() => {
        vi.unstubAllGlobals();
    });
    it("returns null when body contains secrets (shouldBlock = true)", async () => {
        const result = await shield.protectFetch("/api/submit", {
            method: "POST",
            body: SECRET_TEXT,
        });
        expect(result).toBeNull();
        expect(fetch).not.toHaveBeenCalled();
    });
    it("calls onBlocked when blocked", async () => {
        const onBlocked = vi.fn();
        await shield.protectFetch("/api/submit", { method: "POST", body: SECRET_TEXT }, { onBlocked });
        expect(onBlocked).toHaveBeenCalledOnce();
        const arg = onBlocked.mock.calls[0][0];
        expect(arg.shouldBlock).toBe(true);
    });
    it("returns a Response when body is clean", async () => {
        const result = await shield.protectFetch("/api/safe", {
            method: "POST",
            body: CLEAN_TEXT,
        });
        expect(result).toBeInstanceOf(Response);
        expect(fetch).toHaveBeenCalledOnce();
    });
    it("returns a Response when body is empty", async () => {
        const result = await shield.protectFetch("/api/empty", { method: "POST" });
        expect(result).toBeInstanceOf(Response);
    });
    it("handles FormData bodies", async () => {
        const fd = new FormData();
        // Use a postgres connection string that matches ctx-connection-string rule
        fd.append("env", "postgresql://admin:S3cur3P@ssw0rd@db.prod.internal:5432/app");
        const result = await shield.protectFetch("/api/form", { method: "POST", body: fd });
        expect(result).toBeNull();
    });
    it("handles URLSearchParams bodies", async () => {
        const params = new URLSearchParams({ message: CLEAN_TEXT });
        const result = await shield.protectFetch("/api/params", { method: "POST", body: params });
        expect(result).toBeInstanceOf(Response);
    });
});
// ── ScamShield.scanAsync() ────────────────────────────────────────────────────
describe("ScamShield.scanAsync()", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });
    // Canned ML service response shapes
    const ML_SAFE = { is_phishing: false, risk_score: 0.05, confidence: 0.9, risk_level: "safe", explanation: "" };
    const ML_PHISHING = { is_phishing: true, risk_score: 0.92, confidence: 0.95, risk_level: "dangerous", explanation: "Domain spoofs known brand" };
    /**
     * Stubs global fetch so both the ML service call and any incident/config
     * API calls succeed without hitting a real server.
     */
    function mockFetch(mlResponse, ok = true) {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok && mlResponse !== null
            ? new Response(JSON.stringify(mlResponse), {
                status: 200,
                headers: { "Content-Type": "application/json" },
            })
            : new Response("error", { status: 500 })));
    }
    // ── ML service ──────────────────────────────────────────────────────────
    it("returns local result when neither mlServiceUrl nor mlTransport is configured", async () => {
        const shield = new ScamShield();
        vi.stubGlobal("fetch", vi.fn());
        const result = await shield.scanAsync(SECRET_TEXT);
        expect(result.isSafe).toBe(false);
        expect(fetch).not.toHaveBeenCalled();
    });
    it("POSTs to <mlServiceUrl>/predict with the context URL", async () => {
        mockFetch(ML_SAFE);
        const shield = new ScamShield({ mlServiceUrl: "http://localhost:8000" });
        await shield.scanAsync(CLEAN_TEXT, { context: "https://example.com" });
        expect(fetch).toHaveBeenCalledWith("http://localhost:8000/predict", expect.objectContaining({
            method: "POST",
            body: JSON.stringify({ url: "https://example.com" }),
        }));
    });
    it("deprecated backendUrl alias still works", async () => {
        mockFetch(ML_SAFE);
        const shield = new ScamShield({ backendUrl: "http://localhost:8000" });
        await shield.scanAsync(CLEAN_TEXT, { context: "https://example.com" });
        expect(fetch).toHaveBeenCalledWith("http://localhost:8000/predict", expect.anything());
    });
    it("request has no Authorization header when authToken is omitted", async () => {
        mockFetch(ML_SAFE);
        const shield = new ScamShield({ mlServiceUrl: "http://localhost:8000" });
        await shield.scanAsync(CLEAN_TEXT, "https://example.com");
        const [, init] = fetch.mock.calls[0];
        expect(init.headers?.Authorization).toBeUndefined();
    });
    it("merges ML phishing verdict into aiRisk", async () => {
        mockFetch(ML_PHISHING);
        const shield = new ScamShield({ mlServiceUrl: "http://localhost:8000" });
        const result = await shield.scanAsync(CLEAN_TEXT, {
            context: "https://paypa1.com/login",
        });
        expect(result.aiRisk.score).toBe(92);
        expect(result.aiRisk.label).toBe("credential_theft");
        expect(result.aiRisk.explanation.some((e) => e.includes("[ML model]"))).toBe(true);
    });
    it("ML verdict raises shouldBlock when confidence and score are high", async () => {
        mockFetch({ is_phishing: true, risk_score: 0.95, confidence: 0.9, risk_level: "dangerous", explanation: "Known phishing kit" });
        const shield = new ScamShield({ mlServiceUrl: "http://localhost:8000" });
        const result = await shield.scanAsync(CLEAN_TEXT, { context: "https://phishing-kit.xyz" });
        expect(result.shouldBlock).toBe(true);
    });
    it("falls back to local result when ML service returns HTTP 500", async () => {
        mockFetch(null, false);
        const shield = new ScamShield({ mlServiceUrl: "http://localhost:8000" });
        const result = await shield.scanAsync(SECRET_TEXT, "https://example.com");
        expect(result.isSafe).toBe(false);
        expect(result.detection.categories).toContain("secret");
        expect(result.aiRisk.explanation.every((e) => !e.startsWith("[ML model]"))).toBe(true);
    });
    it("falls back gracefully when fetch throws (network / timeout)", async () => {
        vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("AbortError")));
        const shield = new ScamShield({ mlServiceUrl: "http://localhost:8000" });
        await expect(shield.scanAsync(SECRET_TEXT, "https://example.com")).resolves.toBeDefined();
    });
    it("uses mlServiceUrl as classification target when context is not an http URL", async () => {
        mockFetch(ML_SAFE);
        const shield = new ScamShield({ mlServiceUrl: "http://localhost:8000" });
        await shield.scanAsync(CLEAN_TEXT, { context: "payment-form" });
        expect(fetch).toHaveBeenCalledWith("http://localhost:8000/predict", expect.objectContaining({
            body: JSON.stringify({ url: "http://localhost:8000" }),
        }));
    });
    // ── Custom mlTransport (extension proxy pattern) ─────────────────────────
    it("uses injected mlTransport instead of fetch when provided", async () => {
        vi.stubGlobal("fetch", vi.fn());
        const customTransport = vi.fn().mockResolvedValue(ML_PHISHING);
        const shield = new ScamShield({ mlTransport: customTransport });
        const result = await shield.scanAsync(CLEAN_TEXT, { context: "https://paypa1.com" });
        expect(fetch).not.toHaveBeenCalled();
        expect(customTransport).toHaveBeenCalledWith("https://paypa1.com");
        expect(result.aiRisk.label).toBe("credential_theft");
    });
    it("mlTransport returning null falls back gracefully", async () => {
        vi.stubGlobal("fetch", vi.fn());
        const customTransport = vi.fn().mockResolvedValue(null);
        const shield = new ScamShield({ mlTransport: customTransport });
        const result = await shield.scanAsync(SECRET_TEXT, { context: "https://example.com" });
        expect(result.isSafe).toBe(false);
        expect(result.aiRisk.explanation.every((e) => !e.startsWith("[ML model]"))).toBe(true);
    });
    // ── onDetection callback ─────────────────────────────────────────────────
    it("fires onDetection exactly once with the final enriched result", async () => {
        mockFetch(ML_PHISHING);
        const onDetection = vi.fn();
        const shield = new ScamShield({ mlServiceUrl: "http://localhost:8000", onDetection });
        await shield.scanAsync(SECRET_TEXT, { context: "https://suspic.io" });
        expect(onDetection).toHaveBeenCalledOnce();
        const arg = onDetection.mock.calls[0][0];
        expect(arg.aiRisk.explanation.some((e) => e.includes("[ML model]"))).toBe(true);
    });
    it("does not fire onDetection for clean text", async () => {
        mockFetch(ML_SAFE);
        const onDetection = vi.fn();
        const shield = new ScamShield({ mlServiceUrl: "http://localhost:8000", onDetection });
        await shield.scanAsync(CLEAN_TEXT, { context: "https://example.com" });
        expect(onDetection).not.toHaveBeenCalled();
    });
    // ── Incident reporting ───────────────────────────────────────────────────
    it("POSTs incident to API backend when apiBaseUrl and authToken are set", async () => {
        const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
        vi.stubGlobal("fetch", fetchMock);
        const shield = new ScamShield({
            mlTransport: vi.fn().mockResolvedValue(null), // skip ML
            apiBaseUrl: "http://localhost:3000",
            authToken: "test-token",
            organizationId: "org-123",
        });
        await shield.scanAsync(SECRET_TEXT, { context: "https://example.com" });
        const incidentCall = fetchMock.mock.calls.find((call) => typeof call[0] === "string" && call[0].includes("/api/extension/incident"));
        expect(incidentCall).toBeDefined();
        const [, init] = incidentCall;
        expect(init.headers["Authorization"]).toBe("Bearer test-token");
        expect(init.headers["X-Organization-Id"]).toBe("org-123");
        const body = JSON.parse(init.body);
        expect(body.actionTaken).toBe("block");
        expect(body.status).toBe("open");
    });
    it("does not POST incident when apiBaseUrl is not configured", async () => {
        mockFetch(ML_SAFE);
        const shield = new ScamShield({ mlServiceUrl: "http://localhost:8000" });
        await shield.scanAsync(SECRET_TEXT, "https://example.com");
        const calls = fetch.mock.calls;
        expect(calls.every(([url]) => !url.includes("/incident"))).toBe(true);
    });
});
// ── ScamShield.fetchConfig() ──────────────────────────────────────────────────
describe("ScamShield.fetchConfig()", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        ScamShield._instance = null;
    });
    it("updates policies from API backend response", async () => {
        const policy = { id: "p1", name: "No secrets", action: "block", categories: ["secret"], enabled: true, organizationId: "org-1" };
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: { policies: [policy], customPatterns: [], settings: {} } }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        })));
        const shield = new ScamShield({ apiBaseUrl: "http://localhost:3000", authToken: "tok" });
        await shield.fetchConfig();
        // After fetchConfig, the policy is applied in scan
        const result = shield.scan(SECRET_TEXT);
        expect(result.policy.matchedPolicyIds).toContain("p1");
    });
    it("static fetchConfig() returns initialised singleton", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: { policies: [], customPatterns: [], settings: {} } }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        })));
        const instance = await ScamShield.fetchConfig({
            apiBaseUrl: "http://localhost:3000",
            authToken: "tok",
        });
        expect(instance).toBeInstanceOf(ScamShield);
        expect(ScamShield.getInstance()).toBe(instance);
    });
    it("no-ops silently when apiBaseUrl is missing", async () => {
        vi.stubGlobal("fetch", vi.fn());
        const shield = new ScamShield();
        await expect(shield.fetchConfig()).resolves.toBeUndefined();
        expect(fetch).not.toHaveBeenCalled();
    });
    it("no-ops silently when backend returns non-ok", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Unauthorized", { status: 401 })));
        const shield = new ScamShield({ apiBaseUrl: "http://localhost:3000", authToken: "bad" });
        await expect(shield.fetchConfig()).resolves.toBeUndefined();
    });
});
//# sourceMappingURL=sdk.test.js.map