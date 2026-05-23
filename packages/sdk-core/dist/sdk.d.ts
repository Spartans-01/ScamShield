import type { ScamShieldOptions, FormProtectionOptions, ScanResult } from "./types";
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
export declare class ScamShield {
    private readonly _config;
    constructor(options?: ScamShieldOptions);
    /**
     * Scan a text string for sensitive data.
     *
     * All processing is synchronous and client-side.
     * No network requests are made.
     * Raw matched values are masked before being returned.
     */
    scan(text: string, context?: string): ScanResult;
    /**
     * Intercept a `<form>` submit event and scan all text fields before submission.
     *
     * Returns a cleanup function — call it to stop protecting the form.
     */
    protectForm(form: HTMLFormElement, options?: FormProtectionOptions): () => void;
    /**
     * Auto-discover and protect all `<form>` elements currently on the page.
     *
     * Returns a cleanup function — call it to remove all listeners at once.
     */
    autoProtect(options?: FormProtectionOptions): () => void;
}
//# sourceMappingURL=sdk.d.ts.map