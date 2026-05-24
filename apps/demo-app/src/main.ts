import "./style.css";
import { ScamShield } from "@scamshield/sdk-core";
import type { ScanResult } from "@scamshield/sdk-core";

// ── Static SDK initialisation (ROADMAP Feature 3 pattern) ────────────────────
//
//   ScamShield.init({ mode: "strict", enableReplay: true });
//   ScamShield.protectForm("#payment-form");
//
ScamShield.init({ mode: "strict", enableReplay: true });

// ── Block-only categories (mirrors extension behaviour) ───────────────────────

const BLOCK_ONLY_CATEGORIES = new Set(["secret", "credit_card", "iban"]);

function isOverridable(result: ScanResult): boolean {
  return !(
    result.risk.level === "critical" &&
    result.detection.categories.some((c) => BLOCK_ONLY_CATEGORIES.has(c))
  );
}


// ── Demo scenario tabs ───────────────────────────────────────────────────────

document.querySelectorAll<HTMLButtonElement>("[role='tab'][data-tab]").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".demo-tab-bar [role='tab']").forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    document.querySelectorAll<HTMLElement>(".demo-panel").forEach((p) => {
      p.classList.remove("active");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    const panelId = tab.getAttribute("aria-controls");
    if (panelId) document.getElementById(panelId)?.classList.add("active");
    hideResult();
  });
});

// ── Package manager tabs ──────────────────────────────────────────────────────

document.querySelectorAll<HTMLButtonElement>("[data-pkg]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const group = btn.closest(".pkg-tabs");
    if (!group) return;
    group.querySelectorAll("[data-pkg]").forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    const pkg = btn.dataset.pkg!;
    // Find the parent pkg-tab-group and toggle blocks inside it
    const tabGroup = group.closest(".pkg-tab-group");
    if (tabGroup) {
      tabGroup.querySelectorAll<HTMLElement>("[data-pkg-block]").forEach((block) => {
        block.hidden = block.dataset.pkgBlock !== pkg;
      });
    }
  });
});

// ── Copy to clipboard ─────────────────────────────────────────────────────────

document.querySelectorAll<HTMLButtonElement>(".copy-btn[data-copy]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const text = btn.dataset.copy!;
    try {
      await navigator.clipboard.writeText(text);
      const orig = btn.innerHTML;
      btn.textContent = "✓";
      btn.classList.add("copied");
      setTimeout(() => { btn.innerHTML = orig; btn.classList.remove("copied"); }, 1800);
    } catch { /* silent */ }
  });
});

// ── Sidebar active link tracking ──────────────────────────────────────────────

const sidebarLinks = document.querySelectorAll<HTMLAnchorElement>(".sidebar-link[href^='#']");
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        sidebarLinks.forEach((l) => l.classList.remove("active"));
        document
          .querySelector<HTMLAnchorElement>(`.sidebar-link[href="#${entry.target.id}"]`)
          ?.classList.add("active");
      }
    });
  },
  { rootMargin: "-20% 0% -70% 0%", threshold: 0 },
);
document.querySelectorAll<HTMLElement>(".doc-section[id]").forEach((s) => sectionObserver.observe(s));

// ── Result rendering ──────────────────────────────────────────────────────────

function hideResult(): void {
  const panel = document.getElementById("result-panel");
  if (panel) { panel.hidden = true; panel.className = "result-panel"; }
  const placeholder = document.getElementById("result-placeholder");
  if (placeholder) placeholder.hidden = false;
}

function aiLabelClass(label: string): string {
  if (label === "safe") return "ai-label--safe";
  if (label === "data_leakage") return "ai-label--warn";
  return "ai-label--block";
}

function showResult(result: ScanResult): void {
  const placeholder = document.getElementById("result-placeholder");
  if (placeholder) placeholder.hidden = true;
  const panel = document.getElementById("result-panel") as HTMLElement;
  const icon = document.getElementById("result-icon") as HTMLElement;
  const title = document.getElementById("result-title") as HTMLElement;
  const body = document.getElementById("result-body") as HTMLElement;

  panel.hidden = false;
  panel.className = "result-panel";

  if (result.isSafe) {
    panel.classList.add("is-safe");
    icon.textContent = "✓";
    title.textContent = "Safe — no sensitive data detected";
    body.innerHTML = `
      <p class="result-desc">No PII, credentials, or financial data found. Submission allowed.</p>
      ${renderAiVerdict(result)}
      ${renderSdkOutput(result)}`;
    return;
  }

  const action =
    result.shouldBlock ? "block" : "warn";

  panel.classList.add(action === "block" ? "is-block" : "is-warn");
  icon.textContent = action === "block" ? "⊘" : "⚠";
  title.textContent =
    action === "block"
      ? `Blocked — ${result.risk.level.toUpperCase()} risk · ${result.risk.score}/100`
      : `Warning — ${result.risk.level.toUpperCase()} risk · ${result.risk.score}/100`;

  const overridable = isOverridable(result);

  const chips = result.detection.categories
    .map((c) => `<span class="result-chip">${c.replace(/_/g, " ")}</span>`)
    .join("");

  const leakRows = result.leakPreview
    .map(
      (item) => `
      <div class="result-leak-row">
        <span class="result-leak-type">${item.exposureType}</span>
        <code class="result-leak-value">${item.maskedValue}</code>
        <span class="result-leak-impact">${item.possibleImpact}</span>
      </div>`,
    )
    .join("");

  const blockOnlyNotice = !overridable
    ? `<div class="result-block-only">
         <strong>Policy enforced — override not permitted.</strong>
         This combination (critical risk + API keys / credentials / financial data)
         is blocked regardless of user action. The SDK returns <code>shouldBlock: true</code>
         and the form submission has been prevented.
       </div>`
    : "";

  body.innerHTML = `
    <div class="result-chips">${chips}</div>
    <div class="result-section-label">Leak Replay — what would have been exposed</div>
    <div class="result-leak-list">${leakRows}</div>
    ${blockOnlyNotice}
    ${renderAiVerdict(result)}
    ${renderSdkOutput(result)}`;
}

function renderAiVerdict(result: ScanResult): string {
  const { aiRisk } = result;
  const confidencePct = Math.round(aiRisk.confidence * 100);
  const labelDisplay = aiRisk.label.replace(/_/g, " ");

  const explanationRows = aiRisk.explanation.length
    ? aiRisk.explanation
        .map((e) => `<li class="ai-explanation-item">${e}</li>`)
        .join("")
    : '<li class="ai-explanation-item ai-explanation-none">No suspicious signals detected.</li>';

  return `
    <div class="result-section-label">AI Context Classifier — action verdict</div>
    <div class="ai-verdict">
      <div class="ai-verdict-header">
        <span class="ai-label ${aiLabelClass(aiRisk.label)}">${labelDisplay}</span>
        <span class="ai-score">score ${aiRisk.score}/100</span>
        <span class="ai-confidence">${confidencePct}% confidence</span>
      </div>
      <ul class="ai-explanation">${explanationRows}</ul>
    </div>`;
}

function renderSdkOutput(result: ScanResult): string {
  return `
    <div class="result-sdk-output">
      <span class="result-sdk-label">SDK output</span>
      <code class="result-sdk-code">shouldBlock: <strong>${result.shouldBlock}</strong>
isSafe: <strong>${result.isSafe}</strong>
risk.level: <strong>${result.risk.level}</strong>
risk.score: <strong>${result.risk.score}</strong>
policy.finalAction: <strong>${result.policy.finalAction}</strong>
aiRisk.label: <strong>${result.aiRisk.label}</strong>
aiRisk.confidence: <strong>${result.aiRisk.confidence.toFixed(2)}</strong></code>
    </div>`;
}

// ── Form wiring ───────────────────────────────────────────────────────────────

function wireForm(
  formId: string,
  opts?: { pageTitle?: string; pageTextSnippet?: string; formLabels?: string[] },
): void {
  const form = document.getElementById(formId) as HTMLFormElement | null;
  if (!form) return;

  // protectForm fires onBlocked/onWarning for dangerous inputs (capture phase).
  // For safe inputs neither fires, so the submit listener below handles display.
  // Use a flag to prevent the safe-path listener from double-firing on warn.
  let handledByProtect = false;

  ScamShield.protectForm(`#${formId}`, {
    context: formId,
    pageContext: opts,
    onBlocked: (result) => {
      handledByProtect = true;
      showResult(result);
    },
    onWarning: (result) => {
      handledByProtect = true;
      showResult(result);
    },
  });

  // Runs in bubble phase (after the capture handler above).
  // Only executes if the submission was not already handled (i.e. safe input).
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (handledByProtect) {
      // Already shown by protectForm — just reset flag for next submission.
      handledByProtect = false;
      return;
    }

    const selector =
      "input[type=text], input[type=email], input[type=tel], input[type=number], textarea";
    const fields = form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(selector);
    const text = Array.from(fields)
      .map((f) => f.value)
      .filter(Boolean)
      .join("\n");

    const instance = ScamShield.getInstance();
    const result = instance.scan(text, {
      context: formId,
      userAction: "form_submit",
      formLabels: opts?.formLabels,
      pageTitle: opts?.pageTitle,
      pageTextSnippet: opts?.pageTextSnippet,
    });
    showResult(result);
  });
}

// Wire all four demo scenarios
wireForm("form-safe");
wireForm("form-pii");
wireForm("form-secrets");

// Phishing form — inject simulated page context so AI classifier detects scam_form
wireForm("form-phishing", {
  pageTitle: "URGENT: Your FNB account has been suspended — Verify now",
  pageTextSnippet:
    "Your account will be blocked unless you verify your identity immediately. " +
    "This is a limited-time action required by FNB Security. Enter your details below.",
  formLabels: ["password", "id number", "card number", "confirm pin"],
});


