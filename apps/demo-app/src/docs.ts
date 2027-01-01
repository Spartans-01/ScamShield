import { startPage, startTabs } from "./common";
import { followParts, followPointer, glide } from "./motion";

startPage();

// ── Side menu: stays where it was when the next page opens ──────────────────

const side = document.querySelector<HTMLElement>(".side");
if (side) {
  const here = side.querySelector<HTMLElement>("[aria-current]");
  side.scrollTop = Number(sessionStorage.getItem("side") ?? 0);
  const box = side.getBoundingClientRect();
  const spot = here?.getBoundingClientRect();
  if (spot && (spot.top < box.top || spot.bottom > box.bottom))
    here!.scrollIntoView({ block: "center" });
  addEventListener("pagehide", () =>
    sessionStorage.setItem("side", String(side.scrollTop)),
  );
}

const list = document.querySelector<HTMLElement>(".here");
if (list) {
  followParts([...list.querySelectorAll("a")]);
  glide(list);
}

// ── Choices, such as React or Vue: remembered on every page ─────────────────

for (const group of document.querySelectorAll<HTMLElement>(".choices")) {
  const tabs = group.querySelector<HTMLElement>("[role=tablist]")!;
  const key = `choice-${group.dataset.choices}`;
  startTabs(tabs);
  const saved = localStorage.getItem(key);
  for (const tab of tabs.querySelectorAll<HTMLElement>("[role=tab]")) {
    if (saved && tab.textContent === saved) tab.click();
    tab.addEventListener("click", () =>
      localStorage.setItem(key, tab.textContent!),
    );
  }
}

followPointer(document.querySelectorAll<SVGElement>(".lost .guard-mark"));

// ── Pages with something to try ─────────────────────────────────────────────

if (document.getElementById("kinds"))
  void import("./weights").then(({ startWeights }) => startWeights());
if (document.getElementById("tryScan"))
  void import("./try-scan").then(({ startTryScan }) => startTryScan());
