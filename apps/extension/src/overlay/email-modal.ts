/**
 * ScamShield — Email Scan Modal & Link Warning Modal
 *
 * Two professional, animated full-screen modals for email reading protection:
 *
 * 1. showEmailScanModal() — fires when a suspicious email is opened.
 *    Shows detected threat breakdown, risk score, and requires the user
 *    to explicitly choose between "Protect me — go back" and
 *    "I understand — continue reading" before accessing the email.
 *
 * 2. showLinkWarningModal() — fires when the user clicks a suspicious link
 *    inside an email body. Requires explicit confirmation to proceed.
 *
 * CSS lives in overlay.css (loaded by the manifest) using prefix ss-em- / ss-lw-.
 */

// ── Helpers ───────────────────────────────────────────────────────────────────

function esc(str: string): string {
  const d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
}

// ── Inline SVG icons ──────────────────────────────────────────────────────────

const ICON_SHIELD_BLOCK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="9.5" y1="9.5" x2="14.5" y2="14.5"/><line x1="14.5" y1="9.5" x2="9.5" y2="14.5"/></svg>`;
const ICON_SHIELD_WARN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="13"/><circle cx="12" cy="16.5" r="0.6" fill="currentColor" stroke="none"/></svg>`;
const ICON_URGENCY = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
const ICON_BRAND = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
const ICON_LINK_SUSP = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`;
const ICON_SHIELD_SMALL = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
const ICON_LOCK_SMALL = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;

// ── Threat icon + label picker ────────────────────────────────────────────────

function pickThreatMeta(reason: string): { icon: string; label: string } {
  const r = reason.toLowerCase();
  if (r.includes("urgency") || r.includes("urgent") || r.includes("pressure"))
    return { icon: ICON_URGENCY, label: "Urgency Pressure" };
  if (r.includes("brand") || r.includes("impersonat"))
    return { icon: ICON_BRAND, label: "Brand Impersonation" };
  if (r.includes("link") || r.includes("suspicious") || r.includes("domain"))
    return { icon: ICON_LINK_SUSP, label: "Suspicious Link" };
  if (r.includes("phish"))
    return { icon: ICON_SHIELD_BLOCK, label: "Phishing Attempt" };
  return { icon: ICON_URGENCY, label: "Suspicious Signal" };
}

// ── Types ─────────────────────────────────────────────────────────────────────

export interface EmailScanOptions {
  subject: string;
  score: number;
  label: string;
  reasons: string[];
  suspiciousLinks?: string[];
}

export interface LinkWarningOptions {
  url: string;
  reasons: string[];
  score?: number;
}

// ── Email Scan Modal ──────────────────────────────────────────────────────────

export function showEmailScanModal(opts: EmailScanOptions): Promise<boolean> {
  // Remove any stale instance first
  document.getElementById("ss-em-backdrop")?.remove();

  const isHighRisk = opts.score >= 70;
  const riskLabel =
    opts.score >= 85
      ? "Critical Risk"
      : opts.score >= 70
        ? "High Risk"
        : opts.score >= 45
          ? "Medium Risk"
          : "Suspicious Activity";

  const modClass = isHighRisk ? "" : " ss-em--warn";

  // Threat rows
  const threatsHtml = opts.reasons
    .slice(0, 4)
    .map((reason) => {
      const { icon, label } = pickThreatMeta(reason);
      return `
      <div class="ss-em-threat-row${modClass}">
        <div class="ss-em-threat-icon${modClass}">${icon}</div>
        <div class="ss-em-threat-body">
          <div class="ss-em-threat-label">${esc(label)}</div>
          <div class="ss-em-threat-desc">${esc(reason)}</div>
        </div>
      </div>`;
    })
    .join("");

  // Suspicious links
  const linksHtml =
    opts.suspiciousLinks && opts.suspiciousLinks.length > 0
      ? `
    <div class="ss-em-section-label">Suspicious Links Found</div>
    <div class="ss-em-links">
      ${opts.suspiciousLinks
        .slice(0, 4)
        .map(
          (link) => `
        <div class="ss-em-link-row">
          <span class="ss-em-link-dot"></span>
          <code class="ss-em-link-url">${esc(link.length > 72 ? link.slice(0, 72) + "…" : link)}</code>
        </div>`,
        )
        .join("")}
    </div>`
      : "";

  const subjectHtml = opts.subject
    ? `<p class="ss-em-email-subject">"${esc(opts.subject.length > 80 ? opts.subject.slice(0, 80) + "…" : opts.subject)}"</p>`
    : "";

  return new Promise((resolve) => {
    const backdrop = document.createElement("div");
    backdrop.id = "ss-em-backdrop";
    backdrop.className = "ss-em-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "ss-em-title");

    backdrop.innerHTML = `
      <div class="ss-em-card${modClass}">

        <div class="ss-em-shimmer-bar${modClass}"></div>

        <div class="ss-em-hero${modClass}">
          <div class="ss-em-icon-wrap">
            <div class="ss-em-icon-glow${modClass}"></div>
            <div class="ss-em-icon${modClass}">
              ${isHighRisk ? ICON_SHIELD_BLOCK : ICON_SHIELD_WARN}
            </div>
          </div>

          <div class="ss-em-risk-badge${modClass}">
            <span class="ss-em-risk-dot"></span>
            ${esc(riskLabel)} &middot; ${opts.score}/100
          </div>

          <h2 class="ss-em-title" id="ss-em-title">ScamShield Alert</h2>
          <p class="ss-em-message">This email contains suspicious signals that may indicate a phishing attempt, scam, or identity theft.</p>
          ${subjectHtml}

          <div class="ss-em-score-bar">
            <div class="ss-em-score-fill${modClass}" style="width:${opts.score}%"></div>
          </div>
          <p class="ss-em-score-caption">Threat score: ${opts.score} / 100</p>
        </div>

        <div class="ss-em-body">
          <div class="ss-em-section-label">Threats Detected</div>
          <div class="ss-em-threats">${threatsHtml}</div>
          ${linksHtml}
        </div>

        <div class="ss-em-actions">
          <button class="ss-em-btn ss-em-btn--safe" id="ss-em-back">
            ${ICON_SHIELD_BLOCK}
            Protect Me — Go Back to Inbox
          </button>
          <button class="ss-em-btn ss-em-btn--risk" id="ss-em-continue">
            I understand the risk — Continue Reading
          </button>
        </div>

        <div class="ss-em-footer">
          ${ICON_LOCK_SMALL}
          ScamShield AI Email Protection &nbsp;·&nbsp; Analysis is fully local
        </div>

      </div>`;

    document.body.appendChild(backdrop);

    // Animate in
    requestAnimationFrame(() => backdrop.classList.add("is-visible"));

    const cleanup = () => {
      backdrop.classList.remove("is-visible");
      backdrop.addEventListener("transitionend", () => backdrop.remove(), { once: true });
      setTimeout(() => backdrop.remove(), 320);
    };

    (document.getElementById("ss-em-back") as HTMLElement | null)?.focus();

    document.getElementById("ss-em-back")?.addEventListener("click", () => {
      cleanup();
      // Attempt SPA back-navigation so user leaves the dangerous email
      try { window.history.back(); } catch { /* ignore */ }
      resolve(false);
    });

    document.getElementById("ss-em-continue")?.addEventListener("click", () => {
      cleanup();
      resolve(true);
    });

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        document.removeEventListener("keydown", onEsc);
        cleanup();
        try { window.history.back(); } catch { /* ignore */ }
        resolve(false);
      }
    };
    document.addEventListener("keydown", onEsc);

    // Backdrop click = protect (go back)
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        document.removeEventListener("keydown", onEsc);
        cleanup();
        try { window.history.back(); } catch { /* ignore */ }
        resolve(false);
      }
    });
  });
}

// ── Link Warning Modal ────────────────────────────────────────────────────────

export function showLinkWarningModal(opts: LinkWarningOptions): Promise<boolean> {
  document.getElementById("ss-lw-backdrop")?.remove();

  const score = Math.min(opts.score ?? 65, 100);
  const shortUrl = opts.url.length > 68 ? opts.url.slice(0, 68) + "…" : opts.url;

  const reasonsHtml = opts.reasons
    .slice(0, 5)
    .map(
      (r) => `
    <div class="ss-lw-reason">
      <span class="ss-lw-reason-dot"></span>
      <span>${esc(r)}</span>
    </div>`,
    )
    .join("");

  return new Promise((resolve) => {
    const backdrop = document.createElement("div");
    backdrop.id = "ss-lw-backdrop";
    backdrop.className = "ss-lw-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "ss-lw-title");

    backdrop.innerHTML = `
      <div class="ss-lw-card">

        <div class="ss-em-shimmer-bar"></div>

        <div class="ss-lw-header">
          <div class="ss-lw-header-icon">${ICON_SHIELD_BLOCK}</div>
          <div class="ss-lw-header-text">
            <h2 class="ss-lw-title" id="ss-lw-title">Suspicious Link Blocked</h2>
            <p class="ss-lw-subtitle">ScamShield intercepted a potentially dangerous URL</p>
          </div>
        </div>

        <div class="ss-lw-body">

          <div class="ss-lw-url-box">
            <span class="ss-lw-url-label">URL</span>
            <code class="ss-lw-url-value">${esc(shortUrl)}</code>
          </div>

          <div class="ss-lw-score-row">
            <div class="ss-lw-score-bar">
              <div class="ss-lw-score-fill" style="width:${score}%"></div>
            </div>
            <span class="ss-lw-score-text">${score}/100 risk</span>
          </div>

          <div class="ss-lw-reasons">${reasonsHtml}</div>

        </div>

        <div class="ss-lw-actions">
          <button class="ss-em-btn ss-em-btn--safe" id="ss-lw-back">
            ${ICON_SHIELD_BLOCK}
            Go Back (Recommended)
          </button>
          <button class="ss-lw-proceed-btn" id="ss-lw-proceed">
            Proceed at my own risk
          </button>
        </div>

        <div class="ss-em-footer">
          ${ICON_SHIELD_SMALL}
          ScamShield Link Protection
        </div>

      </div>`;

    document.body.appendChild(backdrop);
    requestAnimationFrame(() => backdrop.classList.add("is-visible"));

    const cleanup = () => {
      backdrop.classList.remove("is-visible");
      backdrop.addEventListener("transitionend", () => backdrop.remove(), { once: true });
      setTimeout(() => backdrop.remove(), 320);
    };

    (document.getElementById("ss-lw-back") as HTMLElement | null)?.focus();

    document.getElementById("ss-lw-back")?.addEventListener("click", () => {
      cleanup();
      resolve(false);
    });

    document.getElementById("ss-lw-proceed")?.addEventListener("click", () => {
      cleanup();
      resolve(true);
    });

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        document.removeEventListener("keydown", onEsc);
        cleanup();
        resolve(false);
      }
    };
    document.addEventListener("keydown", onEsc);

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        document.removeEventListener("keydown", onEsc);
        cleanup();
        resolve(false);
      }
    });
  });
}
