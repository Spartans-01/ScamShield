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
 * 2. Reading protection (modal email scanner)
 *    Scans opened emails for urgency language, brand impersonation, and
 *    suspicious links. Shows a full-screen modal when risk is detected,
 *    requiring the user to acknowledge before reading. Intercepts clicks
 *    on suspicious links with a confirmation modal.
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
import { showEmailScanModal, showLinkWarningModal } from "../overlay/email-modal";

/** Proxy ML calls through background to avoid mixed-content blocking on HTTPS pages. */
async function mlTransport(url: string): Promise<MLServiceResponse | null> {
  try {
    const res = await chrome.runtime.sendMessage({ type: "ML_PREDICT", url });
    return (res?.result as MLServiceResponse) ?? null;
  } catch {
    return null;
  }
}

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

  // Body: OWA classic — direct selectors; new Outlook — same-origin iframe
  // Exclude [contenteditable] so the compose window is never mistaken for the reading pane.
  let bodyEl: HTMLElement | null =
    document.querySelector<HTMLElement>('[aria-label="Message body"]:not([contenteditable])') ??
    document.querySelector<HTMLElement>(".customScrollBar .ReadingPaneContents") ??
    document.querySelector<HTMLElement>('[data-unique-id="MessageContent"]') ??
    document.querySelector<HTMLElement>(".allowTextSelection:not([contenteditable])") ??
    null;

  // New Outlook (2024+): reading pane body lives in a same-origin iframe.
  if (!bodyEl) {
    for (const frame of Array.from(document.querySelectorAll<HTMLIFrameElement>("iframe"))) {
      try {
        const fb = frame.contentDocument?.body;
        if (fb && fb.innerText?.trim().length > 50) {
          bodyEl = fb;
          break;
        }
      } catch {
        // cross-origin iframe — skip
      }
    }
  }

  if (!bodyEl) return null;

  const body = bodyEl.innerText?.slice(0, 2000) ?? "";
  const links = Array.from(bodyEl.querySelectorAll<HTMLAnchorElement>("a[href]"))
    .map((a) => a.href)
    .filter((href) => href.startsWith("http"));

  return { subject, body, links };
}

// ── Adapter ───────────────────────────────────────────────────────────────────

export class OutlookAdapter extends BaseAdapter {
  id = "outlook";

  /** Email adapters use warn-only by default. */
  readonly isEmailAdapter = true;

  private readingObserver: MutationObserver | null = null;
  private linkHandler: ((e: MouseEvent) => void) | null = null;
  /** Fingerprint of the last scanned email — prevents re-scanning the same email when Outlook reuses DOM elements during SPA navigation. */
  private lastScannedFingerprint: string | null = null;
  /** Debounce timer for the MutationObserver. */
  private scanTimer: ReturnType<typeof setTimeout> | null = null;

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
    if (this.scanTimer) clearTimeout(this.scanTimer);
    this.scanTimer = null;
    this.readingObserver?.disconnect();
    this.readingObserver = null;
    if (this.linkHandler) {
      document.removeEventListener("click", this.linkHandler, { capture: true });
      this.linkHandler = null;
    }
  }

  // ── Reading scanner ───────────────────────────────────────────────────────

  private startReadingScanner(): void {
    // Only run the reading scanner in the top-level frame.
    // With all_frames:true the content script also runs in Outlook's compose/body
    // iframes — those should not re-trigger the reading scanner.
    if (window !== window.top) return;

    this.tryScanOpenEmail();

    this.readingObserver = new MutationObserver(() => {
      // Debounce: Outlook SPA fires many mutations on each email open.
      if (this.scanTimer) clearTimeout(this.scanTimer);
      this.scanTimer = setTimeout(() => this.tryScanOpenEmail(), 150);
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
    // Confirm that a reading pane (or same-origin iframe) is present before paying
    // the cost of full content extraction.
    const hasBody =
      document.querySelector('[aria-label="Message body"]:not([contenteditable])') !== null ||
      document.querySelector(".ReadingPaneContents") !== null ||
      document.querySelector('[data-unique-id="MessageContent"]') !== null ||
      Array.from(document.querySelectorAll<HTMLIFrameElement>("iframe")).some((f) => {
        try { return (f.contentDocument?.body?.innerText?.trim().length ?? 0) > 50; }
        catch { return false; }
      });
    if (!hasBody) return;

    const content = extractOutlookEmailContent();
    if (!content) return;

    const { subject, body, links } = content;
    if (!subject && !body) return;

    // Deduplicate: Outlook SPA reuses reading-pane DOM elements across navigation.
    // Compare a content fingerprint instead of stamping a DOM attribute.
    const fingerprint = `${subject}::${body.slice(0, 100)}`;
    if (fingerprint === this.lastScannedFingerprint) return;
    this.lastScannedFingerprint = fingerprint;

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

    // ── Full backend scan: ML + WHOIS domain intel + URL reputation (parallel) ────
    if (links.length > 0) {
      try {
        const res = await chrome.runtime.sendMessage({
          type: "EMAIL_SCAN_LINKS",
          urls: links.slice(0, 10),
        });
        const analyses = (res?.results ?? []) as Array<{
          url: string;
          isSuspicious: boolean;
          overallScore: number;
          mlRiskLevel: string;
          isKnownMalicious: boolean;
          safeBrowsingThreats: string[];
          reasons: string[];
        }>;
        for (const a of analyses.filter((x) => x.isSuspicious)) {
          if (a.isKnownMalicious && a.safeBrowsingThreats.length) {
            reasons.unshift(`Google Safe Browsing: ${a.safeBrowsingThreats.join(", ")}`);
          }
          for (const r of a.reasons.slice(0, 2)) {
            if (!reasons.includes(r)) reasons.push(r);
          }
          if (!suspiciousLinks.includes(a.url)) suspiciousLinks.push(a.url);
        }
        const topAnalysis = analyses.reduce<typeof analyses[0] | null>(
          (best, a) => (!best || a.overallScore > best.overallScore ? a : best),
          null,
        );
        if (topAnalysis && topAnalysis.overallScore > aiResult.score) {
          aiResult = mergeWithMLResult(aiResult, {
            score: topAnalysis.overallScore,
            label: topAnalysis.mlRiskLevel === "dangerous" ? "credential_theft" : "suspicious_link",
            confidence: topAnalysis.overallScore / 100,
            explanation: topAnalysis.reasons.slice(0, 2),
          });
        }
      } catch {
        // Backend unavailable — fall back to local ML only
        const candidates = links.slice(0, 5);
        const mlResults = await Promise.all(
          candidates.map((url) => queryMLService(url, mlTransport)),
        );
        const bestML = mlResults.reduce<(typeof mlResults)[number]>((top, r) => {
          if (!r) return top;
          if (!top) return r;
          return r.score > top.score ? r : top;
        }, null);
        if (bestML) aiResult = mergeWithMLResult(aiResult, bestML);
      }
    }

    if (aiResult.score <= 30 && reasons.length < 2) return;

    // Show professional scan modal — user must acknowledge before reading
    void showEmailScanModal({
      subject,
      score: aiResult.score,
      label: aiResult.label,
      reasons: [...reasons, ...aiResult.explanation.slice(0, 2)],
      suspiciousLinks: suspiciousLinks.slice(0, 4),
    });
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
        window !== window.top || // inside email body iframe every link is an email link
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

      // Use local classifier as base; enhance with full backend scan (3 s cap for responsiveness)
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
      try {
        const scanRes = await Promise.race([
          chrome.runtime.sendMessage({ type: "EMAIL_SCAN_LINKS", urls: [href] }),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000)),
        ]);
        const first = (scanRes?.results?.[0]) as {
          overallScore: number;
          mlRiskLevel: string;
          reasons: string[];
          isKnownMalicious: boolean;
          safeBrowsingThreats: string[];
        } | undefined;
        if (first && first.overallScore > 0) {
          aiResult = mergeWithMLResult(aiResult, {
            score: first.overallScore,
            label: first.mlRiskLevel === "dangerous" ? "credential_theft" : "suspicious_link",
            confidence: first.overallScore / 100,
            explanation: first.reasons.slice(0, 3),
          });
        }
      } catch {
        const mlResult = await queryMLService(href, mlTransport);
        if (mlResult) aiResult = mergeWithMLResult(aiResult, mlResult);
      }

      const proceed = await showLinkWarningModal({
        url: href,
        reasons: aiResult.explanation,
        score: aiResult.score,
      });
      if (proceed) {
        window.open(href, "_blank", "noopener,noreferrer");
      }
    };

    document.addEventListener("click", this.linkHandler, { capture: true });
  }
}
