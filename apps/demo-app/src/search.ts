/** Search through the documentation. The list of texts is loaded when it is first opened. */
import { esc, icon } from "./ui";

interface Entry {
  page: string;
  title?: string;
  path: string;
  text: string;
}

const MOST = 8;
let entries: Entry[] = [];
let dialog: HTMLDialogElement | undefined;

const marked = (text: string, words: string[]): string =>
  words.length
    ? text
        .split(new RegExp(`(${words.map(escapeWord).join("|")})`, "gi"))
        .map((part, i) => (i % 2 ? `<mark>${esc(part)}</mark>` : esc(part)))
        .join("")
    : esc(text);
const escapeWord = (word: string) =>
  word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The words around the first match. */
function excerpt(text: string, word: string): string {
  const at = Math.max(0, text.toLowerCase().indexOf(word) - 40);
  const start = at ? text.indexOf(" ", at) + 1 : 0;
  return `${start ? "…" : ""}${text.slice(start, start + 130)}…`;
}

function find(words: string[]): Entry[] {
  const worth = ({ page, title = "", text }: Entry): number => {
    let sum = 0;
    for (const word of words) {
      const inTitle = (title || page).toLowerCase().indexOf(word);
      const points =
        (inTitle === 0 ? 12 : inTitle > 0 ? 8 : 0) +
        (page.toLowerCase().includes(word) ? 4 : 0) +
        (text.toLowerCase().includes(word) ? 1 : 0);
      if (!points) return 0;
      sum += points;
    }
    return sum;
  };
  return entries
    .map((entry) => ({ entry, points: worth(entry) }))
    .filter(({ points }) => points)
    .sort((a, b) => b.points - a.points)
    .slice(0, MOST)
    .map(({ entry }) => entry);
}

function build(): HTMLDialogElement {
  const box = document.createElement("dialog");
  box.className = "search";
  box.setAttribute("aria-label", "Search the documentation");
  box.innerHTML = `<label>${icon("search", 20)}<input type="search" role="combobox" aria-expanded="true" aria-controls="hits" aria-label="Search the documentation" placeholder="Search the documentation" autocomplete="off" spellcheck="false" /><kbd>Esc</kbd></label><ul id="hits" role="listbox" aria-label="Results"></ul>`;
  document.body.append(box);

  const field = box.querySelector("input")!;
  const hits = box.querySelector("ul")!;
  let at = 0;

  const choose = (next: number) => {
    const rows = [...hits.querySelectorAll<HTMLElement>("[role=option]")];
    if (!rows.length) return field.removeAttribute("aria-activedescendant");
    at = (next + rows.length) % rows.length;
    rows.forEach((row, i) =>
      row.setAttribute("aria-selected", String(i === at)),
    );
    rows[at]!.scrollIntoView({ block: "nearest" });
    field.setAttribute("aria-activedescendant", rows[at]!.id);
  };
  const show = () => {
    const words = field.value.toLowerCase().split(/\s+/).filter(Boolean);
    const found = words.length
      ? find(words)
      : entries.filter((entry) => !entry.title).slice(0, MOST);
    hits.innerHTML =
      found
        .map(
          ({ page, title, path, text }, i) =>
            `<li role="option" id="hit${i}"><a href="${path}" tabindex="-1"><b>${marked(title ?? page, words)}</b>${title ? `<small>${esc(page)}</small>` : ""}<span>${marked(excerpt(text, words[0] ?? ""), words)}</span></a></li>`,
        )
        .join("") ||
      `<li class="no-hits">Nothing found for “${esc(field.value)}”</li>`;
    choose(0);
  };

  field.addEventListener("input", show);
  field.addEventListener("keydown", (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      choose(at + step);
    } else if (e.key === "Enter")
      hits.querySelector<HTMLElement>("[aria-selected=true] a")?.click();
  });
  hits.addEventListener("pointermove", (e) => {
    const row = (e.target as HTMLElement).closest("li[role=option]");
    if (row && row.getAttribute("aria-selected") !== "true")
      choose([...hits.children].indexOf(row));
  });
  // A click beside the box, or on a place of the same page, closes it
  box.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    if (target === box || target.closest("a")) box.close();
  });
  box.addEventListener("ready", show);
  return box;
}

async function open(): Promise<void> {
  dialog ??= build();
  if (dialog.open) return;
  dialog.showModal();
  dialog.querySelector("input")!.select();
  if (!entries.length)
    entries = (await (await fetch("/search.json")).json()) as Entry[];
  dialog.dispatchEvent(new Event("ready"));
}

export function startSearch(button: HTMLElement): void {
  button.addEventListener("click", () => void open());
  addEventListener("keydown", (e) => {
    const typing = (e.target as HTMLElement).closest?.("input, textarea");
    const asked =
      (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) ||
      (e.key === "/" && !typing);
    if (!asked) return;
    e.preventDefault();
    void open();
  });
}
