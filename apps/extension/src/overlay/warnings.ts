/**
 * Warnings about something suspicious on the page: an email that looks like a
 * scam, a link that is not what it says, or a page that asks for private details.
 */
import { t } from "../i18n";
import { icon, type IconName } from "../ui/icons";
import { showDialog, esc } from "../ui/shell";
import type { RiskAssessment } from "../intelligence/risk-classifier";

/** One reason for a warning, ready to be shown. */
export interface Signal {
  icon: IconName;
  title: string;
  detail?: string;
}

const MAX_SIGNALS = 4;
const HIGH_RISK = 70;

function signalList(signals: Signal[]): string {
  return `<ul class="signals">${signals
    .slice(0, MAX_SIGNALS)
    .map(
      (s) =>
        `<li><span class="tile">${icon(s.icon, 18)}</span><div><b>${esc(s.title)}</b>${s.detail ? `<small>${esc(s.detail)}</small>` : ""}</div></li>`,
    )
    .join("")}</ul>`;
}

/** Country endings with a second part, such as .co.za. */
const SECOND_LEVEL = /^(co|com|org|net|gov|ac|edu)$/;

/** Shows an address with the part that decides where it goes marked. */
function address(url: string, big = false): string {
  let parts: [string, string, string];
  try {
    const { protocol, username, hostname, port, pathname } = new URL(url);
    const labels = hostname.split(".");
    const isIp = /^[\d.]+$|:/.test(hostname);
    const keep = isIp
      ? labels.length
      : SECOND_LEVEL.test(labels[labels.length - 2] ?? "")
        ? 3
        : 2;
    const before = labels.slice(0, -keep);
    const path = pathname === "/" ? "" : pathname;
    parts = [
      `${protocol}//${username ? `${username}@` : ""}${before.length ? `${before.join(".")}.` : ""}`,
      labels.slice(-keep).join(".") + (port ? `:${port}` : ""),
      path.length > 34 ? `${path.slice(0, 33)}…` : path,
    ];
  } catch {
    parts = ["", url.slice(0, 80), ""];
  }
  return `<code class="address${big ? " address--big" : ""}">${esc(parts[0])}<mark>${esc(parts[1])}</mark>${esc(parts[2])}</code>`;
}

/** Resolves to true when the person chooses to go on, and to false in every other case. */
function ask(options: {
  id: string;
  serious: boolean;
  title: string;
  subtitle: string;
  score: number;
  content: string;
  stay: string;
  /** Left out when going on is not possible. */
  proceed?: string;
  foot?: string;
}): Promise<boolean> {
  return new Promise((resolve) => {
    const dialog = showDialog({
      id: options.id,
      tone: options.serious ? "stop" : "warn",
      title: options.title,
      subtitle: options.subtitle,
      score: Math.min(100, Math.round(options.score)),
      scoreLabel: t("score_label"),
      body: `
        <section class="view">${options.content}</section>
        <div class="actions">
          <button class="btn btn--main" id="stay">${esc(options.stay)}</button>
          ${options.proceed ? `<button class="btn btn--quiet btn--wide" id="proceed">${esc(options.proceed)}</button>` : ""}
        </div>
        <p class="foot">${icon("lock", 13)}${esc(options.foot ?? t("checked_mail"))}</p>`,
      onDismiss: () => resolve(false),
    });
    const answer = (selector: string, value: boolean) =>
      dialog.on(selector, () => {
        dialog.close();
        resolve(value);
      });
    answer("#stay", false);
    answer("#proceed", true);
  });
}

/** Opens over an email that shows signs of a scam, before it is read. */
export async function showEmailWarning(mail: {
  subject: string;
  score: number;
  signals: Signal[];
  link?: string;
}): Promise<void> {
  const serious = mail.score >= HIGH_RISK;
  const read = await ask({
    id: "scamshield-mail",
    serious,
    title: t(serious ? "mail_title_high" : "mail_title"),
    subtitle: t("mail_sub"),
    score: mail.score,
    content: `
      ${mail.subject ? `<p class="quote">${esc(mail.subject.slice(0, 120))}</p>` : ""}
      ${signalList(mail.signals)}
      ${mail.link ? `${address(mail.link)}<p class="hint">${esc(t("mail_link_hint"))}</p>` : ""}`,
    stay: t("btn_inbox"),
    proceed: t("btn_read_anyway"),
  });
  if (!read) window.history.back();
}

/** Opens when a suspicious link is clicked, instead of the link itself. */
export function showLinkWarning(link: {
  url: string;
  score: number;
  signals: Signal[];
}): Promise<boolean> {
  const serious = link.score >= HIGH_RISK;
  return ask({
    id: "scamshield-link",
    serious,
    title: t(serious ? "link_title_high" : "link_title"),
    subtitle: t("link_sub"),
    score: link.score,
    content: `${address(link.url, true)}${signalList(link.signals)}`,
    stay: t("btn_stay"),
    proceed: t("btn_open_anyway"),
  });
}

const REASON_ICONS: Record<string, IconName> = {
  "very-new-domain": "clock",
  "new-domain": "clock",
  "brand-impersonation": "mask",
  homoglyph: "mask",
  "urgency-manipulation": "clock",
  "urgency-phrase": "clock",
  "no-https": "unlock",
  "password-on-new-domain": "key",
  "payment-on-suspicious-domain": "card",
};

/** Opens when a risky page is about to receive a form, or to be left through a link. */
export async function showPageWarning(
  risk: RiskAssessment,
  onProceed: () => void,
): Promise<void> {
  const proceed = await ask({
    id: "scamshield-page",
    serious: risk.shouldBlock,
    title: t(risk.shouldBlock ? "page_title_high" : "page_title"),
    subtitle: t("page_sub"),
    score: risk.score,
    content: signalList(
      risk.reasons.map((r) => ({
        icon: REASON_ICONS[r.code] ?? "alert",
        title: r.label,
      })),
    ),
    stay: t("btn_leave_page"),
    proceed: risk.shouldBlock ? undefined : t("btn_continue_anyway"),
    foot: t("page_foot"),
  });
  if (proceed) onProceed();
  else window.history.back();
}
