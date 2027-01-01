/**
 * ScamShield — Gmail Adapter
 *
 * Provides three layers of protection on mail.google.com:
 *
 * 1. Compose protection (standard BaseAdapter)
 *    Intercepts email sends and scans the body for sensitive data before
 *    the user clicks Send.
 *
 * 2. Reading protection (modal email scanner)
 *    When the user opens an email, ScamShield scans the subject and body
 *    for urgency language, brand impersonation, and suspicious links.
 *    If risk is detected, a warning opens over the email and the user
 *    decides whether to read on.
 *    Suspicious link clicks are intercepted and require explicit confirmation.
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

// ── Email reading scanner ─────────────────────────────────────────────────────

const SCANNED_ATTR = "data-scamshield-scanned";

/**
 * Extracts the text content of the currently open email thread.
 * Gmail wraps email content inside `.ii.gt` or `.a3s.aiL`.
 */
function extractEmailContent(): MailContent | null {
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

  // Gmail keeps the address of the sender next to the name
  const senders = document.querySelectorAll(".gD[email]");
  const senderDomain = domainOf(senders[senders.length - 1]?.getAttribute("email"));

  return { subject, body, links, senderDomain };
}

/** The emails of the inbox list, as Gmail lays them out in a table. */
function readRows(): MailRow[] {
  return Array.from(document.querySelectorAll("tr.zA")).flatMap((element) => {
    const from = element.querySelector(".yW [email]");
    const subject = element.querySelector(".bog");
    const before = element.querySelector(".y6") ?? subject;
    if (!from || !subject || !before) return [];
    return {
      element,
      before,
      sender: from.getAttribute("name") ?? from.textContent ?? "",
      senderDomain: domainOf(from.getAttribute("email")),
      subject: subject.textContent ?? "",
    };
  });
}

// ── Adapter ───────────────────────────────────────────────────────────────────

export class GmailAdapter extends BaseAdapter {
  id = "gmail";

  /** Email adapters use warn-only by default — blocking email sends is too disruptive. */
  readonly isEmailAdapter = true;

  private readingObserver: MutationObserver | null = null;
  private linkHandler: ((e: MouseEvent) => void) | null = null;
  private stopList: (() => void) | null = null;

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

    // ── Inbox list: flag scams before they are opened ────────────────────
    if (window === window.top) this.stopList = watchMailList(readRows);

    // ── Link interception in email bodies ────────────────────────────────
    this.installLinkInterceptor();
  }

  destroy(): void {
    super.destroy();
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
    const bodyEl =
      document.querySelector<HTMLElement>(".ii.gt .a3s.aiL") ??
      document.querySelector<HTMLElement>(".ii.gt");
    if (!bodyEl) return;

    // Avoid scanning the same email twice
    if (bodyEl.hasAttribute(SCANNED_ATTR)) return;
    bodyEl.setAttribute(SCANNED_ATTR, "1");

    const content = extractEmailContent();
    if (content && (content.subject || content.body)) void checkEmail(content);
  }

  // ── Link interceptor ──────────────────────────────────────────────────────

  private installLinkInterceptor(): void {
    this.linkHandler = (e: MouseEvent) => {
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

      // Fast check of the address — synchronous, no network
      if (!needsLinkCheck(href)) return;

      e.preventDefault();
      e.stopImmediatePropagation();
      void openCheckedLink(href);
    };

    document.addEventListener("click", this.linkHandler, { capture: true });
  }
}
