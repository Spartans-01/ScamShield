/**
 * ScamShield — Gmail Adapter
 *
 * Provides two layers of protection on mail.google.com:
 *
 * 1. Compose protection (standard BaseAdapter)
 *    Intercepts email sends and scans the body for sensitive data before
 *    the user clicks Send.
 *
 * 2. Reading protection (passive email scanner)
 *    When the user opens an email, ScamShield passively scans the subject
 *    and body for urgency language, brand impersonation, and suspicious
 *    links. If high-risk signals are found, a non-blocking warning banner
 *    is injected at the top of the email thread.
 *    Link clicks inside email bodies are intercepted and analysed before
 *    navigation proceeds.
 */

import { BaseAdapter } from "./base";
import type { AdapterContext } from "@scamshield/shared-types";
import { classifyActionRisk, detectUrgencySignals, detectBrandImpersonation, analyzeDomain, queryMLService, mergeWithMLResult } from "@scamshield/ai-engine";
import type { MLServiceResponse } from "@scamshield/ai-engine";

/** Proxy ML calls through background to avoid mixed-content blocking on HTTPS pages. */
async function mlTransport(url: string): Promise<MLServiceResponse | null> {
  try {
    const res = await chrome.runtime.sendMessage({ type: "ML_PREDICT", url });
    return (res?.result as MLServiceResponse) ?? null;
  } catch {
    return null;
  }
}

// ── CSS injected once per page load ──────────────────────────────────────────

const EMAIL_BANNER_CSS = `
.scamshield-email-banner {
  all: initial;
  display: block !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif !important;
  margin: 8px 0 12px 0 !important;
  border-radius: 10px !important;
  overflow: hidden !important;
  box-shadow: 0 2px 12px rgba(0,0,0,0.18) !important;
  animation: scamshield-slide-in 0.28s cubic-bezier(0.22,1,0.36,1) !important;
}
@keyframes scamshield-slide-in {
  from { opacity: 0; transform: translateY(-8px); }
  to   { opacity: 1; transform: translateY(0); }
}
.scamshield-email-banner--high,
.scamshield-email-banner--critical {
  border: 1.5px solid #f87171 !important;
  background: #1a0a0a !important;
}
.scamshield-email-banner--medium {
  border: 1.5px solid #fb923c !important;
  background: #1a0f06 !important;
}
.scamshield-email-banner-header {
  display: flex !important;
  align-items: center !important;
  gap: 10px !important;
  padding: 10px 14px !important;
  background: rgba(255,255,255,0.04) !important;
}
.scamshield-email-banner-icon {
  font-size: 18px !important;
  flex-shrink: 0 !important;
}
.scamshield-email-banner-title {
  flex: 1 !important;
  font-size: 13px !important;
  font-weight: 600 !important;
  color: #f87171 !important;
  letter-spacing: 0.01em !important;
}
.scamshield-email-banner-score {
  font-size: 11px !important;
  color: rgba(255,255,255,0.55) !important;
  white-space: nowrap !important;
}
.scamshield-email-banner-dismiss {
  all: unset !important;
  cursor: pointer !important;
  font-size: 18px !important;
  color: rgba(255,255,255,0.4) !important;
  line-height: 1 !important;
  padding: 2px 4px !important;
  border-radius: 4px !important;
  transition: color 0.15s !important;
}
.scamshield-email-banner-dismiss:hover {
  color: rgba(255,255,255,0.8) !important;
}
.scamshield-email-banner-reasons {
  padding: 8px 14px 10px 42px !important;
  border-top: 1px solid rgba(255,255,255,0.06) !important;
}
.scamshield-email-banner-reasons ul {
  all: unset !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 4px !important;
  list-style: none !important;
}
.scamshield-email-banner-reasons li {
  font-size: 12px !important;
  color: rgba(255,255,255,0.72) !important;
  display: flex !important;
  align-items: flex-start !important;
  gap: 6px !important;
}
.scamshield-email-banner-reasons li::before {
  content: "›" !important;
  color: #f87171 !important;
  font-weight: bold !important;
  flex-shrink: 0 !important;
}
.scamshield-email-banner-footer {
  padding: 6px 14px 10px 14px !important;
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  justify-content: flex-end !important;
}
.scamshield-email-banner-footer-label {
  font-size: 11px !important;
  color: rgba(255,255,255,0.35) !important;
}

/* ── Link warning popup ── */
.scamshield-link-warning-backdrop {
  all: initial !important;
  position: fixed !important;
  inset: 0 !important;
  z-index: 2147483647 !important;
  background: rgba(0,0,0,0.75) !important;
  backdrop-filter: blur(8px) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif !important;
  animation: scamshield-fade 0.18s ease-out !important;
}
@keyframes scamshield-fade {
  from { opacity: 0; } to { opacity: 1; }
}
.scamshield-link-warning-card {
  background: #0d0d15 !important;
  border: 1.5px solid #f87171 !important;
  border-radius: 16px !important;
  padding: 24px !important;
  max-width: 420px !important;
  width: calc(100% - 32px) !important;
  box-shadow: 0 8px 40px rgba(0,0,0,0.6) !important;
  animation: scamshield-slide-in 0.28s cubic-bezier(0.22,1,0.36,1) !important;
}
.scamshield-link-warning-title {
  font-size: 16px !important;
  font-weight: 700 !important;
  color: #f87171 !important;
  margin-bottom: 10px !important;
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
}
.scamshield-link-warning-url {
  font-size: 11px !important;
  color: rgba(255,255,255,0.45) !important;
  word-break: break-all !important;
  margin-bottom: 12px !important;
  font-family: monospace !important;
  background: rgba(255,255,255,0.05) !important;
  padding: 6px 10px !important;
  border-radius: 6px !important;
}
.scamshield-link-warning-reasons {
  margin-bottom: 16px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 6px !important;
}
.scamshield-link-warning-reason {
  font-size: 12px !important;
  color: rgba(255,255,255,0.72) !important;
  display: flex !important;
  gap: 8px !important;
  align-items: flex-start !important;
}
.scamshield-link-warning-reason-dot {
  width: 5px !important;
  height: 5px !important;
  background: #f87171 !important;
  border-radius: 50% !important;
  margin-top: 5px !important;
  flex-shrink: 0 !important;
}
.scamshield-link-warning-actions {
  display: flex !important;
  gap: 10px !important;
  justify-content: flex-end !important;
}
.scamshield-link-warning-btn {
  all: unset !important;
  cursor: pointer !important;
  padding: 8px 18px !important;
  border-radius: 8px !important;
  font-size: 13px !important;
  font-weight: 600 !important;
  transition: opacity 0.15s !important;
}
.scamshield-link-warning-btn:hover { opacity: 0.85 !important; }
.scamshield-link-warning-btn--back {
  background: #f87171 !important;
  color: #fff !important;
}
.scamshield-link-warning-btn--proceed {
  color: rgba(255,255,255,0.4) !important;
  border: 1px solid rgba(255,255,255,0.12) !important;
}
`;

const BANNER_CSS_ID = "scamshield-email-styles";

function ensureEmailStyles(): void {
  if (document.getElementById(BANNER_CSS_ID)) return;
  const style = document.createElement("style");
  style.id = BANNER_CSS_ID;
  style.textContent = EMAIL_BANNER_CSS;
  document.head.appendChild(style);
}

// ── Email reading scanner ─────────────────────────────────────────────────────

const SCANNED_ATTR = "data-scamshield-scanned";
const BANNER_ID_PREFIX = "scamshield-email-banner-";
let bannerCounter = 0;

/**
 * Extracts the text content of the currently open email thread.
 * Gmail wraps email content inside `.ii.gt` or `.a3s.aiL`.
 */
function extractEmailContent(): { subject: string; body: string; links: string[] } | null {
  // Subject line
  const subjectEl =
    document.querySelector<HTMLElement>(".hP") ??
    document.querySelector<HTMLElement>("h2.hP") ??
    document.querySelector<HTMLElement>('[data-legacy-thread-id] h2');
  const subject = subjectEl?.innerText?.trim() ?? "";

  // Email body — most recent / expanded message
  const bodyEl =
    document.querySelector<HTMLElement>(".ii.gt .a3s.aiL") ??
    document.querySelector<HTMLElement>(".ii.gt") ??
    document.querySelector<HTMLElement>(".a3s.aiL");
  if (!bodyEl) return null;
  const body = bodyEl.innerText?.slice(0, 2000) ?? "";

  // All links in the email body
  const linkEls = bodyEl.querySelectorAll<HTMLAnchorElement>("a[href]");
  const links = Array.from(linkEls)
    .map((a) => a.href)
    .filter((href) => href.startsWith("http"));

  return { subject, body, links };
}

/**
 * Injects a ScamShield warning banner above an email's body element.
 */
function injectEmailBanner(
  targetEl: HTMLElement,
  score: number,
  label: string,
  reasons: string[],
): void {
  ensureEmailStyles();

  const bannerId = `${BANNER_ID_PREFIX}${++bannerCounter}`;
  const scoreLevel = score >= 70 ? "critical" : score >= 45 ? "high" : "medium";

  const reasonsHtml = reasons
    .slice(0, 4)
    .map((r) => `<li>${escapeHtml(r)}</li>`)
    .join("");

  const labelText =
    label === "credential_theft"
      ? "Credential Theft Attempt"
      : label === "scam_form"
        ? "Scam / Impersonation Email"
        : label === "suspicious_link"
          ? "Suspicious Link Detected"
          : label === "data_leakage"
            ? "Sensitive Data at Risk"
            : "Potential Scam Detected";

  const banner = document.createElement("div");
  banner.id = bannerId;
  banner.className = `scamshield-email-banner scamshield-email-banner--${scoreLevel}`;
  banner.setAttribute("role", "alert");
  banner.innerHTML = `
    <div class="scamshield-email-banner-header">
      <span class="scamshield-email-banner-icon">🛡️</span>
      <span class="scamshield-email-banner-title">ScamShield — ${escapeHtml(labelText)}</span>
      <span class="scamshield-email-banner-score">Risk: ${score}/100</span>
      <button class="scamshield-email-banner-dismiss" aria-label="Dismiss ScamShield warning" data-banner-id="${bannerId}">✕</button>
    </div>
    <div class="scamshield-email-banner-reasons">
      <ul>${reasonsHtml}</ul>
    </div>
    <div class="scamshield-email-banner-footer">
      <span class="scamshield-email-banner-footer-label">ScamShield AI Email Protection</span>
    </div>
  `;

  // Dismiss button
  banner.querySelector(".scamshield-email-banner-dismiss")?.addEventListener("click", () => {
    banner.remove();
  });

  // Insert before the email body
  targetEl.insertAdjacentElement("beforebegin", banner);
}

/**
 * Shows a full-screen warning popup when the user clicks a suspicious email link.
 * Returns a Promise that resolves to true (user proceeds) or false (user goes back).
 */
function showLinkWarning(url: string, reasons: string[]): Promise<boolean> {
  ensureEmailStyles();

  return new Promise((resolve) => {
    const backdrop = document.createElement("div");
    backdrop.className = "scamshield-link-warning-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");

    const reasonsHtml = reasons
      .slice(0, 5)
      .map(
        (r) =>
          `<div class="scamshield-link-warning-reason">
            <span class="scamshield-link-warning-reason-dot"></span>
            <span>${escapeHtml(r)}</span>
          </div>`,
      )
      .join("");

    backdrop.innerHTML = `
      <div class="scamshield-link-warning-card">
        <div class="scamshield-link-warning-title">
          🛡️ ScamShield — Suspicious Link
        </div>
        <div class="scamshield-link-warning-url">${escapeHtml(url.slice(0, 120))}${url.length > 120 ? "…" : ""}</div>
        <div class="scamshield-link-warning-reasons">${reasonsHtml}</div>
        <div class="scamshield-link-warning-actions">
          <button class="scamshield-link-warning-btn scamshield-link-warning-btn--proceed">Proceed Anyway</button>
          <button class="scamshield-link-warning-btn scamshield-link-warning-btn--back">Go Back (Recommended)</button>
        </div>
      </div>
    `;

    backdrop.querySelector(".scamshield-link-warning-btn--back")?.addEventListener("click", () => {
      backdrop.remove();
      resolve(false);
    });
    backdrop.querySelector(".scamshield-link-warning-btn--proceed")?.addEventListener("click", () => {
      backdrop.remove();
      resolve(true);
    });
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        backdrop.remove();
        resolve(false);
      }
    });

    document.body.appendChild(backdrop);
  });
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ── Adapter ───────────────────────────────────────────────────────────────────

export class GmailAdapter extends BaseAdapter {
  id = "gmail";

  /** Email adapters use warn-only by default — blocking email sends is too disruptive. */
  readonly isEmailAdapter = true;

  private readingObserver: MutationObserver | null = null;
  private linkHandler: ((e: MouseEvent) => void) | null = null;

  matches(url: string): boolean {
    try {
      const host = new URL(url).hostname;
      return host === "mail.google.com";
    } catch {
      return false;
    }
  }

  // ── Compose input (standard adapter) ──────────────────────────────────────

  findInputElement(): HTMLElement | null {
    return (
      document.querySelector<HTMLElement>(
        'div[aria-label="Message Body"][contenteditable="true"]',
      ) ??
      document.querySelector<HTMLElement>('div[g_editable="true"]') ??
      document.querySelector<HTMLElement>(".Am.Al.editable") ??
      document.querySelector<HTMLElement>('[contenteditable="true"][class*="Am"]') ??
      null
    );
  }

  findSendButton(): HTMLElement | null {
    return (
      document.querySelector<HTMLElement>('div[data-tooltip*="Send"]') ??
      document.querySelector<HTMLElement>('[aria-label*="Send"][role="button"]') ??
      document.querySelector<HTMLElement>('[data-tooltip="Send ⌘Enter"]') ??
      document.querySelector<HTMLElement>('[data-tooltip="Send"]') ??
      document.querySelector<HTMLElement>('.T-I.J-J5-Ji.aoO') ??
      null
    );
  }

  extractText(input: HTMLElement): string {
    return input.innerText ?? input.textContent ?? "";
  }

  setInputText(text: string): void {
    const input = this.findInputElement();
    if (!input) return;
    input.focus();
    document.execCommand("selectAll", false, undefined);
    document.execCommand("insertText", false, text);
  }

  // ── Install hooks (compose + reading) ─────────────────────────────────────

  installHooks(ctx: AdapterContext): void {
    // Standard compose protection (key/click intercept)
    super.installHooks(ctx);

    // Paste tracking
    const trackPaste = () => ctx.onPaste?.();
    const input = this.findInputElement();
    if (input) {
      input.addEventListener("paste", trackPaste);
    }

    // ── Reading mode: scan emails when opened ────────────────────────────
    this.startReadingScanner();

    // ── Link interception in email bodies ────────────────────────────────
    this.installLinkInterceptor();
  }

  destroy(): void {
    super.destroy();
    this.readingObserver?.disconnect();
    this.readingObserver = null;
    if (this.linkHandler) {
      document.removeEventListener("click", this.linkHandler, { capture: true });
      this.linkHandler = null;
    }
  }

  // ── Reading scanner ───────────────────────────────────────────────────────

  private startReadingScanner(): void {
    // Scan immediately in case an email is already open
    this.tryScanOpenEmail();

    // Watch for DOM changes — Gmail is an SPA, emails open dynamically
    this.readingObserver = new MutationObserver(() => {
      this.tryScanOpenEmail();
    });

    this.readingObserver.observe(document.body, {
      subtree: true,
      childList: true,
    });
  }

  private tryScanOpenEmail(): void {
    // Delegate to async impl so we can await queryMLService
    void this.tryScanOpenEmailAsync();
  }

  private async tryScanOpenEmailAsync(): Promise<void> {
    const bodyEl =
      document.querySelector<HTMLElement>(".ii.gt .a3s.aiL") ??
      document.querySelector<HTMLElement>(".ii.gt");
    if (!bodyEl) return;

    // Avoid scanning the same email twice
    if (bodyEl.hasAttribute(SCANNED_ATTR)) return;
    bodyEl.setAttribute(SCANNED_ATTR, "1");

    const content = extractEmailContent();
    if (!content) return;

    const { subject, body, links } = content;
    if (!subject && !body) return;

    // ── Local signals (always run — no network dependency) ─────────────────
    const hostname = window.location.hostname;
    const urgencyPhrases = detectUrgencySignals(subject, body);
    const brandImpersonation = detectBrandImpersonation(body, subject, hostname);

    // Analyse links for suspicious domains (local, synchronous)
    const suspiciousLinks: string[] = [];
    for (const link of links.slice(0, 20)) {
      try {
        const signals = analyzeDomain(link);
        if (
          signals.isHttpOnly ||
          (signals.typoSquatTarget !== null && signals.typoSquatDistance <= 2) ||
          signals.isIPAddress ||
          signals.hasSubdomainOfBrand ||
          signals.hasAtSymbol
        ) {
          suspiciousLinks.push(link);
        }
      } catch {
        // skip un-parseable links
      }
    }

    const reasons: string[] = [];
    if (urgencyPhrases.length > 0) {
      reasons.push(`Urgency language detected: "${urgencyPhrases[0]}"`);
    }
    if (brandImpersonation) {
      reasons.push(`Email mentions '${brandImpersonation}' — check the sender's actual domain`);
    }
    if (suspiciousLinks.length > 0) {
      reasons.push(`${suspiciousLinks.length} suspicious link(s) detected in this email`);
    }

    if (reasons.length === 0) return;

    // ── Local AI classifier (primary scorer — always works offline) ──────────
    let aiResult = classifyActionRisk({
      destinationUrl: suspiciousLinks[0] ?? `https://${hostname}`,
      pageTitle: subject,
      pageTextSnippet: body.slice(0, 500),
      formLabels: [],
      detectedCategories: [],
      matchCount: 0,
      userAction: "link_click",
      behaviorSignals: {},
    });

    // ── Optional ML enhancement (fires in parallel; gracefully skipped if backend is down) ──
    const candidates = links.slice(0, 5);
    if (candidates.length > 0) {
      const mlResults = await Promise.all(candidates.map((url) => queryMLService(url, mlTransport)));
      const bestML = mlResults.reduce<(typeof mlResults)[number]>((top, r) => {
        if (!r) return top;
        if (!top) return r;
        return r.score > top.score ? r : top;
      }, null);
      if (bestML) {
        aiResult = mergeWithMLResult(aiResult, bestML);
      }
    }

    // Only show banner if risk is meaningful
    if (aiResult.score <= 30 && reasons.length < 2) return;

    // Find a good injection point — above the email body
    const threadEl =
      document.querySelector<HTMLElement>(".adn.ads") ??
      document.querySelector<HTMLElement>(".nH.if") ??
      bodyEl.parentElement ??
      bodyEl;

    injectEmailBanner(
      threadEl,
      aiResult.score,
      aiResult.label,
      [...reasons, ...aiResult.explanation.slice(0, 2)],
    );
  }

  // ── Link interceptor ──────────────────────────────────────────────────────

  private installLinkInterceptor(): void {
    this.linkHandler = async (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;

      const href = anchor.href;
      if (!href || !href.startsWith("http")) return;

      // Only intercept links inside email content areas
      const inEmailBody =
        anchor.closest(".ii.gt") !== null ||
        anchor.closest(".a3s") !== null ||
        anchor.closest("[data-message-id]") !== null;
      if (!inEmailBody) return;

      // Fast domain analysis — synchronous, no network
      const signals = analyzeDomain(href);
      const isSuspicious =
        signals.isHttpOnly ||
        (signals.typoSquatTarget !== null && signals.typoSquatDistance <= 2) ||
        signals.isIPAddress ||
        signals.hasSubdomainOfBrand ||
        signals.hasAtSymbol ||
        signals.hasSuspiciousPath;

      if (!isSuspicious) return;

      e.preventDefault();
      e.stopImmediatePropagation();

      // Use local classifier as primary; optionally enhance with ML result
      let aiResult = classifyActionRisk({
        destinationUrl: href,
        pageTitle: document.title,
        pageTextSnippet: "",
        formLabels: [],
        detectedCategories: [],
        matchCount: 0,
        userAction: "link_click",
        behaviorSignals: {},
      });
      const mlResult = await queryMLService(href, mlTransport);
      if (mlResult) {
        aiResult = mergeWithMLResult(aiResult, mlResult);
      }

      const proceed = await showLinkWarning(href, aiResult.explanation);
      if (proceed) {
        window.open(href, "_blank", "noopener,noreferrer");
      }
    };

    document.addEventListener("click", this.linkHandler, { capture: true });
  }
}
