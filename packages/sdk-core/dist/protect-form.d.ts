import type { FormProtectionOptions } from "./types";
import type { ScamShield } from "./sdk";
/**
 * Intercepts a form's submit event, scans all text fields, and calls
 * `options.onBlocked` or `options.onWarning` as appropriate.
 *
 * Returns a cleanup function that removes the event listener.
 */
export declare function protectForm(form: HTMLFormElement, options: FormProtectionOptions, sdk: ScamShield): () => void;
//# sourceMappingURL=protect-form.d.ts.map