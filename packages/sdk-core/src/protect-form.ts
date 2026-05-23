import type { FormProtectionOptions, ScanResult } from "./types";
import type { ScamShield } from "./sdk";

/**
 * Intercepts a form's submit event, scans all text fields, and calls
 * `options.onBlocked` or `options.onWarning` as appropriate.
 *
 * Returns a cleanup function that removes the event listener.
 */
export function protectForm(
  form: HTMLFormElement,
  options: FormProtectionOptions,
  sdk: ScamShield,
): () => void {
  const handleSubmit = (e: SubmitEvent) => {
    // Collect values from all text-like inputs and textareas
    const selector = "input[type=text], input[type=email], input[type=search], textarea";
    const fields = form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(selector);
    const text = Array.from(fields)
      .map((f) => f.value)
      .filter(Boolean)
      .join("\n");

    if (!text.trim()) return; // nothing to scan

    const result = sdk.scan(text, options.context ?? "form");

    if (result.shouldBlock) {
      e.preventDefault();
      e.stopImmediatePropagation();
      options.onBlocked?.(result);
    } else if (!result.isSafe) {
      options.onWarning?.(result);
    }
  };

  // capture: true ensures we run before any other submit handler
  form.addEventListener("submit", handleSubmit, { capture: true });
  return () => form.removeEventListener("submit", handleSubmit, { capture: true });
}
