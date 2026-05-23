/**
 * Standalone Leak Replay modal.
 *
 * Completely independent from the main overlay — opens as its own
 * full-screen dialog on top of everything. Closes on ESC, backdrop click,
 * or the close button.
 *
 * Privacy guarantee: receives only pre-masked `ReplayPreviewItem[]`.
 * Raw matched values are never passed here.
 */
import type { DetectionCategory, ReplayPreviewItem } from "@scamshield/shared-types";
import { t } from "../i18n";

// ── Category icons (shared with overlay) ─────────────────────────────────────

const CATEGORY_ICONS: Record<string, string> = {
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

const FALLBACK_ICON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;

// ── Category severity accent colour ──────────────────────────────────────────

const CATEGORY_ACCENT: Record<string, string> = {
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

// ── State ─────────────────────────────────────────────────────────────────────

let activeEscHandler: ((e: KeyboardEvent) => void) | null = null;

// ── Helpers ───────────────────────────────────────────────────────────────────

function esc(str: string): string {
  const d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
}

function categoryBadge(cat: DetectionCategory): string {
  const icon = CATEGORY_ICONS[cat] ?? FALLBACK_ICON;
  const accent = CATEGORY_ACCENT[cat] ?? "#6b7280";
  return `<span class="acc-lr-cat-badge" style="--cat-accent:${accent}">${icon}</span>`;
}

// ── Public API ────────────────────────────────────────────────────────────────

export function showLeakReplayModal(
  items: ReplayPreviewItem[],
  theme?: "light" | "dark",
): void {
  removeLeakReplayModal();

  const itemsHtml = items
    .map((item) => {
      const accent = CATEGORY_ACCENT[item.category] ?? "#6b7280";
      return `
      <div class="acc-lr-item" style="--cat-accent:${accent}">
        <div class="acc-lr-item-header">
          <span class="acc-lr-item-icon">${CATEGORY_ICONS[item.category] ?? FALLBACK_ICON}</span>
          <span class="acc-lr-item-exposure">${esc(item.exposureType)}</span>
        </div>
        <div class="acc-lr-item-value-row">
          <code class="acc-lr-item-value">${esc(item.maskedValue)}</code>
          <span class="acc-lr-item-blocked-chip">
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Blocked
          </span>
        </div>
        <p class="acc-lr-item-impact">${esc(item.possibleImpact)}</p>
      </div>`;
    })
    .join("");

  const modal = document.createElement("div");
  modal.id = "acc-lr-modal";
  modal.className = "acc-lr-backdrop";
  if (theme === "light") modal.setAttribute("data-theme", "light");
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "acc-lr-title");

  modal.innerHTML = `
    <div class="acc-lr-card">

      <div class="acc-lr-header">
        <div class="acc-lr-header-left">
          <div class="acc-lr-header-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
          </div>
          <div>
            <h2 class="acc-lr-title" id="acc-lr-title">${esc(t("overlay_lr_title"))}</h2>
            <p class="acc-lr-subtitle">${esc(t("overlay_lr_subtitle") || "What would have been sent")}</p>
          </div>
        </div>
        <button class="acc-lr-close" id="acc-lr-close" aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="acc-lr-status-bar">
        <div class="acc-lr-status-chip">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          ${esc(t("overlay_lr_blocked_status"))}
        </div>
        <span class="acc-lr-item-count">${items.length} ${items.length === 1 ? "data type" : "data types"} intercepted</span>
      </div>

      <div class="acc-lr-section-label">${esc(t("overlay_lr_what_exposed"))}</div>

      <div class="acc-lr-items">
        ${itemsHtml}
      </div>

      <div class="acc-lr-footer">
        <div class="acc-lr-privacy">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          ${esc(t("overlay_lr_privacy_note"))}
        </div>
      </div>

    </div>`;

  document.body.appendChild(modal);

  // Animate in (rAF ensures transition fires after append)
  requestAnimationFrame(() => {
    modal.classList.add("is-visible");
  });

  // Focus close button for accessibility
  (document.getElementById("acc-lr-close") as HTMLElement | null)?.focus();

  // Close on close button
  document.getElementById("acc-lr-close")?.addEventListener("click", removeLeakReplayModal);

  // Close on backdrop click
  modal.addEventListener("click", (e) => {
    if (e.target === modal) removeLeakReplayModal();
  });

  // Close on ESC
  const onEsc = (e: KeyboardEvent) => {
    if (e.key === "Escape") removeLeakReplayModal();
  };
  activeEscHandler = onEsc;
  document.addEventListener("keydown", onEsc);
}

export function removeLeakReplayModal(): void {
  const modal = document.getElementById("acc-lr-modal");
  if (modal) {
    modal.classList.remove("is-visible");
    // Wait for fade-out transition before removing
    modal.addEventListener("transitionend", () => modal.remove(), { once: true });
    // Fallback if transition doesn't fire
    setTimeout(() => modal.remove(), 300);
  }
  if (activeEscHandler) {
    document.removeEventListener("keydown", activeEscHandler);
    activeEscHandler = null;
  }
}
