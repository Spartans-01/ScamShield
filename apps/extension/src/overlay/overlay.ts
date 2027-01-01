/**
 * The window that opens when a message with private details is about to be sent.
 *
 * Three views on the same message:
 *  - "message": the text with every detail marked, and its cleaned version
 *  - "replay":  Leak Replay, what would have travelled and where it was stopped
 *  - "why":     how the score adds up and what to do instead
 *
 * Real values are masked before they are drawn, and nothing here is stored.
 */
import type {
  PolicyAction,
  DetectionCategory,
  DetectionMatch,
  RiskLevel,
  RiskSignal,
} from "@scamshield/shared-types";
import { splitMatches, type TextSegment } from "@scamshield/detection-engine";
import { maskValue } from "@scamshield/replay-engine";
import { t } from "../i18n";
import { guard, icon } from "../ui/icons";
import { showDialog, wireTabs, esc, type Dialog } from "../ui/shell";
import {
  KIND_ORDER,
  cleanLabels,
  kindIcon,
  kindLevel,
  kindName,
  kindText,
  riskName,
  toolName,
} from "../ui/details";

export interface OverlayOptions {
  action: PolicyAction;
  /** Id of the site the message was going to, e.g. "chatgpt". */
  toolId: string;
  categories: DetectionCategory[];
  /** Rules of the company that were triggered. */
  reasons: string[];
  /** Message written by the company for this rule. */
  userMessage?: string;
  /** The text the person tried to send. Kept in memory only. */
  originalText: string;
  matches: DetectionMatch[];
  riskScore?: number;
  riskLevel?: RiskLevel;
  riskSignals?: RiskSignal[];
  /** False when the message may not be sent as it is. */
  allowOverride?: boolean;
  onContinue?: () => void;
  onGoBack?: () => void;
  /** Called with the cleaned text, which the person may have edited. */
  onSendRedacted?: (redactedText: string) => void;
}

/** A detail as it is shown: masked value, and the label that replaces it. */
interface Found {
  category: string;
  masked: string;
  label: string;
}

type Head = Parameters<Dialog["setHead"]>[0];

const MAX_PACKETS = 5;

export function showOverlay(options: OverlayOptions): void {
  const stopped = options.action === "block";
  const canOverride = options.allowOverride !== false;
  const tool = toolName(options.toolId);

  const segments = splitMatches(
    options.originalText,
    options.matches,
    cleanLabels(),
  );
  const found = collectFound(segments, options.categories);
  const cleanText = segments.map((s) => s.label ?? s.text).join("");
  const canClean = segments.some((s) => s.match);

  // An email is written in the mail app itself, so only the sending counts there.
  const inMail = options.toolId === "gmail" || options.toolId === "outlook";
  const count = String(found.length);
  const one = inMail ? t("dialog_sub_mail_one") : t("dialog_sub_one", [tool]);
  const many = inMail
    ? t("dialog_sub_mail_many", [count])
    : t("dialog_sub_many", [count, tool]);

  const verdict: Head = {
    tone: stopped ? "stop" : "warn",
    title: t(stopped ? "dialog_stop_title" : "dialog_warn_title"),
    subtitle: found.length === 1 ? one : many,
    score: options.riskScore,
  };
  const cleaned: Head = {
    tone: "ok",
    title: t("dialog_clean_title"),
    subtitle: t("dialog_clean_sub", [tool]),
    score: 0,
  };

  const dialog = showDialog({
    id: "scamshield-dialog",
    ...verdict,
    scoreLabel: riskName(options.riskLevel),
    body: `
      <nav class="tabs" role="tablist">
        ${tab("message", t("tab_message"), true)}${tab("replay", t("tab_replay"))}${tab("why", t("tab_why"))}
      </nav>
      <section class="view" id="message" role="tabpanel" data-mode="original">
        ${messageView(segments, canClean, options.userMessage)}
      </section>
      <section class="view" id="replay" role="tabpanel" hidden></section>
      <section class="view" id="why" role="tabpanel" hidden>${whyView(options)}</section>
      <div class="actions">
        ${canClean ? `<button class="btn btn--main" id="clean">${icon("sparkle", 17)}<span>${esc(t("btn_clean"))}</span></button>` : ""}
        <button class="btn${canClean ? "" : " btn--main"}" id="back">${esc(t("btn_edit_message"))}</button>
        ${
          canOverride
            ? `<button class="btn btn--quiet" id="send">${esc(t("btn_send_anyway"))}</button>`
            : `<span class="locked">${icon("lock", 14)}${esc(t("send_locked"))}</span>`
        }
      </div>
      <p class="foot">${icon("lock", 13)}${esc(t("checked_here"))}</p>`,
    onDismiss: () => options.onGoBack?.(),
  });

  wireTabs(dialog, (view) => {
    // Drawn when it is opened, so the replay plays from the start every time.
    if (view === "replay") playReplay(dialog, found, tool);
  });

  dialog.on("#back", () => {
    dialog.close();
    options.onGoBack?.();
  });
  dialog.on("#send", () => {
    dialog.close();
    options.onContinue?.();
  });

  if (canClean) {
    wireClean(dialog, cleanText, { verdict, cleaned }, (text) =>
      options.onSendRedacted?.(text),
    );
  }
  wireChips(dialog);
}

const tab = (view: string, label: string, selected = false) =>
  `<button role="tab" data-view="${view}" aria-controls="${view}" aria-selected="${selected}">${esc(label)}</button>`;

/** One entry per different value. Without positions only the kinds are known. */
function collectFound(segments: TextSegment[], categories: string[]): Found[] {
  const byLabel = new Map<string, Found>();
  for (const { text, match, label } of segments) {
    if (!match || !label || byLabel.has(label)) continue;
    byLabel.set(label, {
      category: match.category,
      masked: maskValue(text),
      label,
    });
  }
  const found = byLabel.size
    ? [...byLabel.values()]
    : categories.map((category) => ({
        category,
        masked: kindName(category),
        label: category,
      }));
  return found.sort(
    (a, b) => KIND_ORDER.indexOf(a.category) - KIND_ORDER.indexOf(b.category),
  );
}

// ── View 1: the message ─────────────────────────────────────────────────────

function messageView(
  segments: TextSegment[],
  canClean: boolean,
  note?: string,
): string {
  let i = 0;
  const text = segments
    .map((s) => {
      if (!s.match) return esc(s.text);
      const { category } = s.match;
      return (
        `<span class="hit" data-kind="${category}" data-level="${kindLevel(category)}" style="--i:${i++}" title="${esc(kindName(category))}">` +
        `${icon(kindIcon(category), 13)}<span class="real">${esc(maskValue(s.text))}</span><span class="clean">${esc(s.label!.slice(1, -1))}</span></span>`
      );
    })
    .join("");

  const counts = new Map<string, number>();
  for (const { match } of segments) {
    if (match)
      counts.set(match.category, (counts.get(match.category) ?? 0) + 1);
  }
  const chips = [...counts]
    .sort(([a], [b]) => KIND_ORDER.indexOf(a) - KIND_ORDER.indexOf(b))
    .map(
      ([kind, n]) =>
        `<button class="chip" data-kind="${kind}" data-level="${kindLevel(kind)}" aria-pressed="false">${icon(kindIcon(kind), 14)}${esc(kindName(kind))}${n > 1 ? `<i>${n}</i>` : ""}</button>`,
    )
    .join("");

  return `
    <div class="bar">
      <div class="switch" role="group">
        <button data-mode="original" aria-pressed="true">${esc(t("view_original"))}</button>
        ${canClean ? `<button data-mode="clean" aria-pressed="false">${esc(t("view_clean"))}</button>` : ""}
      </div>
      <button class="link-btn" id="edit" hidden>${icon("pencil", 14)}${esc(t("btn_edit_title"))}</button>
    </div>
    <div class="message" id="text">${text}</div>
    <div class="chips">${chips}</div>
    ${note ? `<p class="company-note">${icon("flag", 16)}${esc(note)}</p>` : ""}`;
}

/** Original and cleaned text, editing the cleaned one, and sending it. */
function wireClean(
  dialog: Dialog,
  cleanText: string,
  heads: { verdict: Head; cleaned: Head },
  send: (text: string) => void,
): void {
  const view = dialog.find("#message")!;
  const message = dialog.find("#text")!;
  const edit = dialog.find("#edit")!;
  let editor: HTMLTextAreaElement | null = null;

  const show = (mode: "original" | "clean") => {
    if (mode === "original" && editor) {
      editor.replaceWith(message);
      editor = null;
    }
    view.dataset.mode = mode;
    edit.hidden = mode === "original" || editor !== null;
    for (const el of dialog.all(".switch button")) {
      el.setAttribute("aria-pressed", String(el.dataset.mode === mode));
    }
    dialog.setHead(mode === "clean" ? heads.cleaned : heads.verdict);
    dialog.find("#clean span")!.textContent = t(
      mode === "clean" ? "btn_send_clean" : "btn_clean",
    );
  };

  dialog.on(".switch button", (el) =>
    show(el.dataset.mode as "original" | "clean"),
  );

  dialog.on("#edit", () => {
    editor = document.createElement("textarea");
    editor.className = "message";
    editor.value = cleanText;
    editor.setAttribute("aria-label", t("view_clean"));
    message.replaceWith(editor);
    edit.hidden = true;
    editor.focus();
  });

  dialog.on("#clean", () => {
    // The first press shows the cleaned text, the second one sends it.
    if (view.dataset.mode === "original" || view.hidden) {
      dialog.find("[data-view=message]")!.setAttribute("aria-selected", "true");
      for (const other of dialog.all("[role=tab]:not([data-view=message])")) {
        other.setAttribute("aria-selected", "false");
      }
      for (const other of dialog.all(".view")) other.hidden = other !== view;
      show("clean");
      return;
    }
    const text = editor?.value ?? cleanText;
    dialog.close();
    send(text);
  });
}

/** A chip shows where its kind stands in the text. */
function wireChips(dialog: Dialog): void {
  const text = dialog.find("#text");
  if (!text) return;
  const mark = (kind: string | null) => {
    text.toggleAttribute("data-focus", kind !== null);
    for (const hit of text.querySelectorAll<HTMLElement>(".hit")) {
      hit.classList.toggle("is-focus", hit.dataset.kind === kind);
    }
  };
  let pinned: string | null = null;
  for (const chip of dialog.all(".chip")) {
    chip.addEventListener("mouseenter", () => mark(chip.dataset.kind!));
    chip.addEventListener("mouseleave", () => mark(pinned));
  }
  dialog.on(".chip", (chip) => {
    pinned = pinned === chip.dataset.kind ? null : chip.dataset.kind!;
    for (const other of dialog.all(".chip")) {
      other.setAttribute("aria-pressed", String(other.dataset.kind === pinned));
    }
    mark(pinned);
    const first = text.querySelector<HTMLElement>(".hit.is-focus");
    if (first) text.scrollTop = first.offsetTop - text.offsetTop - 40;
  });
}

// ── View 2: Leak Replay ─────────────────────────────────────────────────────

function playReplay(dialog: Dialog, found: Found[], tool: string): void {
  const packets = found
    .slice(0, MAX_PACKETS)
    .map(
      (f, i) =>
        `<span class="packet" data-level="${kindLevel(f.category)}" style="--i:${i}">${icon(kindIcon(f.category), 15)}</span>`,
    )
    .join("");
  const rows = found
    .map(
      (f, i) => `
      <li style="--i:${Math.min(i, MAX_PACKETS)}">
        <span class="tile" data-level="${kindLevel(f.category)}">${icon(kindIcon(f.category), 16)}</span>
        <div><b>${esc(f.masked)}</b><small>${esc(t(`impact_${f.category}`))}</small></div>
        <span class="tick">${icon("check", 18)}</span>
      </li>`,
    )
    .join("");

  dialog.find("#replay")!.innerHTML = `
    <div class="bar">
      <span><b>${esc(t("replay_caught", [String(found.length)]))}</b> · ${esc(t("replay_reached", [tool]))}</span>
      <button class="link-btn" id="again">${icon("replay", 14)}${esc(t("btn_play_again"))}</button>
    </div>
    <div class="route" style="--n:${found.length}">
      <div class="stop"><span>${icon("user", 21)}</span>${esc(t("replay_you"))}</div>
      <div class="lane">${packets}</div>
      <div class="stop stop--guard"><span>${guard(28)}</span>ScamShield</div>
      <div class="lane lane--empty"></div>
      <div class="stop stop--far"><span>${icon("chat", 21)}</span>${esc(tool)}</div>
    </div>
    <ul class="caught">${rows}</ul>`;
  dialog.on("#again", () => playReplay(dialog, found, tool));
}

// ── View 3: why ─────────────────────────────────────────────────────────────

function whyView({
  riskSignals = [],
  categories,
  reasons,
}: OverlayOptions): string {
  const name = (signal: RiskSignal): string => {
    const [first, second] = signal.categories ?? [];
    if (first && second)
      return t("why_pair", [kindName(first), kindName(second)]);
    if (first) return kindName(first);
    if (signal.count) return t("why_volume", [String(signal.count)]);
    return t("why_site");
  };

  const sum = riskSignals.length
    ? `<div class="sum">${riskSignals.map((s, i) => `<i style="--w:${s.weight};--i:${Math.min(i, 3)}"></i>`).join("")}</div>
       <ul class="legend">${riskSignals.map((s, i) => `<li><i style="--i:${Math.min(i, 3)}"></i>${esc(name(s))}<b>+${s.weight}</b></li>`).join("")}</ul>`
    : "";

  const advice = [...categories]
    .sort((a, b) => KIND_ORDER.indexOf(a) - KIND_ORDER.indexOf(b))
    .map(
      (kind) => `
      <details>
        <summary>
          <span class="tile" data-level="${kindLevel(kind)}">${icon(kindIcon(kind), 16)}</span>
          <span><b>${esc(kindName(kind))}</b><small>${esc(kindText(kind, "action"))}</small></span>
          ${icon("chevron", 16)}
        </summary>
        <p>${esc(kindText(kind, "risk"))}</p>
      </details>`,
    )
    .join("");

  const rules = reasons
    .map(
      (rule) => `<p class="company-note">${icon("flag", 16)}${esc(rule)}</p>`,
    )
    .join("");

  return `${sum}<div class="advice">${advice}</div>${rules}`;
}
