/** What every page needs: theme, copy buttons, search, and the count of visits. */
import { followScroll, glide, spread, startArrivals } from "./motion";
import { startSearch } from "./search";
import { arrowKeys, el, icon } from "./ui";

const root = document.documentElement;

/** The bar of a phone browser takes the colour of the page. */
const colourBar = () => {
  document.querySelector<HTMLMetaElement>('[name="theme-color"]')!.content =
    root.dataset.theme === "light" ? "#ffffff" : "#050505";
};

/** Dark from the start. A choice made by hand is kept for the next visit. */
function startTheme(): void {
  colourBar();
  el("theme").addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    localStorage.setItem("theme", next);
    spread(el("theme"), () => {
      root.dataset.theme = next;
      colourBar();
    });
  });
}

/** Shows for a moment that something was copied. */
async function copy(button: HTMLElement, text: string): Promise<void> {
  await navigator.clipboard.writeText(text);
  const before = button.querySelector("svg")!;
  const done = document
    .createRange()
    .createContextualFragment(icon("check", 16)).firstElementChild!;
  before.replaceWith(done);
  button.classList.add("done");
  setTimeout(() => {
    done.replaceWith(before);
    button.classList.remove("done");
  }, 1600);
}

function startCopy(): void {
  document.addEventListener("click", (e) => {
    const button = (e.target as HTMLElement).closest<HTMLElement>(".copy");
    if (!button || button.classList.contains("done")) return;
    const code = button
      .closest(".snippet, .code")
      ?.querySelector<HTMLElement>("pre:not([hidden])");
    if (code) void copy(button, code.textContent!.trim());
  });
  const email = document.getElementById("copyEmail");
  email?.addEventListener(
    "click",
    () => void copy(email, email.dataset.email!),
  );
}

/** Opens the view of one tab and closes the others. */
export function choose(tabs: HTMLElement[], tab: HTMLElement): void {
  for (const other of tabs) {
    other.setAttribute("aria-selected", String(other === tab));
    other.tabIndex = other === tab ? 0 : -1;
    el(other.getAttribute("aria-controls")!).hidden = other !== tab;
  }
}

/** Tabs that show one view at a time. */
export function startTabs(list: HTMLElement): void {
  const tabs = [...list.querySelectorAll<HTMLElement>("[role=tab]")];
  for (const tab of tabs)
    tab.addEventListener("click", () => choose(tabs, tab));
  arrowKeys(list);
  glide(list);
}

/** Vercel counts which pages are opened. What people type is never part of it. */
function countVisits(): void {
  if (/^(localhost|127\.|\[)/.test(location.hostname)) return;
  const script = document.createElement("script");
  script.defer = true;
  script.src = "/_vercel/insights/script.js";
  document.head.append(script);
}

export function startPage(): void {
  startTheme();
  startCopy();
  startSearch(el("find"));
  followScroll();
  startArrivals();
  countVisits();

  // The menu closes when a link leads to another part of the same page
  const menu = el("menu");
  menu.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).closest("a")) menu.hidePopover();
  });
  requestAnimationFrame(() =>
    requestAnimationFrame(() => document.body.classList.add("ready")),
  );
}
