/** Building blocks for the documentation. They run once, when the site is built. */
import { esc, icon, paint, type IconName } from "../../src/ui";

/** One line of text with `code`, **strong words** and [links](/docs). */
export const say = (text: string): string =>
  esc(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

export const p = (...lines: string[]): string =>
  lines.map((line) => `<p>${say(line)}</p>`).join("");

export const slug = (title: string): string =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** A heading that can be linked to and that shows up under "On this page". */
export const h2 = (title: string, id = slug(title)): string =>
  `<h2 id="${id}"><a href="#${id}">${say(title)}</a></h2>`;

export const list = (...items: string[]): string =>
  `<ul class="list">${items.map((item) => `<li>${say(item)}</li>`).join("")}</ul>`;

// ── Code ────────────────────────────────────────────────────────────────────

type Language = "js" | "html" | "shell";

const PAINT: Record<Language, (code: string) => string> = {
  js: paint,
  shell: (code) =>
    esc(code).replace(/^(\S+)/gm, '<span class="c-call">$1</span>'),
  html: (code) =>
    code
      .split(/(<script[^>]*>[\s\S]*?<\/script>)/)
      .map((part, i) => {
        if (!(i % 2)) return paintTags(part);
        const [, open, inside] = part.match(
          /^(<script[^>]*>)([\s\S]*)<\/script>$/,
        )!;
        return `${paintTags(open!)}${paint(inside!)}${paintTags("</script>")}`;
      })
      .join(""),
};

const paintTags = (code: string): string =>
  esc(code)
    .replace(/(&#60;\/?)([\w-]+)/g, '$1<span class="c-word">$2</span>')
    .replace(/(&#34;.*?&#34;)/g, '<span class="c-text">$1</span>');

export interface Snippet {
  /** Name of the file, shown above the code. */
  file?: string;
  lang?: Language;
}

export const code = (
  source: string,
  { file = "", lang = "js" }: Snippet = {},
): string =>
  `<figure class="snippet"><figcaption>${file ? `<span>${esc(file)}</span>` : ""}<button class="icon-btn copy" aria-label="Copy the code" title="Copy the code">${icon("copy", 16)}</button></figcaption><pre tabindex="0">${PAINT[lang](source.trim())}</pre></figure>`;

/** The same step in several ways. The choice is remembered on every page. */
export function choices(
  name: string,
  parts: [title: string, body: string][],
): string {
  const tab = (title: string, i: number) =>
    `<button type="button" role="tab" id="${name}-${i}" aria-controls="${name}-${i}-view" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${esc(title)}</button>`;
  const view = (body: string, i: number) =>
    `<div role="tabpanel" id="${name}-${i}-view" aria-labelledby="${name}-${i}"${i ? " hidden" : ""}>${body}</div>`;
  return `<div class="choices" data-choices="${name}"><div class="tabs" role="tablist" aria-label="Choose a way">${parts.map(([title], i) => tab(title, i)).join("")}</div>${parts.map(([, body], i) => view(body, i)).join("")}</div>`;
}

// ── Steps, tables and notes ─────────────────────────────────────────────────

/** Numbered steps, each with its own heading. */
export const steps = (...parts: [title: string, body: string][]): string =>
  `<div class="steps">${parts.map(([title, body]) => `<section>${h2(title)}${body}</section>`).join("")}</div>`;

export const table = (head: string[], rows: string[][]): string =>
  `<div class="table" tabindex="0"><table><thead><tr>${head.map((cell) => `<th scope="col">${say(cell)}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${say(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

/** Options of a call, or the parts of its answer. */
export const options = (
  ...rows: [name: string, type: string, text: string][]
): string =>
  `<dl class="options">${rows.map(([name, type, text]) => `<div><dt><code>${esc(name)}</code><small>${esc(type)}</small></dt><dd>${say(text)}</dd></div>`).join("")}</dl>`;

const NOTES = {
  tip: ["sparkle", "Good to know"],
  care: ["alert", "Take care"],
  demo: ["tag", "Made-up details"],
} as const satisfies Record<string, [IconName, string]>;

export const note = (
  kind: keyof typeof NOTES,
  text: string,
  title: string = NOTES[kind][1],
): string =>
  `<aside class="note note--${kind}">${icon(NOTES[kind][0], 18)}<p><strong>${esc(title)}</strong> ${say(text)}</p></aside>`;

/** Stands beside every key, card number or password in the documentation. */
export const madeUp = (what = "details"): string =>
  note(
    "demo",
    `The ${what} on this page were written for this documentation. They belong to nobody and open nothing. Never paste real ones into an example.`,
  );

export const cards = (
  ...items: [icon: IconName, title: string, text: string, href: string][]
): string =>
  `<div class="cards">${items.map(([name, title, text, href]) => `<a href="${href}"><span class="tile">${icon(name, 20)}</span><b>${esc(title)}</b><span>${say(text)}</span></a>`).join("")}</div>`;
