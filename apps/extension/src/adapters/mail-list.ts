/**
 * Flags emails in the inbox list, before anyone opens them.
 *
 * Only the sender and the subject are read, and every check runs on this device.
 * One sign alone is not enough: a flag needs two, so newsletters stay quiet.
 */
import {
  analyzeDomain,
  detectBrandImpersonation,
  detectUrgencySignals,
} from "@scamshield/ai-engine";
import { t } from "../i18n";
import { hasRiskyEnding } from "../intelligence/endings";
import { guard } from "../ui/icons";
import { brandName } from "./mail-scan";

const MAX_ROWS = 100;
const WAIT_MS = 200;

export interface MailRow {
  element: Element;
  /** The flag is placed in front of this element. */
  before: Element;
  sender: string;
  senderDomain: string | undefined;
  subject: string;
}

/** What is suspicious about an email that has not been opened yet. */
export function rowSigns(row: Omit<MailRow, "element" | "before">): string[] {
  const { sender, senderDomain, subject } = row;
  if (!senderDomain) return [];

  const signs: string[] = [];
  const brand = detectBrandImpersonation(subject, sender, senderDomain);
  if (brand) {
    signs.push(
      `${t("sig_brand", [brandName(brand)])}. ${t("sig_brand_sender", [senderDomain])}`,
    );
  }
  const address = analyzeDomain(`https://${senderDomain}`);
  if (address.typoSquatTarget !== null && address.typoSquatDistance <= 2) {
    signs.push(t("sig_lookalike", [brandName(address.typoSquatTarget)]));
  } else if (address.hasSubdomainOfBrand) {
    signs.push(t("sig_borrowed"));
  }
  if (detectUrgencySignals(subject, "").length > 0) {
    signs.push(t("sig_pressure"));
  }
  if (hasRiskyEnding(senderDomain)) {
    signs.push(t("why_ending", [`.${senderDomain.split(".").pop()}`]));
  }
  return signs.length >= 2 ? signs : [];
}

function createFlag(signs: string[]): HTMLElement {
  const flag = document.createElement("span");
  flag.dataset.scamshieldFlag = "";
  flag.title = signs.join("\n");
  flag.style.cssText =
    "all: initial; display: inline-block; flex: none; margin-right: 8px; vertical-align: middle; cursor: inherit;";
  const root = flag.attachShadow({ mode: "closed" });
  root.innerHTML = `<style>
    span { display: flex; align-items: center; gap: 4px; height: 20px; padding: 0 8px 0 5px; border-radius: 99px; background: #dc423d; color: #fff; font: 600 12px/1 "ScamShield Sans", "Segoe UI", system-ui, sans-serif; white-space: nowrap; }
    .guard-body { fill: #fff; }
    .guard-eyes { fill: #dc423d; }
  </style><span>${guard(13)}${t("list_flag")}</span>`;
  return flag;
}

/** Checks the rows now and after every change of the list. Returns a function that stops it. */
export function watchMailList(readRows: () => MailRow[]): () => void {
  const checked = new WeakMap<Element, string>();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const check = (): void => {
    for (const row of readRows().slice(0, MAX_ROWS)) {
      // Mail apps reuse a row for another email, so the content decides.
      const content = `${row.senderDomain}|${row.sender}|${row.subject}`;
      if (checked.get(row.element) === content) continue;
      checked.set(row.element, content);

      row.element.querySelector("[data-scamshield-flag]")?.remove();
      const signs = rowSigns(row);
      if (signs.length > 0) row.before.before(createFlag(signs));
    }
  };

  const observer = new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(check, WAIT_MS);
  });
  observer.observe(document.body, { subtree: true, childList: true });
  check();

  return () => {
    observer.disconnect();
    clearTimeout(timer);
  };
}
