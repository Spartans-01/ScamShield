import { detect } from "@scamshield/detection-engine";
import { evaluatePolicies } from "@scamshield/policy-engine";
import { calculateRisk } from "@scamshield/risk-engine";
import { buildLeakReplayPreview } from "@scamshield/replay-engine";
import { queryMLService, mergeWithMLResult } from "@scamshield/ai-engine";
import type { MLServiceResponse } from "@scamshield/ai-engine";
import type { ExtensionConfig } from "@scamshield/shared-types";
import type {
  InitOptions,
  ScamShieldOptions,
  FormProtectionOptions,
  ScanOptions,
  ScanResult,
} from "./types";
import { protectForm as protectFormFn } from "./protect-form";
import { fallbackClassifyRisk } from "./ai-fallback";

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
export class ScamShield {
  // ── Singleton ─────────────────────────────────────────────────────────────

  private static _instance: ScamShield | null = null;

  /**
   * Initialise the ScamShield singleton.
   * Call once on page load. Returns the instance for optional chaining.
   *
   * ```ts
   * ScamShield.init({ mode: "strict", enableReplay: true });
   * ScamShield.protectForm("#payment-form");
   * ```
   */
  static init(options: InitOptions = {}): ScamShield {
    ScamShield._instance = new ScamShield(options);
    return ScamShield._instance;
  }

  /** Returns the active singleton or throws if init() has not been called. */
  static getInstance(): ScamShield {
    if (!ScamShield._instance) {
      throw new Error(
        "[ScamShield] Not initialised. Call ScamShield.init() before using static methods.",
      );
    }
    return ScamShield._instance;
  }

  /**
   * Static protectForm — delegates to the singleton instance.
   * Accepts a CSS selector string or a direct HTMLFormElement reference.
   *
   * ```ts
   * ScamShield.protectForm("#login-form");
   * ScamShield.protectForm("#payment-form", { onBlocked: (r) => showWarning(r) });
   * ```
   */
  static protectForm(
    selector: string | HTMLFormElement,
    options?: FormProtectionOptions,
  ): () => void {
    return ScamShield.getInstance().protectForm(selector, options);
  }

  /**
   * Static autoProtect — protects all forms currently in the DOM.
   * Returns a cleanup function that removes all listeners.
   */
  static autoProtect(options?: FormProtectionOptions): () => void {
    return ScamShield.getInstance().autoProtect(options);
  }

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
  static async fetchConfig(options: ScamShieldOptions): Promise<ScamShield> {
    const instance = new ScamShield(options);
    await instance.fetchConfig();
    ScamShield._instance = instance;
    return instance;
  }

  // ── Instance ──────────────────────────────────────────────────────────────

  private _config: ExtensionConfig;
  private readonly _mode: NonNullable<InitOptions["mode"]>;
  private readonly _onDetection: InitOptions["onDetection"];
  private readonly _mlServiceUrl: string | undefined;
  private readonly _mlTimeoutMs: number;
  private readonly _mlTransport: ScamShieldOptions["mlTransport"] | undefined;
  private readonly _apiBaseUrl: string | undefined;
  private readonly _authToken: string | undefined;
  private readonly _organizationId: string | undefined;

  /** The protection mode this instance was created with. */
  get mode(): NonNullable<InitOptions["mode"]> {
    return this._mode;
  }

  constructor(options: ScamShieldOptions = {}) {
    this._mode = options.mode ?? "strict";
    this._onDetection = options.onDetection;
    // Support deprecated aliases for backward compatibility
    this._mlServiceUrl = options.mlServiceUrl ?? options.backendUrl;
    this._mlTimeoutMs = options.mlTimeoutMs ?? 2000;
    this._mlTransport = options.mlTransport;
    this._apiBaseUrl = options.apiBaseUrl;
    this._authToken = options.authToken ?? options.apiKey;
    this._organizationId = options.organizationId;
    this._config = {
      policies: options.policies ?? [],
      customPatterns: options.customPatterns ?? [],
      settings: {
        storeRedactedPreview: options.enableReplay ?? false,
        enabledTools: [],
      },
    };
  }

  /**
   * Fetch organisation config from the API backend and merge it into this
   * instance's policies and custom patterns.
   *
   * Mirrors `getConfig()` in background.ts — same endpoint, same auth headers.
   * Silently no-ops when `apiBaseUrl` or `authToken` are not configured.
   */
  async fetchConfig(): Promise<void> {
    if (!this._apiBaseUrl || !this._authToken) return;
    try {
      const res = await fetch(`${this._apiBaseUrl}/api/extension/config`, {
        headers: {
          Authorization: `Bearer ${this._authToken}`,
          ...(this._organizationId ? { "X-Organization-Id": this._organizationId } : {}),
        },
      });
      if (!res.ok) return;
      const data = (await res.json()) as { data: ExtensionConfig };
      if (data?.data) {
        this._config = {
          ...this._config,
          policies: data.data.policies ?? this._config.policies,
          customPatterns: data.data.customPatterns ?? this._config.customPatterns,
          settings: data.data.settings ?? this._config.settings,
        };
      }
    } catch {
      console.warn("[ScamShield] fetchConfig: could not reach API backend");
    }
  }

  // ── scan() ────────────────────────────────────────────────────────────────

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
  scan(text: string, options?: string | ScanOptions): ScanResult {
    const opts: ScanOptions =
      typeof options === "string" ? { context: options } : (options ?? {});
    const result = this._runPipeline(text, opts);
    if (result.detection.matches.length > 0) {
      this._onDetection?.(result);
    }
    return result;
  }

  /** Core synchronous pipeline — no callbacks, no side-effects. */
  private _runPipeline(text: string, opts: ScanOptions): ScanResult {
    const context = opts.context ?? "default";
    const detection = detect(text, this._config.customPatterns, []);
    const risk = calculateRisk(detection, context);
    const policy = evaluatePolicies(detection, this._config.policies, context);
    const leakPreview = buildLeakReplayPreview(detection.matches);
    const aiRisk = fallbackClassifyRisk(detection, opts);
    const shouldBlock = this._computeShouldBlock(policy.finalAction, risk.recommendation, aiRisk);
    return { detection, risk, policy, aiRisk, leakPreview, isSafe: detection.matches.length === 0, shouldBlock };
  }

  // ── scanAsync() ───────────────────────────────────────────────────────────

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
  async scanAsync(text: string, options?: string | ScanOptions): Promise<ScanResult> {
    const opts: ScanOptions =
      typeof options === "string" ? { context: options } : (options ?? {});

    // Run the core pipeline without triggering onDetection or reporting yet
    const result = this._runPipeline(text, opts);

    // If no ML source configured, fire onDetection, report, and return
    if (!this._mlServiceUrl && !this._mlTransport) {
      if (result.detection.matches.length > 0) {
        this._onDetection?.(result);
        void this._reportIncident(result);
      }
      return result;
    }

    // Determine which URL to classify — prefer an http(s) context URL,
    // fall back to mlServiceUrl as the classification target
    const targetUrl =
      typeof opts.context === "string" && opts.context.startsWith("http")
        ? opts.context
        : (this._mlServiceUrl ?? "");

    const transport = this._buildMLTransport();
    const mlResult = await queryMLService(targetUrl, transport);

    let final = result;
    if (mlResult) {
      const mergedAiRisk = mergeWithMLResult(result.aiRisk, mlResult);
      const shouldBlock = this._computeShouldBlock(
        result.policy.finalAction,
        result.risk.recommendation,
        mergedAiRisk,
      );
      final = { ...result, aiRisk: mergedAiRisk, shouldBlock };
    }

    if (final.detection.matches.length > 0) {
      this._onDetection?.(final);
      void this._reportIncident(final);
    }

    return final;
  }

  // ── protectForm() ─────────────────────────────────────────────────────────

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
  protectForm(
    selector: string | HTMLFormElement,
    options: FormProtectionOptions = {},
  ): () => void {
    const form =
      typeof selector === "string"
        ? document.querySelector<HTMLFormElement>(selector)
        : selector;

    if (!form) {
      console.warn(
        `[ScamShield] protectForm: no element found for selector "${String(selector)}"`,
      );
      return () => {};
    }

    return protectFormFn(form, options, this);
  }

  // ── autoProtect() ─────────────────────────────────────────────────────────

  /**
   * Auto-discover and protect all <form> elements currently in the DOM.
   * Returns a single cleanup function that removes all listeners at once.
   *
   * ```ts
   * const cleanup = shield.autoProtect({ onBlocked: (r) => console.warn(r) });
   * ```
   */
  autoProtect(options: FormProtectionOptions = {}): () => void {
    const cleanups: Array<() => void> = [];
    document.querySelectorAll<HTMLFormElement>("form").forEach((form) => {
      cleanups.push(this.protectForm(form, options));
    });
    return () => cleanups.forEach((fn) => fn());
  }

  // ── protectFetch() ────────────────────────────────────────────────────────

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
  async protectFetch(
    url: string,
    init: RequestInit = {},
    options?: { context?: string; onBlocked?: (result: ScanResult) => void },
  ): Promise<Response | null> {
    const bodyText = this._extractBodyText(init.body);

    if (!bodyText.trim()) {
      return fetch(url, init);
    }

    const result = this.scan(bodyText, { context: options?.context ?? url, userAction: "form_submit" });

    if (result.shouldBlock) {
      options?.onBlocked?.(result);
      return null;
    }

    return fetch(url, init);
  }

  // ── Private helpers ───────────────────────────────────────────────────────

  /**
   * Builds the ML transport function:
   * - Uses the caller-supplied `mlTransport` if provided (extension proxy pattern).
   * - Otherwise builds a direct fetch to `mlServiceUrl/predict` with
   *   AbortController timeout (matches extension's `queryMLBackend()`).
   */
  private _buildMLTransport(): (url: string) => Promise<MLServiceResponse | null> {
    if (this._mlTransport) return this._mlTransport;

    const serviceUrl = this._mlServiceUrl!;
    const timeoutMs = this._mlTimeoutMs;

    return (url: string): Promise<MLServiceResponse | null> => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      return fetch(`${serviceUrl}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
        signal: controller.signal,
      })
        .then((r) => (r.ok ? (r.json() as Promise<MLServiceResponse>) : null))
        .catch(() => null)
        .finally(() => clearTimeout(timer));
    };
  }

  /**
   * POST an incident to the API backend (`/api/extension/incident`).
   * Mirrors `handleIncident()` in background.ts — same endpoint, same shape.
   * Silently no-ops when `apiBaseUrl` or `authToken` are not configured.
   */
  private async _reportIncident(result: ScanResult): Promise<void> {
    if (!this._apiBaseUrl || !this._authToken) return;
    try {
      await fetch(`${this._apiBaseUrl}/api/extension/incident`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this._authToken}`,
          ...(this._organizationId ? { "X-Organization-Id": this._organizationId } : {}),
        },
        body: JSON.stringify({
          categories: result.detection.categories,
          matchCount: result.detection.matches.length,
          riskScore: result.risk.score,
          riskLevel: result.risk.level,
          actionTaken: result.shouldBlock ? "block" : "warn",
          aiLabel: result.aiRisk.label,
          organizationId: this._organizationId ?? "",
          status: "open",
        }),
      });
    } catch {
      // Never surface backend errors to the caller
    }
  }

  private _computeShouldBlock(
    policyAction: string,
    riskRecommendation: string,
    aiRisk: { label: string; confidence: number; score: number },
  ): boolean {
    if (this._mode === "warn-only" || this._mode === "monitor") return false;

    // Policy or risk engine says block
    if (policyAction === "block" || riskRecommendation === "block") return true;

    // AI engine: high-confidence dangerous labels also trigger block
    if (
      aiRisk.confidence >= 0.8 &&
      (aiRisk.label === "credential_theft" || aiRisk.label === "scam_form") &&
      aiRisk.score >= 80
    ) {
      return true;
    }

    return false;
  }

  private _extractBodyText(body: RequestInit["body"]): string {
    if (typeof body === "string") return body;

    if (body instanceof FormData) {
      const pairs: string[] = [];
      body.forEach((val, key) => {
        if (typeof val === "string") pairs.push(`${key}=${val}`);
      });
      return pairs.join("\n");
    }

    if (body instanceof URLSearchParams) {
      return body.toString();
    }

    return "";
  }
}

