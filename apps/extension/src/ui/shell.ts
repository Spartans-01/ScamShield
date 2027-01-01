/**
 * The shell of every ScamShield window on a page.
 *
 * It lives in a closed shadow root: the styles of the page cannot reach it, and
 * scripts of the page can neither read it nor press its buttons.
 */
import dialogCss from "./dialog.css?inline";
import tokensCss from "./tokens.css?inline";
import sansFont from "./fonts/geist.woff2?inline";
import monoFont from "./fonts/geist-mono.woff2?inline";
import { guard, icon } from "./icons";

export type Theme = "light" | "dark";
export type Tone = "stop" | "warn" | "ok";

let sheet: CSSStyleSheet | null = null;
let fontsAdded = false;
let theme: Theme | null = null;

/** Chosen in the popup. Without a choice the windows follow the computer. */
export function setTheme(next: unknown): void {
  theme = next === "light" || next === "dark" ? next : null;
}

export function currentTheme(): Theme {
  return (
    theme ??
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
  );
}

export function esc(text: string): string {
  const el = document.createElement("div");
  el.textContent = text;
  return el.innerHTML.replace(/"/g, "&quot;");
}

/** Fonts are added from memory, so a strict page policy cannot stop them and nothing is downloaded. */
function addFonts(): void {
  if (fontsAdded) return;
  fontsAdded = true;
  for (const [name, dataUrl] of [
    ["ScamShield Sans", sansFont],
    ["ScamShield Mono", monoFont],
  ]) {
    try {
      const bytes = Uint8Array.from(atob(dataUrl.split(",")[1]), (c) =>
        c.charCodeAt(0),
      );
      const face = new FontFace(name, bytes, { weight: "100 900" });
      document.fonts.add(face);
      void face.load();
    } catch {
      // The system font is used instead.
    }
  }
}

function mount(
  id: string,
  html: string,
): { host: HTMLElement; root: ShadowRoot } {
  document.getElementById(id)?.remove();
  addFonts();

  const host = document.createElement("div");
  host.id = id;
  host.dataset.theme = currentTheme();
  host.style.cssText =
    "all: initial; position: fixed; inset: 0; z-index: 2147483647;";

  const root = host.attachShadow({ mode: "closed" });
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(tokensCss + dialogCss);
  }
  root.adoptedStyleSheets = [sheet];
  const layer = document.createElement("div");
  layer.innerHTML = html;
  root.append(layer);
  document.body.append(host);
  // Two frames, so the start position is painted before the window moves in.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => layer.classList.add("is-open")),
  );
  return { host, root };
}

function unmount(host: HTMLElement, root: ShadowRoot): void {
  root.firstElementChild?.classList.remove("is-open");
  host.style.pointerEvents = "none";
  setTimeout(() => host.remove(), 220);
}

// ── Dialog ──────────────────────────────────────────────────────────────────

export interface DialogOptions {
  id: string;
  tone: Tone;
  title: string;
  /** Short line under the title. Plain text. */
  subtitle: string;
  /** 0 to 100, drawn as a ring next to the title. */
  score?: number;
  scoreLabel?: string;
  /** Markup under the head. Escape every value from the page with esc(). */
  body: string;
  /** Escape key, a click beside the window, or being replaced. */
  onDismiss: () => void;
}

export interface Dialog {
  card: HTMLElement;
  find: <T extends HTMLElement = HTMLElement>(selector: string) => T | null;
  all: <T extends HTMLElement = HTMLElement>(selector: string) => T[];
  /** Runs `handler` for clicks and keys of a person, never for a click made by a script. */
  on: (selector: string, handler: (el: HTMLElement) => void) => void;
  close: () => void;
  /** Changes the verdict while the window is open. */
  setHead: (head: {
    tone: Tone;
    title: string;
    subtitle: string;
    score?: number;
  }) => void;
}

const KEY_EVENTS = ["keydown", "keypress", "keyup"] as const;
let openDialog: Dialog | null = null;

export function showDialog(options: DialogOptions): Dialog {
  openDialog?.close();

  const gauge =
    options.score == null
      ? ""
      : `<div class="gauge" role="img" aria-label="${esc(options.scoreLabel ?? "")} ${options.score}/100" title="${esc(options.scoreLabel ?? "")}">
          <svg viewBox="0 0 36 36"><circle class="track" cx="18" cy="18" r="15.9"/><circle class="value" cx="18" cy="18" r="15.9" pathLength="100" style="--score:${options.score}"/></svg>
          <b>${options.score}</b>
        </div>`;

  const { host, root } = mount(
    options.id,
    `<div class="backdrop">
      <div class="card" role="dialog" aria-modal="true" aria-labelledby="title" aria-describedby="subtitle" tabindex="-1" data-tone="${options.tone}">
        <header class="head">
          <div class="guard">${guard(32)}</div>
          <div><h2 id="title">${esc(options.title)}</h2><p id="subtitle">${esc(options.subtitle)}</p></div>
          ${gauge}
        </header>
        ${options.body}
      </div>
    </div>`,
  );

  const card = root.querySelector<HTMLElement>(".card")!;
  const before = document.activeElement as HTMLElement | null;

  const onKey = (e: KeyboardEvent) => {
    // Some chat pages move the focus to their own text box on any key. They do not get the keys
    // typed in this window. Typing and pressing buttons still works, that is the browser's part.
    if (e.target === host) e.stopImmediatePropagation();
    if (e.type !== "keydown") return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopImmediatePropagation();
      dialog.close();
      options.onDismiss();
      return;
    }
    // Holding Enter after "send" must not press a button here.
    if (e.key === "Enter" && e.repeat) {
      e.preventDefault();
      return;
    }
    if (e.key !== "Tab") return;
    const stops = [
      ...card.querySelectorAll<HTMLElement>(
        "button, summary, textarea, a[href]",
      ),
    ].filter((el) => el.offsetParent !== null);
    if (!stops.length) return;
    const at = stops.indexOf(root.activeElement as HTMLElement);
    const next = e.shiftKey
      ? at <= 0
        ? stops.length - 1
        : at - 1
      : (at + 1) % stops.length;
    e.preventDefault();
    stops[next].focus();
  };

  const dialog: Dialog = {
    card,
    find: (selector) => root.querySelector(selector),
    all: (selector) => [...root.querySelectorAll(selector)] as never,
    on(selector, handler) {
      for (const el of root.querySelectorAll<HTMLElement>(selector)) {
        el.addEventListener("click", (e) => {
          if (e.isTrusted) handler(el);
        });
      }
    },
    setHead({ tone, title, subtitle, score }) {
      card.dataset.tone = tone;
      root.querySelector("#title")!.textContent = title;
      root.querySelector("#subtitle")!.textContent = subtitle;
      if (score == null) return;
      root
        .querySelector<SVGElement>(".gauge .value")
        ?.style.setProperty("--score", String(score));
      const number = root.querySelector(".gauge b");
      if (number)
        number.innerHTML = score === 0 ? icon("check", 24) : String(score);
    },
    close() {
      if (openDialog !== dialog) return;
      openDialog = null;
      for (const type of KEY_EVENTS)
        window.removeEventListener(type, onKey, true);
      unmount(host, root);
      before?.focus?.({ preventScroll: true });
    },
  };
  openDialog = dialog;

  for (const type of KEY_EVENTS) window.addEventListener(type, onKey, true);
  root.querySelector(".backdrop")!.addEventListener("mousedown", (e) => {
    if (e.target !== e.currentTarget || !e.isTrusted) return;
    dialog.close();
    options.onDismiss();
  });
  card.focus({ preventScroll: true });
  return dialog;
}

/** One tab opens one view. */
export function wireTabs(
  dialog: Dialog,
  onOpen?: (view: string) => void,
): void {
  dialog.on("[role=tab]", (tab) => {
    for (const other of dialog.all("[role=tab]")) {
      other.setAttribute("aria-selected", String(other === tab));
    }
    for (const view of dialog.all(".view"))
      view.hidden = view.id !== tab.dataset.view;
    onOpen?.(tab.dataset.view!);
  });
}

// ── Toast ───────────────────────────────────────────────────────────────────

const TOAST_ID = "scamshield-toast";
let toastTimer = 0;

export function showToast(text: string, busy = false): () => void {
  clearTimeout(toastTimer);
  const { host, root } = mount(
    TOAST_ID,
    `<div class="toast${busy ? " toast--busy" : ""}" role="status">${guard(26)}<span>${esc(text)}</span></div>`,
  );
  host.style.pointerEvents = "none";
  const hide = () => unmount(host, root);
  if (!busy) toastTimer = window.setTimeout(hide, 4200);
  return hide;
}
