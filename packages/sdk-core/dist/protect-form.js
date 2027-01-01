// Fields scanned for sensitive content
const SCANNABLE_SELECTOR = [
    "input[type=text]",
    "input[type=email]",
    "input[type=search]",
    "input[type=tel]",
    "input[type=number]",
    "input[type=url]",
    "input:not([type])",
    "textarea",
].join(", ");
/**
 * Collects all visible <label> text near a form.
 * Used to populate ActionRiskContext.formLabels for the AI classifier.
 */
function collectFormLabels(form) {
    return Array.from(form.querySelectorAll("label"))
        .map((el) => (el.textContent ?? "").trim().toLowerCase())
        .filter((t) => t.length > 0 && t.length < 80);
}
/**
 * Intercepts a form's submit event, scans all text fields, and calls
 * `options.onBlocked` or `options.onWarning` as appropriate.
 *
 * Returns a cleanup function that removes the event listener.
 */
export function protectForm(form, options, sdk) {
    const handleSubmit = (e) => {
        const fields = form.querySelectorAll(SCANNABLE_SELECTOR);
        const text = Array.from(fields)
            .map((f) => f.value)
            .filter(Boolean)
            .join("\n");
        if (!text.trim())
            return;
        // Auto-collect form labels unless caller supplied them
        const formLabels = options.pageContext?.formLabels ?? collectFormLabels(form);
        const result = sdk.scan(text, {
            context: options.context ?? "form",
            userAction: "form_submit",
            formLabels,
            pageTitle: options.pageContext?.pageTitle,
            pageTextSnippet: options.pageContext?.pageTextSnippet,
        });
        if (result.shouldBlock) {
            e.preventDefault();
            e.stopImmediatePropagation();
            options.onBlocked?.(result);
        }
        else if (!result.isSafe && sdk.mode !== "monitor") {
            options.onWarning?.(result);
        }
    };
    // capture: true ensures we run before any other submit handler
    form.addEventListener("submit", handleSubmit, { capture: true });
    return () => form.removeEventListener("submit", handleSubmit, { capture: true });
}
//# sourceMappingURL=protect-form.js.map