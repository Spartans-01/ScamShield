import { detect } from "@scamshield/detection-engine";
import { evaluatePolicies } from "@scamshield/policy-engine";
import { calculateRisk } from "@scamshield/risk-engine";
import { buildLeakReplayPreview } from "@scamshield/replay-engine";
import type { ExtensionConfig } from "@scamshield/shared-types";
import type { ScamShieldOptions, FormProtectionOptions, ScanResult } from "./types";
import { protectForm } from "./protect-form";

/**
 * ScamShield SDK
 *
 * Embed data-leak prevention into any web application.
 *
 * ```ts
 * import { ScamShield } from "@scamshield/sdk-core";
 *
 * const shield = new ScamShield({ policies: [] });
 *
 * // Scan a string
 * const result = shield.scan(userInput);
 * if (result.shouldBlock) { ... }
 *
 * // Protect a form element
 * const cleanup = shield.protectForm(formEl, { context: "support-ticket", onBlocked: ... });
 *
 * // Auto-protect all forms on the page
 * const cleanup = shield.autoProtect({ onBlocked: ... });
 * ```
 */
export class ScamShield {
  private readonly _config: ExtensionConfig;

  constructor(options: ScamShieldOptions = {}) {
    this._config = {
      policies: options.policies ?? [],
      customPatterns: options.customPatterns ?? [],
      settings: {
        storeRedactedPreview: false,
        enabledTools: [],
      },
    };
  }

  /**
   * Scan a text string for sensitive data.
   *
   * All processing is synchronous and client-side.
   * No network requests are made.
   * Raw matched values are masked before being returned.
   */
  scan(text: string, context = "default"): ScanResult {
    const detection = detect(text, this._config.customPatterns, []);
    const risk = calculateRisk(detection, context);
    const policy = evaluatePolicies(detection, this._config.policies, context);
    const leakPreview = buildLeakReplayPreview(detection.matches);

    return {
      detection,
      risk,
      policy,
      leakPreview,
      isSafe: detection.matches.length === 0,
      shouldBlock: policy.finalAction === "block" || risk.recommendation === "block",
    };
  }

  /**
   * Intercept a `<form>` submit event and scan all text fields before submission.
   *
   * Returns a cleanup function — call it to stop protecting the form.
   */
  protectForm(form: HTMLFormElement, options: FormProtectionOptions = {}): () => void {
    return protectForm(form, options, this);
  }

  /**
   * Auto-discover and protect all `<form>` elements currently on the page.
   *
   * Returns a cleanup function — call it to remove all listeners at once.
   */
  autoProtect(options: FormProtectionOptions = {}): () => void {
    const cleanups: Array<() => void> = [];
    document.querySelectorAll<HTMLFormElement>("form").forEach((form) => {
      cleanups.push(this.protectForm(form, options));
    });
    return () => cleanups.forEach((fn) => fn());
  }
}
