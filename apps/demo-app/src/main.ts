import { CALLS } from "./samples";
import { startStage } from "./stage";
import { startWeights } from "./weights";
import { arrowKeys, el, esc, guard, icon, paint, type IconName } from "./ui";

// ── Icons ───────────────────────────────────────────────────────────────────

for (const spot of document.querySelectorAll<HTMLElement>("[data-guard]"))
  spot.innerHTML = guard(Number(spot.dataset.guard));
for (const spot of document.querySelectorAll<HTMLElement>("[data-icon]"))
  spot.innerHTML = icon(
    spot.dataset.icon as IconName,
    Number(spot.dataset.size ?? 16),
  );

// ── Theme: follows the device until it is switched by hand ──────────────────

const root = document.documentElement;
const showTheme = () =>
  (el("theme").innerHTML = icon(
    root.dataset.theme === "light" ? "moon" : "sun",
    18,
  ));
el("theme").addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
  localStorage.setItem("theme", root.dataset.theme);
  showTheme();
});
matchMedia("(prefers-color-scheme: light)").addEventListener("change", (e) => {
  if (localStorage.getItem("theme")) return;
  root.dataset.theme = e.matches ? "light" : "dark";
  showTheme();
});
showTheme();

// ── Code: two views and a copy button ───────────────────────────────────────

const views = [
  [el("tabCode"), el("codeView")],
  [el("tabResult"), el("resultView")],
] as const;
for (const [tab] of views)
  tab.addEventListener("click", () => {
    for (const [button, view] of views) {
      button.setAttribute("aria-selected", String(button === tab));
      button.tabIndex = button === tab ? 0 : -1;
      view.hidden = button !== tab;
    }
  });
arrowKeys(el("tabCode").parentElement!);

for (const button of document.querySelectorAll<HTMLElement>("[data-copy]")) {
  button.innerHTML = icon("copy", 16);
  button.addEventListener("click", async () => {
    const shown =
      button.parentElement?.parentElement?.querySelector<HTMLElement>(
        "pre:not([hidden])",
      );
    await navigator.clipboard.writeText((shown?.textContent ?? "").trim());
    button.innerHTML = icon("check", 16);
    button.classList.add("done");
    setTimeout(() => {
      button.innerHTML = icon("copy", 16);
      button.classList.remove("done");
    }, 1600);
  });
}

// ── Calls ───────────────────────────────────────────────────────────────────

function openCall(name: string): void {
  const call = CALLS.find((c) => c.name === name)!;
  for (const tab of el("calls").querySelectorAll<HTMLElement>("button")) {
    const chosen = tab.dataset.call === name;
    tab.setAttribute("aria-selected", String(chosen));
    tab.tabIndex = chosen ? 0 : -1;
  }
  el("callText").textContent = call.text;
  el("callCode").innerHTML = paint(call.code);
  el("callOptions").innerHTML = (call.options ?? [])
    .map(
      ([option, text]) =>
        `<div><dt>${esc(option)}</dt><dd>${esc(text)}</dd></div>`,
    )
    .join("");
}
el("calls").innerHTML = CALLS.map(
  (c) =>
    `<button type="button" role="tab" data-call="${c.name}" aria-controls="call">${c.name}<i>()</i></button>`,
).join("");
el("calls").addEventListener("click", (e) => {
  const name = (e.target as HTMLElement).closest("button")?.dataset.call;
  if (name) openCall(name);
});
arrowKeys(el("calls"));
openCall("protectForm");

startStage();
startWeights();
requestAnimationFrame(() =>
  requestAnimationFrame(() => document.body.classList.add("ready")),
);
