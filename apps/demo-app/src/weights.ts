/** Pick what a message contains and see the real score of the SDK. */
import { ScamShield } from "@scamshield/sdk-core";
import { countTo } from "./motion";
import { KINDS, kindOf } from "./samples";
import { el, esc, icon } from "./ui";

const shield = new ScamShield();
const picked = new Set(["credit_card", "email"]);

const nameOf = (id: string) => esc(kindOf(id).name);

function show(): void {
  for (const tile of el("kinds").querySelectorAll<HTMLElement>("button"))
    tile.setAttribute("aria-pressed", String(picked.has(tile.dataset.kind!)));

  const text = KINDS.filter((k) => picked.has(k.id))
    .map((k) => k.sample)
    .join("\n");
  const { score, signals, recommendation } = shield.scan(text).risk;
  const scale = el("scale");
  scale.dataset.tone =
    recommendation === "block"
      ? "stop"
      : recommendation === "warn"
        ? "warn"
        : "ok";
  scale.style.setProperty("--score", String(score));
  countTo(el("scaleMark"), score);

  const parts = signals.map(({ signal, weight, categories = [], count }) => {
    const label =
      signal === "volume"
        ? `${count} details in one message`
        : categories.map(nameOf).join(" with ") || signal;
    return { label, weight };
  });
  const total = parts.reduce((sum, p) => sum + p.weight, 0);
  el("scaleFill").innerHTML = parts
    .map((p) => `<i style="flex: ${p.weight}"></i>`)
    .join("");
  el("sum").innerHTML =
    parts
      .map(
        (p, i) =>
          `<li><span>${p.label}</span><b>${i ? "+" : ""}${p.weight}</b></li>`,
      )
      .join("") +
    (total > 100
      ? `<li class="most"><span>100 is the highest score</span></li>`
      : "") +
    (parts.length
      ? ""
      : `<li class="most"><span>Nothing picked, so it is simply sent</span></li>`);
}

export function startWeights(): void {
  el("kinds").innerHTML = KINDS.map(
    (k) =>
      `<button type="button" data-kind="${k.id}" class="${k.serious ? "serious" : ""}"><span class="tile">${icon(k.icon, 20)}</span><b>${esc(k.name)}</b><small>${k.weight}</small></button>`,
  ).join("");
  el("kinds").addEventListener("click", (e) => {
    const id = (e.target as HTMLElement).closest("button")?.dataset.kind;
    if (!id) return;
    if (!picked.delete(id)) picked.add(id);
    show();
  });
  show();
}
