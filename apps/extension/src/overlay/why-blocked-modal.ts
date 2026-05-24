/**
 * "Why was this blocked?" detail modal.
 *
 * Opens as a full-screen dialog showing the complete threat analysis behind
 * a block/warn decision — detected categories with risk explanations, risk
 * engine signals, AI behaviour analysis, and triggered policy reasons.
 *
 * Design language mirrors the Leak Replay modal for visual consistency.
 */
import type { DetectionCategory, RiskSignal, AiActionRisk } from "@scamshield/shared-types";
import { t } from "../i18n";

// ── Options ───────────────────────────────────────────────────────────────────

export interface WhyBlockedOptions {
  categories: DetectionCategory[];
  reasons: string[];
  riskScore?: number;
  riskLevel?: string;
  riskSignals?: RiskSignal[];
  aiRisk?: AiActionRisk;
  theme?: "light" | "dark";
}

// ── Category icons (Lucide-style, 15×15) ─────────────────────────────────────

const CAT_ICONS: Record<string, string> = {
  email: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  phone: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12 19.79 19.79 0 0 1 1.08 3.18 2 2 0 0 1 3.07 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16l.92.92z"/></svg>`,
  iban: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>`,
  swift_bic: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><path d="M6 15h12"/></svg>`,
  credit_card: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>`,
  address: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  customer_id: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M16 12h.01M12 12h.01M8 12h.01"/></svg>`,
  employee_id: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  secret: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>`,
  hr_data: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  custom_keyword: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
};

const FALLBACK_CAT_ICON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;

// ── Category accent colours ───────────────────────────────────────────────────

const CAT_ACCENT: Record<string, string> = {
  secret: "#ef4444",
  credit_card: "#f97316",
  iban: "#f97316",
  swift_bic: "#eab308",
  hr_data: "#a855f7",
  email: "#3b82f6",
  phone: "#3b82f6",
  address: "#6366f1",
  employee_id: "#14b8a6",
  customer_id: "#14b8a6",
  custom_keyword: "#6b7280",
};

// ── Signal icons (12×12) ──────────────────────────────────────────────────────

const SIG_ICONS: Record<string, string> = {
  category_criticality: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  volume: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
  category_correlation: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`,
  destination_risk: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
};

// ── AI label display names ────────────────────────────────────────────────────

const AI_LABEL_DISPLAY: Record<string, string> = {
  data_leakage: "Data Leakage",
  credential_theft: "Credential Theft",
  scam_form: "Scam Form",
  suspicious_link: "Suspicious Link",
};

const AI_LABEL_COLORS: Record<string, string> = {
  data_leakage: "#3b82f6",
  credential_theft: "#ef4444",
  scam_form: "#f59e0b",
  suspicious_link: "#f97316",
};

// ── State ─────────────────────────────────────────────────────────────────────

let activeEscHandler: ((e: KeyboardEvent) => void) | null = null;

// ── Helpers ───────────────────────────────────────────────────────────────────

function esc(str: string): string {
  const d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
}

// ── Public API ────────────────────────────────────────────────────────────────

export function showWhyBlockedModal(opts: WhyBlockedOptions): void {
  removeWhyBlockedModal();

  const threatCount =
    opts.categories.length +
    (opts.aiRisk && opts.aiRisk.label !== "safe" ? 1 : 0) +
    (opts.reasons.length > 0 ? 1 : 0);

  // ── Category cards ─────────────────────────────────────────────────────────
  const categoriesHtml = opts.categories.length
    ? `
    <div class="acc-wb-section-label">${esc(t("overlay_section_detected_data"))}</div>
    <div class="acc-wb-cat-list">
      ${opts.categories
        .map((cat) => {
          const icon = CAT_ICONS[cat] ?? FALLBACK_CAT_ICON;
          const accent = CAT_ACCENT[cat] ?? "#6b7280";
          const label = t(`category_${cat}`) || cat;
          const risk = t(`category_${cat}_risk`);
          const recommendation = t(`category_${cat}_action`);
          return `
          <div class="acc-wb-cat-card" style="--wb-accent:${accent}">
            <div class="acc-wb-cat-header">
              <span class="acc-wb-cat-icon">${icon}</span>
              <span class="acc-wb-cat-name">${esc(label)}</span>
            </div>
            ${risk ? `<p class="acc-wb-cat-risk">${esc(risk)}</p>` : ""}
            ${recommendation ? `
            <div class="acc-wb-cat-rec">
              <span class="acc-wb-cat-rec-label">${esc(t("overlay_recommendation_label"))}</span>
              ${esc(recommendation)}
            </div>` : ""}
          </div>`;
        })
        .join("")}
    </div>`
    : "";

  // ── Risk signals ───────────────────────────────────────────────────────────
  const signalsHtml =
    opts.riskSignals && opts.riskSignals.length > 0
      ? `
    <div class="acc-wb-section-label">${esc(t("overlay_risk_signals_label"))}</div>
    <div class="acc-wb-signals">
      ${opts.riskSignals
        .map((sig) => {
          const icon = SIG_ICONS[sig.signal] ?? SIG_ICONS.category_criticality;
          return `
          <div class="acc-wb-signal-row">
            <span class="acc-wb-signal-icon">${icon}</span>
            <span class="acc-wb-signal-desc">${esc(sig.description)}</span>
            <span class="acc-wb-signal-pts">+${sig.weight}</span>
          </div>`;
        })
        .join("")}
    </div>`
      : "";

  // ── AI analysis ────────────────────────────────────────────────────────────
  const aiHtml =
    opts.aiRisk && opts.aiRisk.label !== "safe"
      ? (() => {
          const color = AI_LABEL_COLORS[opts.aiRisk.label] ?? "#6b7280";
          const displayLabel =
            AI_LABEL_DISPLAY[opts.aiRisk.label] ??
            opts.aiRisk.label.replace(/_/g, " ");
          return `
    <div class="acc-wb-section-label">AI Analysis</div>
    <div class="acc-wb-ai-card" style="--wb-accent:${color}">
      <div class="acc-wb-ai-header">
        <span class="acc-wb-ai-label">${esc(displayLabel)}</span>
        <div class="acc-wb-ai-scores">
          <span class="acc-wb-ai-score">${Math.round(opts.aiRisk.score)}/100</span>
          <span class="acc-wb-ai-conf">${Math.round(opts.aiRisk.confidence * 100)}% confidence</span>
        </div>
      </div>
      <div class="acc-wb-ai-score-bar">
        <div class="acc-wb-ai-score-fill" style="width:${Math.round(opts.aiRisk.score)}%"></div>
      </div>
      ${
        opts.aiRisk.explanation.length > 0
          ? `<ul class="acc-wb-ai-reasons">
          ${opts.aiRisk.explanation.map((e) => `<li>${esc(e)}</li>`).join("")}
        </ul>`
          : ""
      }
    </div>`;
        })()
      : "";

  // ── Policy reasons ─────────────────────────────────────────────────────────
  const policiesHtml = opts.reasons.length
    ? `
    <div class="acc-wb-section-label">${esc(t("overlay_triggered_policies"))}</div>
    <div class="acc-wb-policies">
      ${opts.reasons
        .map(
          (r) => `
        <div class="acc-wb-policy-row">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          <span>${esc(r)}</span>
        </div>`,
        )
        .join("")}
    </div>`
    : "";

  // ── Risk score summary ────────────────────────────────────────────────────
  const riskLabel =
    opts.riskLevel === "critical"
      ? "Critical Risk"
      : opts.riskLevel === "high"
        ? "High Risk"
        : opts.riskLevel === "medium"
          ? "Medium Risk"
          : "Suspicious";

  const scoreHtml =
    opts.riskScore != null
      ? `
    <div class="acc-wb-score-row">
      <div class="acc-wb-score-bar">
        <div class="acc-wb-score-fill" style="width:${opts.riskScore}%"></div>
      </div>
      <span class="acc-wb-score-value">${opts.riskScore}/100</span>
    </div>`
      : "";

  // ── Build modal ────────────────────────────────────────────────────────────
  const modal = document.createElement("div");
  modal.id = "acc-wb-modal";
  modal.className = "acc-wb-backdrop";
  if (opts.theme === "light") modal.setAttribute("data-theme", "light");
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "acc-wb-title");

  modal.innerHTML = `
    <div class="acc-wb-card">

      <div class="acc-wb-header">
        <div class="acc-wb-header-left">
          <div class="acc-wb-header-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              <line x1="12" y1="8" x2="12" y2="13"/>
              <circle cx="12" cy="16.5" r="0.6" fill="currentColor" stroke="none"/>
            </svg>
          </div>
          <div>
            <h2 class="acc-wb-title" id="acc-wb-title">${esc(t("overlay_why_blocked"))}</h2>
            <p class="acc-wb-subtitle">Full threat analysis for this interception</p>
          </div>
        </div>
        <button class="acc-wb-close" id="acc-wb-close" aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="acc-wb-status-bar">
        <div class="acc-wb-status-chip">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          ${esc(riskLabel)}
        </div>
        ${scoreHtml}
        <span class="acc-wb-threat-count">${threatCount} ${threatCount === 1 ? "threat" : "threats"} detected</span>
      </div>

      <div class="acc-wb-body">
        ${categoriesHtml}
        ${signalsHtml}
        ${aiHtml}
        ${policiesHtml}
      </div>

      <div class="acc-wb-footer">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        Analysis processed locally — no data leaves your device
      </div>

    </div>`;

  document.body.appendChild(modal);

  requestAnimationFrame(() => {
    modal.classList.add("is-visible");
  });

  (document.getElementById("acc-wb-close") as HTMLElement | null)?.focus();

  document.getElementById("acc-wb-close")?.addEventListener("click", removeWhyBlockedModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) removeWhyBlockedModal();
  });

  const onEsc = (e: KeyboardEvent) => {
    if (e.key === "Escape") removeWhyBlockedModal();
  };
  activeEscHandler = onEsc;
  document.addEventListener("keydown", onEsc);
}

export function removeWhyBlockedModal(): void {
  const modal = document.getElementById("acc-wb-modal");
  if (modal) {
    modal.classList.remove("is-visible");
    modal.addEventListener("transitionend", () => modal.remove(), { once: true });
    setTimeout(() => modal.remove(), 320);
  }
  if (activeEscHandler) {
    document.removeEventListener("keydown", activeEscHandler);
    activeEscHandler = null;
  }
}
