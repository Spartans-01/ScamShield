/** The live form: what is typed, what the guard makes of it, and what the server receives. */
import { ScamShield } from "@scamshield/sdk-core";
import type {
  InitOptions,
  ScanOptions,
  ScanResult,
} from "@scamshield/sdk-core";
import { SCENES, KINDS, kindOf, type Scene } from "./samples";
import { arrowKeys, el, esc, icon, paint } from "./ui";

type Mode = NonNullable<InitOptions["mode"]>;
type Outcome = "blocked" | "warned" | "noted" | "sent";

const MODES: [Mode, string][] = [
  ["strict", "Stops private details"],
  ["warn-only", "Lets them through, with a warning"],
  ["monitor", "Only watches"],
];
const QUICK_ADDS = ["credit_card", "phone", "address"];

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const wait = (ms: number) =>
  new Promise((done) => setTimeout(done, calm.matches ? 0 : ms));
const count = (n: number) => `${n} private detail${n === 1 ? "" : "s"}`;

let scene: Scene = SCENES[2]!;
let mode: Mode = "strict";
/** Checks while typing. It reports nowhere, so the page's own guard stays in charge of sending. */
let watcher = new ScamShield({ mode });
let release = () => {};
let busy = false;
let received = 0;
/** What happened to the last message; cleared as soon as something is typed. */
let outcome: Outcome | null = null;

const stage = el("try");
const gate = el("gate");
const fields = () => [
  ...el("formHost").querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
    "input, textarea",
  ),
];
const message = () =>
  fields()
    .map((f) => f.value)
    .filter(Boolean)
    .join("\n");

/** The same information protectForm() collects by itself when the form is sent. */
function pageDetails(): ScanOptions {
  return {
    context: scene.id,
    userAction: "form_submit",
    formLabels: scene.fields.map((f) => f.label.toLowerCase()),
    ...scene.page,
  };
}

// ── Private details, marked inside the fields ───────────────────────────────

function marked(text: string): string {
  let html = "";
  let at = 0;
  const matches = watcher
    .scan(text)
    .detection.matches.filter(
      (m) => m.start !== undefined && m.end !== undefined,
    )
    .sort((a, b) => a.start! - b.start!);
  for (const { start, end, category } of matches) {
    html += esc(text.slice(at, start));
    html += `<mark class="${kindOf(category).serious ? "serious" : ""}">${esc(text.slice(start, end))}</mark>`;
    at = end!;
  }
  return html + esc(text.slice(at));
}

function paintField(field: HTMLInputElement | HTMLTextAreaElement): void {
  const layer = field.previousElementSibling as HTMLElement;
  // The extra line keeps both layers the same height while scrolling
  layer.innerHTML = `${marked(field.value)}\n`;
  layer.scrollTop = field.scrollTop;
  layer.scrollLeft = field.scrollLeft;
}

// ── What the guard says ─────────────────────────────────────────────────────

const isScam = (result: ScanResult) => result.aiRisk.label === "scam_form";

function toneOf(result: ScanResult): "ok" | "warn" | "stop" {
  if (result.shouldBlock) return "stop";
  return result.isSafe && !isScam(result) ? "ok" : "warn";
}

function verdictOf(result: ScanResult): [title: string, text: string] {
  const found = count(result.leakPreview.length);
  if (outcome === "blocked") return ["Stopped", `${found} stayed here`];
  if (outcome === "warned") return ["Sent with a warning", `${found} went out`];
  if (outcome === "noted") return ["Sent and noted", `${found} went out`];
  if (outcome === "sent") return ["Sent", "Nothing private inside"];
  const tone = toneOf(result);
  if (tone === "ok") return ["Safe to send", "Nothing private found"];
  if (tone === "stop")
    return [isScam(result) ? "Looks like a scam" : "Not safe to send", found];
  return [mode === "monitor" ? "Only watching" : "Would only warn", found];
}

function foundRows(result: ScanResult): string {
  const row = (
    iconName: Parameters<typeof icon>[0],
    serious: boolean,
    title: string,
    text: string,
    mono = false,
  ) =>
    `<li class="${serious ? "serious" : ""}"><span class="tile">${icon(iconName, 18)}</span><div><b${mono ? ' class="mono"' : ""}>${esc(title)}</b><small>${esc(text)}</small></div></li>`;
  const rows = result.leakPreview.map((item) => {
    const kind = kindOf(item.category);
    return row(
      kind.icon,
      !!kind.serious,
      item.maskedValue,
      `${kind.name}. ${kind.harm}.`,
      true,
    );
  });
  if (isScam(result)) {
    rows.unshift(
      row(
        "clock",
        true,
        "It tries to rush you",
        "“Your account will be blocked in 24 hours”",
      ),
      row(
        "mask",
        true,
        "It asks for a card number and PIN",
        "No real bank does that on a page",
      ),
    );
  }
  return rows.join("");
}

function showFound(result: ScanResult): void {
  const rows = foundRows(result);
  el("foundTitle").textContent = rows
    ? "What it found"
    : "Nothing private so far";
  el("found").innerHTML =
    rows ||
    `<li class="adds">${QUICK_ADDS.map((id) => {
      const kind = kindOf(id);
      return `<button type="button" data-add="${id}">${icon("plus", 14)}${esc(kind.name)}</button>`;
    }).join("")}</li>`;
}

// ── Code ────────────────────────────────────────────────────────────────────

function showCode(): void {
  const line = (code: string, on = "") =>
    `<span class="line" ${on ? `data-on="${on}"` : ""}>${paint(code) || " "}</span>`;
  const lines =
    mode === "monitor"
      ? [
          line("ScamShield.init({"),
          line('  mode: "monitor",'),
          line("  onDetection: (result) => count(result.risk.level),", "noted"),
          line("});"),
          line(""),
          line(`ScamShield.protectForm("#${scene.id}");`),
        ]
      : [
          line(`ScamShield.init({ mode: "${mode}" });`),
          line(""),
          line(`ScamShield.protectForm("#${scene.id}", {`),
          line("  onBlocked: (result) => show(result.leakPreview),", "blocked"),
          line("  onWarning: (result) => hint(result.leakPreview),", "warned"),
          line("});"),
        ];
  el("codeView").innerHTML = [
    line('import { ScamShield } from "@scamshield/sdk-core";'),
    line(""),
    ...lines,
  ].join("\n");
  lightUp();
}

/** Marks the line of code that ran for the last message. */
function lightUp(): void {
  for (const line of el("codeView").querySelectorAll<HTMLElement>("[data-on]"))
    line.classList.toggle("ran", line.dataset.on === outcome);
}

function showResult(result: ScanResult): void {
  const list = (items: string[]) =>
    `[${items.map((i) => `"${i}"`).join(", ")}]`;
  const previews = result.leakPreview.map(
    (i) => `{ maskedValue: "${i.maskedValue}" }`,
  );
  el("resultView").innerHTML = paint(
    [
      "{",
      `  shouldBlock: ${result.shouldBlock},`,
      `  isSafe: ${result.isSafe},`,
      `  risk: { score: ${result.risk.score}, level: "${result.risk.level}" },`,
      `  detection: { categories: ${list(result.detection.categories)} },`,
      `  aiRisk: { label: "${result.aiRisk.label}" },`,
      ...(previews.length > 1
        ? ["  leakPreview: [", ...previews.map((p) => `    ${p},`), "  ],"]
        : [`  leakPreview: [${previews.join("")}],`]),
      "}",
    ].join("\n"),
  );
}

// ── Putting it on the page ──────────────────────────────────────────────────

function refresh(): void {
  const result = watcher.scan(message(), pageDetails());
  const [title, text] = verdictOf(result);
  const score = result.risk.score || (isScam(result) ? result.aiRisk.score : 0);
  stage.dataset.tone = toneOf(result);
  gate.dataset.state =
    outcome === "blocked" ? "stopped" : outcome ? "passed" : "idle";
  el("verdict").textContent = title;
  el("verdictText").textContent = text;
  el("score").textContent = String(score);
  el("dial").style.setProperty("--score", String(score));
  showFound(result);
  showResult(result);
  lightUp();
}

function typed(): void {
  outcome = null;
  refresh();
}

function arrived(text: string): void {
  const list = el("arrivals");
  list.querySelector(".nothing")?.remove();
  const time = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  list.insertAdjacentHTML(
    "afterbegin",
    `<li><div><b>${esc(scene.title)}</b><time>${time}</time></div><p>${marked(text)}</p></li>`,
  );
  while (list.children.length > 3) list.lastElementChild!.remove();
  received++;
  showCount();
}

function showCount(): void {
  const list = el("arrivals");
  el("count").textContent = received ? `${received} received` : "";
  if (!received)
    list.innerHTML = `<li class="nothing">${outcome === "blocked" ? "Nothing arrived" : "Nothing has arrived yet"}</li>`;
}

async function send(result: Outcome, text: string): Promise<void> {
  if (busy) return;
  busy = true;
  outcome = null;
  gate.dataset.state = "going";
  await wait(520);
  if (result !== "blocked") {
    gate.dataset.state = "passing";
    await wait(480);
  }
  outcome = result;
  refresh();
  if (result === "blocked") showCount();
  else arrived(text);
  busy = false;
}

/** Starts the real guard of this page with the chosen mode and hands it the form. */
function protect(): void {
  release();
  watcher = new ScamShield({ mode });
  let noted = false;
  let told = false;
  ScamShield.init({ mode, onDetection: () => (noted = true) });
  const form = el("formHost").querySelector("form")!;
  const stop = ScamShield.protectForm(form, {
    context: scene.id,
    pageContext: scene.page,
    onBlocked: () => void send("blocked", ""),
    onWarning: () => (told = true),
  });
  // Runs only when the guard lets the form through
  const deliver = (e: SubmitEvent) => {
    e.preventDefault();
    const text = message();
    if (!text.trim()) return fields()[0]!.focus();
    void send(told ? "warned" : noted ? "noted" : "sent", text);
    told = noted = false;
  };
  form.addEventListener("submit", deliver);
  release = () => {
    stop();
    form.removeEventListener("submit", deliver);
  };
}

function open(next: Scene): void {
  scene = next;
  outcome = null;
  const scam = !!scene.alarm;
  el("formHead").innerHTML =
    `${icon(scam ? "unlock" : "lock", 14)}<b class="${scam ? "serious" : ""}">${esc(scam ? scene.address : `your-site${scene.address}`)}</b>`;
  el("formHost").innerHTML = `
    <form id="${scene.id}" autocomplete="off" novalidate>
      <h3>${esc(scene.title)}</h3>
      ${scene.alarm ? `<p class="alarm">${icon("alert", 16)}${esc(scene.alarm)}</p>` : ""}
      ${scene.fields
        .map(({ label, value, rows }, i) => {
          const shared = `id="field${i}" spellcheck="false" autocomplete="off" data-1p-ignore data-lpignore="true"`;
          return `<div class="field"><label for="field${i}">${esc(label)}</label><div class="ink"><div class="marks" aria-hidden="true"></div>${
            rows
              ? `<textarea ${shared} rows="${rows}">${esc(value)}</textarea>`
              : `<input ${shared} type="text" value="${esc(value)}" />`
          }</div></div>`;
        })
        .join("")}
      <button class="btn">${esc(scene.button)}</button>
    </form>`;
  for (const field of fields()) {
    paintField(field);
    field.addEventListener("input", () => {
      paintField(field);
      typed();
    });
    field.addEventListener("scroll", () => paintField(field), {
      passive: true,
    });
  }
  for (const tab of el("scenes").querySelectorAll<HTMLElement>("button")) {
    const chosen = tab.dataset.scene === scene.id;
    tab.setAttribute("aria-selected", String(chosen));
    tab.tabIndex = chosen ? 0 : -1;
    if (chosen)
      el("scenes").scrollTo({
        left: tab.offsetLeft - el("scenes").offsetLeft - 40,
      });
  }
  protect();
  showCode();
  refresh();
  showCount();
}

// ── The guard looks at what you do ──────────────────────────────────────────

function lookAt(x: number, y: number): void {
  const eyes = el("guard");
  const box = eyes.getBoundingClientRect();
  const dx = x - (box.left + box.width / 2);
  const dy = y - (box.top + box.height / 2);
  const far = Math.hypot(dx, dy) || 1;
  const reach = Math.min(1, far / 160);
  eyes.style.setProperty(
    "--look-x",
    `${((dx / far) * reach * 2).toFixed(2)}px`,
  );
  eyes.style.setProperty(
    "--look-y",
    `${((dy / far) * reach * 1.7).toFixed(2)}px`,
  );
}

export function startStage(): void {
  el("scenes").innerHTML = SCENES.map(
    (s) =>
      `<button type="button" role="tab" data-scene="${s.id}" aria-controls="formHost">${icon(s.icon, 16)}${esc(s.name)}</button>`,
  ).join("");
  el("scenes").addEventListener("click", (e) => {
    const id = (e.target as HTMLElement).closest("button")?.dataset.scene;
    const next = SCENES.find((s) => s.id === id);
    if (next && next !== scene && !busy) open(next);
  });
  arrowKeys(el("scenes"));

  el("modes").innerHTML = MODES.map(
    ([id, title]) =>
      `<button type="button" role="radio" data-mode="${id}" title="${title}" aria-checked="${id === mode}" tabindex="${id === mode ? 0 : -1}">${id}</button>`,
  ).join("");
  el("modes").addEventListener("click", (e) => {
    const id = (e.target as HTMLElement).closest("button")?.dataset.mode as
      | Mode
      | undefined;
    if (!id || id === mode || busy) return;
    mode = id;
    outcome = null;
    for (const b of el("modes").querySelectorAll<HTMLElement>("button")) {
      b.setAttribute("aria-checked", String(b.dataset.mode === mode));
      b.tabIndex = b.dataset.mode === mode ? 0 : -1;
    }
    protect();
    showCode();
    refresh();
  });
  arrowKeys(el("modes"));

  el("found").addEventListener("click", (e) => {
    const id = (e.target as HTMLElement).closest("button")?.dataset.add;
    const kind = KINDS.find((k) => k.id === id);
    const field = fields().at(-1);
    if (!kind || !field) return;
    field.value = `${field.value.trimEnd()} ${kind.sample}`.trim();
    field.dispatchEvent(new Event("input"));
    field.focus();
  });

  const moved = (e: PointerEvent) =>
    requestAnimationFrame(() => lookAt(e.clientX, e.clientY));
  if (!calm.matches)
    stage.addEventListener("pointermove", moved, { passive: true });
  stage.addEventListener("focusin", (e) => {
    const box = (e.target as HTMLElement).getBoundingClientRect();
    lookAt(box.left + box.width / 2, box.top + box.height / 2);
  });

  open(scene);
}
