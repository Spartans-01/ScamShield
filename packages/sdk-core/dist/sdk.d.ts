import type { InitOptions, ScamShieldOptions, FormProtectionOptions, ScanOptions, ScanResult } from "./types";
/**
 * ScamShield SDK
 *
 * Protects web applications from data leaks, credential theft, and scam forms
 * before sensitive data leaves the browser.
 *
 * ## Static API (recommended — singleton per page)
 * ```ts
 * import { ScamShield } from "@scamshield/sdk-core";
 *
 * ScamShield.init({ mode: "strict", enableReplay: true });
 *
 * ScamShield.protectForm("#login-form");
 * ScamShield.protectForm("#payment-form");
 * ```
 *
 * ## Instance API (for testing or multiple configs)
 * ```ts
 * const shield = new ScamShield({ policies: myPolicies });
 * const result = shield.scan(userInput);
 * if (result.shouldBlock) { ... }
 * ```
 */
export declare class ScamShield {
    private static _instance;
    /**
     * Initialise the ScamShield singleton.
     * Call once on page load. Returns the instance for optional chaining.
     *
     * ```ts
     * ScamShield.init({ mode: "strict", enableReplay: true });
     * ScamShield.protectForm("#payment-form");
     * ```
     */
    static init(options?: InitOptions): ScamShield;
    /** Returns the active singleton or throws if init() has not been called. */
    static getInstance(): ScamShield;
    /**
     * Static protectForm — delegates to the singleton instance.
     * Accepts a CSS selector string or a direct HTMLFormElement reference.
     *
     * ```ts
     * ScamShield.protectForm("#login-form");
     * ScamShield.protectForm("#payment-form", { onBlocked: (r) => showWarning(r) });
     * ```
     */
    static protectForm(selector: string | HTMLFormElement, options?: FormProtectionOptions): () => void;
    /**
     * Static autoProtect — protects all forms currently in the DOM.
     * Returns a cleanup function that removes all listeners.
     */
    static autoProtect(options?: FormProtectionOptions): () => void;
    /**
     * Fetch organisation config (policies, custom patterns) from the API backend
     * and initialise the singleton in one step.
     *
     * ```ts
     * const shield = await ScamShield.fetchConfig({
     *   apiBaseUrl: "http://localhost:3000",
     *   authToken: "my-token",
     *   organizationId: "org-123",
     *   mlServiceUrl: "http://localhost:8000",
     *   mode: "strict",
     * });
     * ```
     */
    static fetchConfig(options: ScamShieldOptions): Promise<ScamShield>;
    private _config;
    private readonly _mode;
    private readonly _onDetection;
    private readonly _mlServiceUrl;
    private readonly _mlTimeoutMs;
    private readonly _mlTransport;
    private readonly _apiBaseUrl;
    private readonly _authToken;
    private readonly _organizationId;
    /** The protection mode this instance was created with. */
    get mode(): NonNullable<InitOptions["mode"]>;
    constructor(options?: ScamShieldOptions);
    /**
     * Fetch organisation config from the API backend and merge it into this
     * instance's policies and custom patterns.
     *
     * Mirrors `getConfig()` in background.ts — same endpoint, same auth headers.
     * Silently no-ops when `apiBaseUrl` or `authToken` are not configured.
     */
    fetchConfig(): Promise<void>;
    /**
     * Scan a text string for sensitive data.
     *
     * All processing is synchronous and client-side.
     * No network requests are made. Raw matched values are masked in leakPreview.
     *
     * ```ts
     * const result = shield.scan(formText, { context: "payment-form" });
     * if (result.shouldBlock) showWarning(result);
     * ```
     *
     * @param text    Text to scan.
     * @param options String shorthand for `context`, or full ScanOptions.
     */
    scan(text: string, options?: string | ScanOptions): ScanResult;
    /** Core synchronous pipeline — no callbacks, no side-effects. */
    private _runPipeline;
    /**
     * Async version of `scan()` that queries the ML service for enhanced
     * phishing classification, then optionally reports the incident to the
     * API backend.
     *
     * Mirrors the extension's flow exactly:
     *   content script → queryMLService(url, mlTransport) → ML service at :8000/predict
     *
     * The ML service is queried using the `context` URL when it starts with
     * `http`, otherwise `mlServiceUrl` is used as the classification target.
     *
     * Falls back gracefully to the local pipeline when the ML service is
     * unavailable or `mlServiceUrl` is not configured.
     *
     * ```ts
     * // Direct fetch (web page, same-origin or CORS-enabled service):
     * const shield = new ScamShield({
     *   mlServiceUrl: "http://localhost:8000",
     *   apiBaseUrl:   "http://localhost:3000",
     *   authToken:    "my-token",
     * });
     *
     * // Extension content script (proxy through background worker):
     * const shield = new ScamShield({
     *   mlTransport: async (url) => {
     *     const res = await chrome.runtime.sendMessage({ type: "ML_PREDICT", url });
     *     return res?.result ?? null;
     *   },
     * });
     *
     * const result = await shield.scanAsync(userInput, {
     *   context: "https://suspicious-site.example.com",
     * });
     * ```
     */
    scanAsync(text: string, options?: string | ScanOptions): Promise<ScanResult>;
    /**
     * Intercept a form's submit event and scan all text fields before submission.
     *
     * Accepts a CSS selector string or an HTMLFormElement directly.
     * Returns a cleanup function — call it to stop protecting the form.
     *
     * ```ts
     * const cleanup = shield.protectForm("#login-form", {
     *   onBlocked: (result) => showErrorUI(result),
     * });
     * // later:
     * cleanup();
     * ```
     */
    protectForm(selector: string | HTMLFormElement, options?: FormProtectionOptions): () => void;
    /**
     * Auto-discover and protect all <form> elements currently in the DOM.
     * Returns a single cleanup function that removes all listeners at once.
     *
     * ```ts
     * const cleanup = shield.autoProtect({ onBlocked: (r) => console.warn(r) });
     * ```
     */
    autoProtect(options?: FormProtectionOptions): () => void;
    /**
     * Scan a fetch request body before sending. Returns `null` if blocked,
     * or the original `Response` if allowed.
     *
     * Works with string bodies, JSON, FormData, and URLSearchParams.
     *
     * ```ts
     * const response = await shield.protectFetch("/api/submit", {
     *   method: "POST",
     *   body: JSON.stringify(payload),
     *   headers: { "Content-Type": "application/json" },
     * }, {
     *   context: "api-submit",
     *   onBlocked: (result) => showErrorToUser(result),
     * });
     *
     * if (!response) return; // request was blocked
     * ```
     */
    protectFetch(url: string, init?: RequestInit, options?: {
        context?: string;
        onBlocked?: (result: ScanResult) => void;
    }): Promise<Response | null>;
    /**
     * Builds the ML transport function:
     * - Uses the caller-supplied `mlTransport` if provided (extension proxy pattern).
     * - Otherwise builds a direct fetch to `mlServiceUrl/predict` with
     *   AbortController timeout (matches extension's `queryMLBackend()`).
     */
    private _buildMLTransport;
    /**
     * POST an incident to the API backend (`/api/extension/incident`).
     * Mirrors `handleIncident()` in background.ts — same endpoint, same shape.
     * Silently no-ops when `apiBaseUrl` or `authToken` are not configured.
     */
    private _reportIncident;
    private _computeShouldBlock;
    private _extractBodyText;
}
//# sourceMappingURL=sdk.d.ts.map