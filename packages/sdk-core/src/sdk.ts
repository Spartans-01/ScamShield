import { detect } from "@scamshield/detection-engine";
import { evaluatePolicies } from "@scamshield/policy-engine";
import { calculateRisk } from "@scamshield/risk-engine";
import { buildLeakReplayPreview } from "@scamshield/replay-engine";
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

  // ── Instance ──────────────────────────────────────────────────────────────

  private readonly _config: ExtensionConfig;
  private readonly _mode: NonNullable<InitOptions["mode"]>;
  private readonly _onDetection: InitOptions["onDetection"];

  constructor(options: ScamShieldOptions = {}) {
    this._mode = options.mode ?? "strict";
    this._onDetection = options.onDetection;
    this._config = {
      policies: options.policies ?? [],
      customPatterns: options.customPatterns ?? [],
      settings: {
        storeRedactedPreview: options.enableReplay ?? false,
        enabledTools: [],
      },
    };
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

    const context = opts.context ?? "default";

    const detection = detect(text, this._config.customPatterns, []);
    const risk = calculateRisk(detection, context);
    const policy = evaluatePolicies(detection, this._config.policies, context);
    const leakPreview = buildLeakReplayPreview(detection.matches);
    const aiRisk = fallbackClassifyRisk(detection, opts);

    const shouldBlock = this._computeShouldBlock(policy.finalAction, risk.recommendation, aiRisk);

    const result: ScanResult = {
      detection,
      risk,
      policy,
      aiRisk,
      leakPreview,
      isSafe: detection.matches.length === 0,
      shouldBlock,
    };

    if (detection.matches.length > 0) {
      this._onDetection?.(result);
    }

    return result;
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

