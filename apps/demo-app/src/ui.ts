/** Small helpers for the website. Icons, guard and colours are shared with the extension. */
import {
  icon as sharedIcon,
  type IconName as SharedIcon,
} from "../../extension/src/ui/icons";

export { guard } from "../../extension/src/ui/icons";

/** Icons that only the website needs, in the same style. */
const OWN = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  menu: '<path d="M4 8h16M4 16h16"/>',
  play: '<path d="M8 5.5v13l10.5-6.5Z" fill="currentColor"/>',
  pause: '<path d="M8.5 6v12M15.5 6v12" stroke-width="3"/>',
  download: '<path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 19.5h14"/>',
} as const;

export type IconName = SharedIcon | keyof typeof OWN;

export const icon = (name: IconName, size = 16): string =>
  name in OWN
    ? sharedIcon("check", size).replace(
        /(<svg[^>]*>).*(<\/svg>)/,
        `$1${OWN[name as keyof typeof OWN]}$2`,
      )
    : sharedIcon(name as SharedIcon, size);

export const el = <T extends HTMLElement = HTMLElement>(id: string): T =>
  document.getElementById(id) as T;

export const esc = (text: string): string =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Arrow keys move through a row or column of tabs, as in any desktop app. */
export function arrowKeys(list: HTMLElement): void {
  list.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      e.key
    ];
    if (!step) return;
    const items = [...list.querySelectorAll<HTMLElement>("button")];
    const at = items.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    e.preventDefault();
    const next = items[(at + step + items.length) % items.length]!;
    next.focus();
    next.click();
  });
}

const WORDS =
  /(\/\/.*)|("(?:[^"\\]|\\.)*")|\b(import|from|const|await|new|if|null|true|false)\b|\b(ScamShield)\b|([A-Za-z]+)(?=\()|(\d+)|([&<>])/g;

/** Colours for the short pieces of code on this page. */
export function paint(code: string): string {
  return code.replace(WORDS, (all, note, text, word, name, call, number) => {
    const kind = note
      ? "note"
      : text
        ? "text"
        : word
          ? "word"
          : name
            ? "name"
            : call
              ? "call"
              : number
                ? "text"
                : "";
    return kind ? `<span class="c-${kind}">${esc(all)}</span>` : esc(all);
  });
}
