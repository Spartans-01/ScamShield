/**
 * ScamShield — Outlook Adapter
 *
 * Provides two layers of protection across Outlook web clients:
 *  - outlook.live.com
 *  - outlook.office.com
 *  - outlook.office365.com
 *
 * 1. Compose protection (standard BaseAdapter)
 *    Intercepts email sends and scans the body for sensitive data.
 *
 * 2. Reading protection (passive email scanner)
 *    Scans opened emails for urgency language, brand impersonation, and
 *    suspicious links. Injects a non-blocking warning banner when risk is
 *    detected. Intercepts clicks on suspicious links.
 */

import { BaseAdapter } from "./base";
import type { AdapterContext } from "@scamshield/shared-types";
import {
  classifyActionRisk,
  detectUrgencySignals,
  detectBrandImpersonation,
  analyzeDomain,
  queryMLService,
  mergeWithMLResult,
} from "@scamshield/ai-engine";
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

// ── Reuse the same CSS / helpers as the Gmail adapter ────────────────────────
// (We declare minimal inline styles to avoid importing from gmail.ts)

const EMAIL_BANNER_CSS = `
.scamshield-owa-banner {
  all: initial;
  display: block !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif !important;
  margin: 0 0 12px 0 !important;
  border-radius: 10px !important;
  overflow: hidden !important;
  box-shadow: 0 2px 12px rgba(0,0,0,0.18) !important;
  animation: ss-owa-slide 0.28s cubic-bezier(0.22,1,0.36,1) !important;
}
@keyframes ss-owa-slide {
  from { opacity: 0; transform: translateY(-8px); }
  to   { opacity: 1; transform: translateY(0); }
}
.scamshield-owa-banner--high, .scamshield-owa-banner--critical {
  border: 1.5px solid #f87171 !important;
  background: #1a0a0a !important;
}
.scamshield-owa-banner--medium {
  border: 1.5px solid #fb923c !important;
  background: #1a0f06 !important;
}
.scamshield-owa-banner-header {
  display: flex !important;
  align-items: center !important;
  gap: 10px !important;
  padding: 10px 14px !important;
  background: rgba(255,255,255,0.04) !important;
}
.scamshield-owa-banner-icon { font-size: 18px !important; flex-shrink: 0 !important; }
.scamshield-owa-banner-title {
  flex: 1 !important;
  font-size: 13px !important;
  font-weight: 600 !important;
  color: #f87171 !important;
}
.scamshield-owa-banner-score {
  font-size: 11px !important;
  color: rgba(255,255,255,0.55) !important;
}
.scamshield-owa-banner-dismiss {
  all: unset !important;
  cursor: pointer !important;
  font-size: 18px !important;
  color: rgba(255,255,255,0.4) !important;
  padding: 2px 4px !important;
  border-radius: 4px !important;
}
.scamshield-owa-banner-dismiss:hover { color: rgba(255,255,255,0.8) !important; }
.scamshield-owa-banner-reasons {
  padding: 8px 14px 10px 42px !important;
  border-top: 1px solid rgba(255,255,255,0.06) !important;
}
.scamshield-owa-banner-reasons ul {
  all: unset !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 4px !important;
  list-style: none !important;
}
.scamshield-owa-banner-reasons li {
  font-size: 12px !important;
  color: rgba(255,255,255,0.72) !important;
  display: flex !important;
  align-items: flex-start !important;
  gap: 6px !important;
}
.scamshield-owa-banner-reasons li::before {
  content: "›" !important;
  color: #f87171 !important;
  font-weight: bold !important;
  flex-shrink: 0 !important;
}
.scamshield-owa-banner-footer {
  padding: 6px 14px 10px 14px !important;
  text-align: right !important;
  font-size: 11px !important;
  color: rgba(255,255,255,0.3) !important;
}

/* ── Outlook link warning ── */
.scamshield-owa-link-backdrop {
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
}
.scamshield-owa-link-card {
  background: #0d0d15 !important;
  border: 1.5px solid #f87171 !important;
  border-radius: 16px !important;
  padding: 24px !important;
  max-width: 420px !important;
  width: calc(100% - 32px) !important;
  box-shadow: 0 8px 40px rgba(0,0,0,0.6) !important;
}
.scamshield-owa-link-title {
  font-size: 16px !important;
  font-weight: 700 !important;
  color: #f87171 !important;
  margin-bottom: 10px !important;
}
.scamshield-owa-link-url {
  font-size: 11px !important;
  color: rgba(255,255,255,0.45) !important;
  word-break: break-all !important;
  margin-bottom: 12px !important;
  font-family: monospace !important;
  background: rgba(255,255,255,0.05) !important;
  padding: 6px 10px !important;
  border-radius: 6px !important;
}
.scamshield-owa-link-reasons { margin-bottom: 16px !important; }
.scamshield-owa-link-reason {
  font-size: 12px !important;
  color: rgba(255,255,255,0.72) !important;
  margin-bottom: 6px !important;
  padding-left: 12px !important;
  position: relative !important;
}
.scamshield-owa-link-reason::before {
  content: "›" !important;
  position: absolute !important;
  left: 0 !important;
  color: #f87171 !important;
}
.scamshield-owa-link-actions {
  display: flex !important;
  gap: 10px !important;
  justify-content: flex-end !important;
}
.scamshield-owa-link-btn {
  all: unset !important;
  cursor: pointer !important;
  padding: 8px 18px !important;
  border-radius: 8px !important;
  font-size: 13px !important;
  font-weight: 600 !important;
}
.scamshield-owa-link-btn--back { background: #f87171 !important; color: #fff !important; }
.scamshield-owa-link-btn--proceed {
  color: rgba(255,255,255,0.4) !important;
  border: 1px solid rgba(255,255,255,0.12) !important;
}
`;

const CSS_ID = "scamshield-owa-styles";

function ensureStyles(): void {
  if (document.getElementById(CSS_ID)) return;
  const style = document.createElement("style");
  style.id = CSS_ID;
  style.textContent = EMAIL_BANNER_CSS;
  document.head.appendChild(style);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const SCANNED_ATTR = "data-scamshield-owa-scanned";
let bannerCounter = 0;

// ── Email content extraction ──────────────────────────────────────────────────

function extractOutlookEmailContent(): {
  subject: string;
  body: string;
  links: string[];
} | null {
  // Subject: reading pane header
  const subjectEl =
    document.querySelector<HTMLElement>('[aria-label*="Subject"]') ??
    document.querySelector<HTMLElement>('div[data-unique-id="subject"]') ??
    document.querySelector<HTMLElement>(".allowTextSelection.customScrollBar h1") ??
    document.querySelector<HTMLElement>("div[class*='subject']");
  const subject = subjectEl?.innerText?.trim() ?? "";

  // Body: Outlook reading pane or popup
  const bodyEl =
    document.querySelector<HTMLElement>('[aria-label="Message body"]') ??
    document.querySelector<HTMLElement>(".customScrollBar .ReadingPaneContents") ??
    document.querySelector<HTMLElement>('[data-unique-id="MessageContent"]') ??
    document.querySelector<HTMLElement>(".allowTextSelection") ??
    null;

  if (!bodyEl) return null;

  const body = bodyEl.innerText?.slice(0, 2000) ?? "";
  const links = Array.from(bodyEl.querySelectorAll<HTMLAnchorElement>("a[href]"))
    .map((a) => a.href)
    .filter((href) => href.startsWith("http"));

  return { subject, body, links };
}

// ── Banner injection ──────────────────────────────────────────────────────────

function injectOutlookBanner(
  targetEl: HTMLElement,
  score: number,
  label: string,
  reasons: string[],
): void {
  ensureStyles();

  const bannerId = `scamshield-owa-banner-${++bannerCounter}`;
  const level = score >= 70 ? "critical" : score >= 45 ? "high" : "medium";

  const labelText =
    label === "credential_theft"
      ? "Credential Theft Attempt"
      : label === "scam_form"
        ? "Scam / Impersonation Email"
        : label === "suspicious_link"
          ? "Suspicious Link Detected"
          : "Potential Scam Detected";

  const reasonsHtml = reasons
    .slice(0, 4)
    .map((r) => `<li>${escapeHtml(r)}</li>`)
    .join("");

  const banner = document.createElement("div");
  banner.id = bannerId;
  banner.className = `scamshield-owa-banner scamshield-owa-banner--${level}`;
  banner.setAttribute("role", "alert");
  banner.innerHTML = `
    <div class="scamshield-owa-banner-header">
      <span class="scamshield-owa-banner-icon">🛡️</span>
      <span class="scamshield-owa-banner-title">ScamShield — ${escapeHtml(labelText)}</span>
      <span class="scamshield-owa-banner-score">Risk: ${score}/100</span>
      <button class="scamshield-owa-banner-dismiss" aria-label="Dismiss" data-id="${bannerId}">✕</button>
    </div>
    <div class="scamshield-owa-banner-reasons"><ul>${reasonsHtml}</ul></div>
    <div class="scamshield-owa-banner-footer">ScamShield AI Email Protection</div>
  `;

  banner.querySelector(".scamshield-owa-banner-dismiss")?.addEventListener("click", () => {
    banner.remove();
  });

  targetEl.insertAdjacentElement("beforebegin", banner);
}

// ── Link warning popup ────────────────────────────────────────────────────────

function showOutlookLinkWarning(url: string, reasons: string[]): Promise<boolean> {
  ensureStyles();

  return new Promise((resolve) => {
    const backdrop = document.createElement("div");
    backdrop.className = "scamshield-owa-link-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");

    const reasonsHtml = reasons
      .slice(0, 5)
      .map((r) => `<div class="scamshield-owa-link-reason">${escapeHtml(r)}</div>`)
      .join("");

    backdrop.innerHTML = `
      <div class="scamshield-owa-link-card">
        <div class="scamshield-owa-link-title">🛡️ ScamShield — Suspicious Link</div>
        <div class="scamshield-owa-link-url">${escapeHtml(url.slice(0, 120))}${url.length > 120 ? "…" : ""}</div>
        <div class="scamshield-owa-link-reasons">${reasonsHtml}</div>
        <div class="scamshield-owa-link-actions">
          <button class="scamshield-owa-link-btn scamshield-owa-link-btn--proceed">Proceed Anyway</button>
          <button class="scamshield-owa-link-btn scamshield-owa-link-btn--back">Go Back (Recommended)</button>
        </div>
      </div>
    `;

    backdrop.querySelector(".scamshield-owa-link-btn--back")?.addEventListener("click", () => {
      backdrop.remove();
      resolve(false);
    });
    backdrop.querySelector(".scamshield-owa-link-btn--proceed")?.addEventListener("click", () => {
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

// ── Adapter ───────────────────────────────────────────────────────────────────

export class OutlookAdapter extends BaseAdapter {
  id = "outlook";

  /** Email adapters use warn-only by default. */
  readonly isEmailAdapter = true;

  private readingObserver: MutationObserver | null = null;
  private linkHandler: ((e: MouseEvent) => void) | null = null;

  matches(url: string): boolean {
    try {
      const host = new URL(url).hostname;
      return (
        host === "outlook.live.com" ||
        host === "outlook.office.com" ||
        host === "outlook.office365.com" ||
        host.endsWith(".outlook.live.com") ||
        host.endsWith(".outlook.office.com") ||
        host.endsWith(".outlook.office365.com")
      );
    } catch {
      return false;
    }
  }

  // ── Compose input ─────────────────────────────────────────────────────────

  findInputElement(): HTMLElement | null {
    return (
      document.querySelector<HTMLElement>('div[aria-label="Message body"][contenteditable="true"]') ??
      document.querySelector<HTMLElement>('div[aria-label="Message Body"][contenteditable="true"]') ??
      document.querySelector<HTMLElement>('[contenteditable="true"][class*="dFCbN"]') ??
      document.querySelector<HTMLElement>('.ms-TextField-field[contenteditable="true"]') ??
      null
    );
  }

  findSendButton(): HTMLElement | null {
    return (
      document.querySelector<HTMLElement>('button[aria-label*="Send"]') ??
      document.querySelector<HTMLElement>('button[title*="Send"]') ??
      document.querySelector<HTMLElement>('[data-icon-name="Send"]')?.closest("button") ??
      document.querySelector<HTMLElement>('[aria-label="Send (Ctrl+Enter)"]') ??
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

  // ── Install hooks ─────────────────────────────────────────────────────────

  installHooks(ctx: AdapterContext): void {
    super.installHooks(ctx);

    // Paste tracking
    const trackPaste = () => ctx.onPaste?.();
    const input = this.findInputElement();
    if (input) {
      input.addEventListener("paste", trackPaste);
    }

    this.startReadingScanner();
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
    this.tryScanOpenEmail();

    this.readingObserver = new MutationObserver(() => {
      this.tryScanOpenEmail();
    });

    this.readingObserver.observe(document.body, {
      subtree: true,
      childList: true,
    });
  }

  private tryScanOpenEmail(): void {
    void this.tryScanOpenEmailAsync();
  }

  private async tryScanOpenEmailAsync(): Promise<void> {
    // Target: Outlook reading pane content area
    const bodyEl =
      document.querySelector<HTMLElement>('[aria-label="Message body"]') ??
      document.querySelector<HTMLElement>(".ReadingPaneContents") ??
      document.querySelector<HTMLElement>('[data-unique-id="MessageContent"]');

    if (!bodyEl) return;
    if (bodyEl.hasAttribute(SCANNED_ATTR)) return;
    bodyEl.setAttribute(SCANNED_ATTR, "1");

    const content = extractOutlookEmailContent();
    if (!content) return;

    const { subject, body, links } = content;
    if (!subject && !body) return;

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
        // ignore
      }
    }

    const reasons: string[] = [];
    if (urgencyPhrases.length > 0) {
      reasons.push(`Urgency language: "${urgencyPhrases[0]}"`);
    }
    if (brandImpersonation) {
      reasons.push(`Email mentions '${brandImpersonation}' — verify the sender domain`);
    }
    if (suspiciousLinks.length > 0) {
      reasons.push(`${suspiciousLinks.length} suspicious link(s) found in this email`);
    }

    if (reasons.length === 0) return;

    // Local AI classifier (primary scorer — always works offline)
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

    // Optional ML enhancement (gracefully skipped if backend is down)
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

    if (aiResult.score <= 30 && reasons.length < 2) return;

    const containerEl =
      document.querySelector<HTMLElement>(".ms-ScrollablePane--contentContainer") ??
      bodyEl.parentElement ??
      bodyEl;

    injectOutlookBanner(
      containerEl,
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

      // Only intercept links in the Outlook reading pane
      const inReadingPane =
        anchor.closest('[aria-label="Message body"]') !== null ||
        anchor.closest(".ReadingPaneContents") !== null ||
        anchor.closest('[data-unique-id="MessageContent"]') !== null;
      if (!inReadingPane) return;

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

      const proceed = await showOutlookLinkWarning(href, aiResult.explanation);
      if (proceed) {
        window.open(href, "_blank", "noopener,noreferrer");
      }
    };

    document.addEventListener("click", this.linkHandler, { capture: true });
  }
}
