/**
 * ScamShield — Gmail Adapter
 *
 * Provides two layers of protection on mail.google.com:
 *
 * 1. Compose protection (standard BaseAdapter)
 *    Intercepts email sends and scans the body for sensitive data before
 *    the user clicks Send.
 *
 * 2. Reading protection (modal email scanner)
 *    When the user opens an email, ScamShield scans the subject and body
 *    for urgency language, brand impersonation, and suspicious links.
 *    If risk is detected, a full-screen modal is shown requiring the user
 *    to acknowledge the threat before continuing to read.
 *    Suspicious link clicks are intercepted and require explicit confirmation.
 */

import { BaseAdapter } from "./base";
import type { AdapterContext } from "@scamshield/shared-types";
import { classifyActionRisk, detectUrgencySignals, detectBrandImpersonation, analyzeDomain, queryMLService, mergeWithMLResult } from "@scamshield/ai-engine";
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

// ── Email reading scanner ─────────────────────────────────────────────────────

const SCANNED_ATTR = "data-scamshield-scanned";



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

    // Only show modal if risk is meaningful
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
