/**
 * generic-form.ts
 * Content script adapter.
 * Intercepts form submissions, link clicks, paste events, and monitors
 * fast-submit timing. Sends context to background for risk scoring,
 * then blocks or warns based on the response.
 */

import type { RiskAssessment } from "../intelligence/risk-classifier";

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

let pageLoadTime = Date.now();
let formInterceptorsAttached = false;

/** Call once when the content script initializes. */
export function attachFormProtection(
  onRiskAssessed: (action: UserAction, risk: RiskAssessment) => void
): void {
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

  showCheckingIndicator(form);

  const risk = await requestRiskAssessment(action);
  hideCheckingIndicator();

  if (risk.shouldBlock) {
    showRiskWarning(risk, () => {
      // User chose to proceed anyway
      form.removeEventListener("submit", handleFormSubmit as EventListener);
      form.submit();
    });
  } else if (risk.shouldWarn) {
    showRiskWarning(risk, () => {
      form.removeEventListener("submit", handleFormSubmit as EventListener);
      form.submit();
    });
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

  const risk = await requestRiskAssessment(action);

  if (risk.shouldBlock) {
    showRiskWarning(risk, () => window.location.assign(href));
  } else if (risk.shouldWarn) {
    showRiskWarning(risk, () => window.location.assign(href));
  } else {
    window.location.assign(href);
  }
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
            reasons: [{ code: "assessment-failed", label: "Could not complete security check", score: 30 }],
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

// ─── UI helpers ──────────────────────────────────────────────────────────────

function showCheckingIndicator(form: HTMLFormElement): void {
  const indicator = document.createElement("div");
  indicator.id = "__scamshield_checking__";
  indicator.style.cssText = `
    position: fixed; top: 16px; right: 16px; z-index: 2147483647;
    background: #1a1a2e; color: #e0e0e0; padding: 12px 20px;
    border-radius: 8px; font-size: 14px; font-family: "Space Grotesk", system-ui, sans-serif;
    box-shadow: 0 4px 20px rgba(0,0,0,0.4);
    display: flex; align-items: center; gap: 10px;
  `;
  indicator.innerHTML = `
    <span style="display:inline-block;width:16px;height:16px;border:2px solid #4fc3f7;
    border-top-color:transparent;border-radius:50%;animation:scamshield-spin 0.8s linear infinite"></span>
    ScamShield is checking this page…
  `;
  const style = document.createElement("style");
  style.textContent = "@keyframes scamshield-spin{to{transform:rotate(360deg)}}";
  document.head.appendChild(style);
  document.body.appendChild(indicator);
}

function hideCheckingIndicator(): void {
  document.getElementById("__scamshield_checking__")?.remove();
}

/** Injects the warning overlay. `onProceed` is called if the user dismisses. */
export function showRiskWarning(risk: RiskAssessment, onProceed: () => void): void {
  // Remove any existing overlay first
  document.getElementById("__scamshield_overlay__")?.remove();

  const levelColors: Record<string, string> = {
    critical: "#ef4444",
    high: "#f97316",
    medium: "#eab308",
    low: "#3b82f6",
    safe: "#22c55e",
  };

  const color = levelColors[risk.level] ?? "#f97316";
  const attackLabel = risk.attackType
    ? `<span style="background:${color}22;color:${color};border:1px solid ${color}44;
       padding:2px 10px;border-radius:99px;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px">
       ${risk.attackType}</span>`
    : "";

  const reasonsHTML = risk.reasons
    .slice(0, 5)
    .map(
      (r) => `<li style="margin:6px 0;padding:8px 12px;background:#ffffff08;border-radius:6px;
               border-left:3px solid ${color}">
               <strong style="color:#f0f0f0;font-size:13px">${r.label}</strong>
             </li>`
    )
    .join("");

  const overlay = document.createElement("div");
  overlay.id = "__scamshield_overlay__";
  overlay.style.cssText = `
    position: fixed; inset: 0; z-index: 2147483647;
    background: rgba(0, 0, 0, 0.75); backdrop-filter: blur(4px);
    display: flex; align-items: center; justify-content: center;
    font-family: "Space Grotesk", system-ui, -apple-system, sans-serif;
  `;

  overlay.innerHTML = `
    <div style="background:#0f0f23;color:#e0e0e0;border-radius:16px;
                border:1px solid ${color}44;box-shadow:0 0 0 1px ${color}22, 0 24px 64px rgba(0,0,0,0.6);
                max-width:480px;width:90%;padding:32px;position:relative">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
        <div style="width:44px;height:44px;border-radius:12px;background:${color}22;
                    display:flex;align-items:center;justify-content:center;flex-shrink:0">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
          </svg>
        </div>
        <div>
          <div style="font-size:18px;font-weight:700;color:#ffffff">
            ${risk.level === "critical" ? "⛔ Blocked" : "⚠️ Scam Warning"}
          </div>
          <div style="font-size:13px;color:#9ca3af;margin-top:2px">
            Risk score: <strong style="color:${color}">${risk.score}/100</strong>
            &nbsp;${attackLabel}
          </div>
        </div>
      </div>

      <p style="font-size:14px;color:#d1d5db;margin:0 0 16px">
        ScamShield detected the following threats on this page:
      </p>
      <ul style="list-style:none;padding:0;margin:0 0 24px">${reasonsHTML}</ul>

      <div style="display:flex;gap:12px">
        <button id="__ss_block__" style="flex:1;background:${color};color:#fff;
          border:none;border-radius:8px;padding:12px;font-size:14px;font-weight:600;
          cursor:pointer;transition:opacity 0.2s">
          ${risk.shouldBlock ? "Go Back to Safety" : "Leave This Page"}
        </button>
        ${!risk.shouldBlock ? `
        <button id="__ss_proceed__" style="flex:1;background:#ffffff14;color:#9ca3af;
          border:1px solid #ffffff20;border-radius:8px;padding:12px;font-size:14px;
          cursor:pointer;transition:background 0.2s">
          Proceed Anyway
        </button>` : ""}
      </div>

      <p style="font-size:11px;color:#6b7280;margin:16px 0 0;text-align:center">
        ScamShield Guard — protecting you from online scams
      </p>
    </div>
  `;

  document.body.appendChild(overlay);

  overlay.querySelector("#__ss_block__")?.addEventListener("click", () => {
    overlay.remove();
    history.back();
  });

  overlay.querySelector("#__ss_proceed__")?.addEventListener("click", () => {
    overlay.remove();
    onProceed();
  });
}
