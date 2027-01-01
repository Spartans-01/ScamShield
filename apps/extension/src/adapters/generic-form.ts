/**
 * generic-form.ts
 * Content script adapter.
 * Intercepts form submissions, link clicks, paste events, and monitors
 * fast-submit timing. Sends context to background for risk scoring,
 * then blocks or warns based on the response.
 */

import type { RiskAssessment } from "../intelligence/risk-classifier";
import { showPageWarning } from "../overlay/warnings";
import { showToast } from "../ui/shell";
import { t } from "../i18n";

export interface UserAction {
  type: "form-submit" | "link-click" | "paste";
  url: string;
  targetUrl?: string;         // For link clicks
  formData?: Record<string, string>; // Sanitized — no actual values, just field names
  sensitiveFieldsPresent: boolean;
  timeSincePageLoad: number;  // ms — very fast submits are suspicious
  pastedContent?: string;     // For paste events (truncated, never stored)
}

const SENSITIVE_INPUT_TYPES = new Set(["password", "tel", "ssn", "cc-number"]);
const SENSITIVE_NAME_PATTERN = /password|passwd|ssn|social.?security|cvv|cvc|card.?num|account/i;

const pageLoadTime = Date.now();
let formInterceptorsAttached = false;

/** Call once when the content script initializes. */
export function attachFormProtection(): void {
  if (formInterceptorsAttached) return;
  formInterceptorsAttached = true;

  // Form submit interception (capture phase — runs before the form's own handler)
  document.addEventListener("submit", handleFormSubmit, { capture: true });

  // Link click interception
  document.addEventListener("click", handleLinkClick, { capture: true });

  // Paste event — flag if user pastes into sensitive fields
  document.addEventListener("paste", handlePaste, { capture: true });

  // Watch for dynamically added forms
  const observer = new MutationObserver(() => {
    // Re-attach isn't needed since we listen on document — observer is
    // here so you can hook dynamic form detection in the future
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

async function handleFormSubmit(event: Event): Promise<void> {
  const form = event.target as HTMLFormElement;
  if (!form || form.tagName !== "FORM") return;

  const action: UserAction = {
    type: "form-submit",
    url: window.location.href,
    formData: getFormFieldNames(form),
    sensitiveFieldsPresent: formHasSensitiveFields(form),
    timeSincePageLoad: Date.now() - pageLoadTime,
  };

  // Only block if we have sensitive fields — avoid false positives on search forms
  if (!action.sensitiveFieldsPresent) return;

  // Prevent the form from submitting while we check
  event.preventDefault();
  event.stopImmediatePropagation();

  const checked = showToast(t("checking_page"), true);
  const risk = await requestRiskAssessment(action);
  checked();

  if (risk.shouldBlock || risk.shouldWarn) {
    void showPageWarning(risk, () => form.submit());
  } else {
    // Safe — let it through
    form.submit();
  }
}

async function handleLinkClick(event: MouseEvent): Promise<void> {
  const target = event.composedPath().find(
    (el) => (el as HTMLElement).tagName === "A"
  ) as HTMLAnchorElement | undefined;

  if (!target) return;
  const href = target.href;
  if (!href || !href.startsWith("http")) return;

  // Only intercept cross-origin navigations
  const currentOrigin = window.location.origin;
  const targetOrigin = new URL(href).origin;
  if (currentOrigin === targetOrigin) return;

  const action: UserAction = {
    type: "link-click",
    url: window.location.href,
    targetUrl: href,
    sensitiveFieldsPresent: false,
    timeSincePageLoad: Date.now() - pageLoadTime,
  };

  event.preventDefault();
  event.stopImmediatePropagation();

  // A link that opens a new tab keeps doing so, and the open chat or mailbox stays
  const newTab = target.target === "_blank" || event.ctrlKey || event.metaKey;
  const open = () => {
    if (newTab) window.open(href, "_blank", "noopener");
    else window.location.assign(href);
  };

  const risk = await requestRiskAssessment(action);

  if (risk.shouldBlock || risk.shouldWarn) void showPageWarning(risk, open);
  else open();
}

function handlePaste(event: ClipboardEvent): void {
  const target = event.target as HTMLInputElement;
  if (!target) return;

  // Flag suspicious paste into sensitive-looking fields
  const isSensitive =
    SENSITIVE_INPUT_TYPES.has(target.type) ||
    SENSITIVE_NAME_PATTERN.test(target.name + " " + target.id);

  if (!isSensitive) return;

  // Don't read the actual pasted content — just flag the event
  const action: UserAction = {
    type: "paste",
    url: window.location.href,
    sensitiveFieldsPresent: true,
    timeSincePageLoad: Date.now() - pageLoadTime,
  };

  // Fire-and-forget — paste events don't need to be blocked for an async check,
  // but we do want the background to log and update the risk score
  requestRiskAssessment(action).catch(() => {});
}

function getFormFieldNames(form: HTMLFormElement): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const el of form.elements) {
    const input = el as HTMLInputElement;
    const key = input.name || input.id || input.type;
    if (key) fields[key] = input.type; // Store field type, never the value
  }
  return fields;
}

function formHasSensitiveFields(form: HTMLFormElement): boolean {
  for (const el of form.elements) {
    const input = el as HTMLInputElement;
    if (SENSITIVE_INPUT_TYPES.has(input.type)) return true;
    if (SENSITIVE_NAME_PATTERN.test(input.name + " " + input.id)) return true;
  }
  return false;
}

/** Send action to background script for full risk assessment. */
async function requestRiskAssessment(action: UserAction): Promise<RiskAssessment> {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(
      { type: "ASSESS_RISK", payload: action },
      (response: RiskAssessment) => {
        if (chrome.runtime.lastError || !response) {
          // Fallback: assume medium risk if background is unreachable
          resolve({
            score: 30,
            level: "low",
            reasons: [{ code: "assessment-failed", label: t("check_failed"), score: 30 }],
            shouldBlock: false,
            shouldWarn: true,
            attackType: null,
          });
        } else {
          resolve(response);
        }
      }
    );
  });
}
