import { SUPPORTED_TOOLS } from "@scamshield/shared-types";
import type { Prompt } from "@scamshield/shared-types";
import { t, hydrateI18n } from "../i18n";
import { guard, icon, type IconName } from "../ui/icons";
import {
  KIND_ORDER,
  kindIcon,
  kindLevel,
  kindName,
  toolName,
} from "../ui/details";

const DEFAULT_SERVER_URL = "http://localhost:3000";
const MAIL_TOOLS = new Set(["gmail", "outlook"]);
const MAX_RECENT = 4;

interface Detection {
  categories: string[];
  toolId: string;
  actionTaken: string;
  cleaned?: boolean;
  timestamp: string;
}

interface Stats {
  detections: number;
  blocked: number;
  overridden: number;
  cleaned: number;
}

const el = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;

function esc(text: string): string {
  const box = document.createElement("div");
  box.textContent = text;
  return box.innerHTML;
}

async function init() {
  hydrateI18n();
  for (const box of document.querySelectorAll<HTMLElement>("[data-guard]")) {
    box.innerHTML = guard(Number(box.dataset.guard));
  }
  for (const box of document.querySelectorAll<HTMLElement>("[data-icon]")) {
    box.innerHTML = icon(box.dataset.icon as IconName, 15);
  }
  el("versionLabel").textContent = chrome.runtime.getManifest().version;

  await initTheme();
  initTabs();
  initPrompts();
  void initCompany();

  chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) =>
    showPage(tab?.url),
  );
  chrome.runtime.sendMessage({ type: "GET_STATS" }, (response) => {
    const recent = (response?.recent ?? []) as Detection[];
    const stats = response?.stats as Stats | undefined;
    el("empty").hidden = recent.length > 0;
    el("recent").hidden = recent.length === 0;
    el("today").hidden = !stats?.detections;
    if (stats) showToday(stats);
    showRecent(recent);
  });
}

// ── Theme ────────────────────────────────────────────────────────────────────

async function initTheme() {
  const { theme } = await chrome.storage.local.get("theme");
  const apply = (next: "light" | "dark") => {
    document.documentElement.dataset.theme = next;
    el("themeToggle").innerHTML = icon(next === "light" ? "moon" : "sun", 17);
  };
  const system = matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
  apply(theme === "light" || theme === "dark" ? theme : system);

  el("themeToggle").addEventListener("click", () => {
    const next =
      document.documentElement.dataset.theme === "light" ? "dark" : "light";
    apply(next);
    void chrome.storage.local.set({ theme: next });
  });
}

// ── Tabs ─────────────────────────────────────────────────────────────────────

function initTabs() {
  const tabs = document.querySelectorAll<HTMLElement>("[role=tab]");
  for (const tab of tabs) {
    tab.addEventListener("click", () => {
      for (const other of tabs) {
        other.setAttribute("aria-selected", String(other === tab));
        el(other.getAttribute("aria-controls")!).hidden = other !== tab;
      }
    });
  }
}

// ── Is this page protected? ──────────────────────────────────────────────────

function showPage(url: string | undefined) {
  const host = url ? new URL(url).hostname : "";
  const tool = SUPPORTED_TOOLS.find(
    (s) => host === s.domain || host.endsWith(`.${s.domain}`),
  );

  if (tool) {
    el("hero").dataset.state = "on";
    el("heroTitle").textContent = t("hero_on", [toolName(tool.key)]);
    el("heroText").textContent = t(
      MAIL_TOOLS.has(tool.key) ? "hero_on_sub_mail" : "hero_on_sub_chat",
    );
    return;
  }

  el("heroTitle").textContent = t("hero_ready");
  el("heroText").textContent = t("hero_ready_sub");
  const sites = new Map<string, string>();
  for (const s of SUPPORTED_TOOLS)
    if (!sites.has(s.key)) sites.set(s.key, s.domain);
  for (const [key, domain] of sites) {
    const button = document.createElement("button");
    button.textContent = toolName(key);
    button.addEventListener("click", () =>
      chrome.tabs.create({ url: `https://${domain}/` }),
    );
    el("sites").append(button);
  }
}

// ── Today and recent ─────────────────────────────────────────────────────────

function showToday(stats: Stats) {
  const sent = stats.overridden;
  const cleaned = stats.cleaned;
  const stopped = stats.detections - sent - cleaned;
  el("statCaught").textContent = String(stats.detections);
  el("statStopped").textContent = String(stopped);
  el("statCleaned").textContent = String(cleaned);
  el("statSent").textContent = String(sent);
  el("split").innerHTML = Object.entries({ stopped, cleaned, sent })
    .filter(([, n]) => n > 0)
    .map(([kind, n]) => `<i data-kind="${kind}" style="--n:${n}"></i>`)
    .join("");
}

function showRecent(detections: Detection[]) {
  el("recentList").innerHTML = detections
    .slice(0, MAX_RECENT)
    .map((d) => {
      const [worst, ...rest] = [...d.categories].sort(
        (a, b) => KIND_ORDER.indexOf(a) - KIND_ORDER.indexOf(b),
      );
      const outcome =
        d.actionTaken !== "allow_after_warning"
          ? "stopped"
          : d.cleaned
            ? "cleaned"
            : "sent";
      const more = rest.length
        ? ` <i>${esc(t("more_kinds", [String(rest.length)]))}</i>`
        : "";
      return `
        <li title="${esc(d.categories.map(kindName).join(", "))}">
          <span class="tile" data-level="${kindLevel(worst)}">${icon(kindIcon(worst), 17)}</span>
          <div><b>${esc(kindName(worst))}${more}</b><small>${esc(toolName(d.toolId))} · ${timeAgo(d.timestamp)}</small></div>
          <span class="outcome" data-kind="${outcome}">${esc(t(`stat_${outcome}`))}</span>
        </li>`;
    })
    .join("");
}

function timeAgo(iso: string): string {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return t("time_now");
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} h`;
  return new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });
}

// ── Company dashboard ────────────────────────────────────────────────────────

async function initCompany() {
  const stored = await chrome.storage.local.get(["authToken", "serverUrl"]);
  const showConnected = () => {
    el("connectForm").hidden = true;
    el("dashboardBtn").hidden = false;
    el("companyState").textContent = t("connect_on");
  };
  if (stored.authToken) showConnected();

  el("dashboardBtn").addEventListener("click", async () => {
    const { serverUrl } = await chrome.storage.local.get("serverUrl");
    chrome.tabs.create({
      url: (serverUrl as string | undefined) ?? DEFAULT_SERVER_URL,
    });
  });
  el("connectForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const authToken = el<HTMLInputElement>("tokenInput").value.trim();
    if (!authToken) return el("tokenInput").focus();
    const serverUrl =
      el<HTMLInputElement>("serverUrl").value.trim() || DEFAULT_SERVER_URL;
    await chrome.storage.local.set({ authToken, serverUrl });
    showConnected();
  });
}

// ── Prompts ──────────────────────────────────────────────────────────────────

/** The prompt that is being changed, or null for a new one. */
let editing: Prompt | null = null;

function initPrompts() {
  loadPrompts();
  el("addPromptBtn").addEventListener("click", () => openPromptForm(null));
  el("promptCancelBtn").addEventListener("click", closePromptForm);
  el("promptForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = el<HTMLInputElement>("promptTitleInput").value.trim();
    const content = el<HTMLTextAreaElement>("promptContentInput").value.trim();
    if (!title || !content) return;
    const prompt: Prompt = {
      id: editing?.id ?? `p-${Date.now()}`,
      title,
      content,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    };
    chrome.runtime.sendMessage({ type: "SAVE_PROMPT", payload: prompt }, () => {
      closePromptForm();
      loadPrompts();
    });
  });
}

function loadPrompts() {
  chrome.runtime.sendMessage({ type: "GET_PROMPTS" }, (response) => {
    const company = (response?.company ?? []) as Prompt[];
    const personal = (response?.personal ?? []) as Prompt[];
    el("companyPromptsSection").hidden = company.length === 0;
    el("companyPromptsList").replaceChildren(
      ...company.map((p) => promptCard(p, false)),
    );
    el("personalPromptsList").replaceChildren(
      ...personal.map((p) => promptCard(p, true)),
    );
    el("promptsEmpty").hidden = personal.length > 0;
  });
}

function promptCard(prompt: Prompt, personal: boolean): HTMLElement {
  const card = document.createElement("li");
  const tool = (name: string, symbol: IconName) =>
    `<button data-do="${name}" title="${esc(t(`btn_${name}_title`))}" aria-label="${esc(t(`btn_${name}_title`))}">${icon(symbol, 15)}</button>`;
  card.innerHTML = `
    <b>${esc(prompt.title)}</b>
    <p>${esc(prompt.content)}</p>
    <div class="tools">
      ${personal ? tool("edit", "pencil") + tool("delete", "trash") : ""}
      <button class="btn" data-do="use">${esc(t("btn_use"))}</button>
    </div>`;

  const on = (name: string, run: () => void) =>
    card.querySelector(`[data-do=${name}]`)?.addEventListener("click", run);
  on("use", () => insertPrompt(prompt));
  on("edit", () => openPromptForm(prompt));
  on("delete", () =>
    chrome.runtime.sendMessage(
      { type: "DELETE_PROMPT", payload: { id: prompt.id } },
      loadPrompts,
    ),
  );
  return card;
}

function insertPrompt(prompt: Prompt) {
  const message = {
    type: "INSERT_PROMPT",
    payload: { content: prompt.content },
  };
  chrome.runtime.sendMessage(message, (result) => {
    if (result?.success) window.close();
    else el("insertNote").hidden = false;
  });
}

function openPromptForm(prompt: Prompt | null) {
  editing = prompt;
  el("promptFormTitle").textContent = t(
    prompt ? "prompt_form_edit" : "prompt_form_new",
  );
  el<HTMLInputElement>("promptTitleInput").value = prompt?.title ?? "";
  el<HTMLTextAreaElement>("promptContentInput").value = prompt?.content ?? "";
  el("promptForm").hidden = false;
  el("promptsEmpty").hidden = true;
  el("promptTitleInput").focus();
}

function closePromptForm() {
  editing = null;
  el("promptForm").hidden = true;
  el("promptsEmpty").hidden = el("personalPromptsList").children.length > 0;
}

void init();
