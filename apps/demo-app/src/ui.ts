/** Small helpers for the page. Icons, guard and colours are shared with the extension. */
export { icon, guard, type IconName } from "../../extension/src/ui/icons";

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
