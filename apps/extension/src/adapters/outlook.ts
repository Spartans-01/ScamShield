/**
 * ScamShield — Outlook Adapter
 *
 * Provides three layers of protection across Outlook web clients:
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
 *
 * 3. Inbox list (mail-list)
 *    Emails that look like a scam carry a flag before anyone opens them.
 */

import { BaseAdapter } from "./base";
import type { AdapterContext } from "@scamshield/shared-types";
import {
  checkEmail,
  domainOf,
  needsLinkCheck,
  openCheckedLink,
  type MailContent,
} from "./mail-scan";
import { watchMailList, type MailRow } from "./mail-list";

// ── Email content extraction ──────────────────────────────────────────────────

function extractOutlookEmailContent(): MailContent | null {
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

  // The header of the open email shows "Name<someone@example.com>"
  const from = document.querySelector<HTMLElement>('[aria-label^="From:"], .OZZZK');
  const senderDomain = domainOf(from?.getAttribute("aria-label") ?? from?.innerText);

  return { subject, body, links, senderDomain };
}

/** The emails of the inbox list. Outlook keeps the address in the title of the sender. */
function readRows(): MailRow[] {
  return Array.from(
    document.querySelectorAll<HTMLElement>('[role="option"]'),
  ).flatMap((element) => {
    const from = element.querySelector<HTMLElement>('[title*="@"]');
    const sender = from?.innerText.trim();
    if (!from || !sender) return [];
    // The subject is the line below the sender
    const lines = element.innerText.split("\n").map((line) => line.trim());
    const below = lines.slice(lines.indexOf(sender) + 1);
    return {
      element,
      before: from,
      sender,
      senderDomain: domainOf(from.title),
      subject: below.find((line) => line.length > 0) ?? "",
    };
  });
}

// ── Adapter ───────────────────────────────────────────────────────────────────

export class OutlookAdapter extends BaseAdapter {
  id = "outlook";

  /** Email adapters use warn-only by default. */
  readonly isEmailAdapter = true;

  private readingObserver: MutationObserver | null = null;
  private linkHandler: ((e: MouseEvent) => void) | null = null;
  private stopList: (() => void) | null = null;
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
    if (window === window.top) this.stopList = watchMailList(readRows);
    this.installLinkInterceptor();
  }

  destroy(): void {
    super.destroy();
    if (this.scanTimer) clearTimeout(this.scanTimer);
    this.scanTimer = null;
    this.readingObserver?.disconnect();
    this.readingObserver = null;
    this.stopList?.();
    this.stopList = null;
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

    const { subject, body } = content;
    if (!subject && !body) return;

    // Deduplicate: Outlook SPA reuses reading-pane DOM elements across navigation.
    // Compare a content fingerprint instead of stamping a DOM attribute.
    const fingerprint = `${subject}::${body.slice(0, 100)}`;
    if (fingerprint === this.lastScannedFingerprint) return;
    this.lastScannedFingerprint = fingerprint;

    void checkEmail(content);
  }

  // ── Link interceptor ──────────────────────────────────────────────────────

  private installLinkInterceptor(): void {
    this.linkHandler = (e: MouseEvent) => {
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

      if (!needsLinkCheck(href)) return;

      e.preventDefault();
      e.stopImmediatePropagation();
      void openCheckedLink(href);
    };

    document.addEventListener("click", this.linkHandler, { capture: true });
  }
}
