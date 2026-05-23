import { ScamShield } from "@scamshield/sdk-core";
import type { ScanResult } from "@scamshield/sdk-core";

// ── SDK instance ──────────────────────────────────────────────────────────────

const shield = new ScamShield({
  // Empty policies = detection-only mode; risk engine drives recommendations.
  policies: [],
});

// ── Block-only categories (matches extension behaviour) ───────────────────────

const BLOCK_ONLY_CATEGORIES = new Set(["secret", "credit_card", "iban"]);

function isOverridable(result: ScanResult): boolean {
  return !(
    result.risk.level === "critical" &&
    result.detection.categories.some((c) => BLOCK_ONLY_CATEGORIES.has(c))
  );
}

// ── Tab switching ─────────────────────────────────────────────────────────────

document.querySelectorAll<HTMLButtonElement>(".demo-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    // Deactivate all
    document.querySelectorAll(".demo-tab").forEach((t) => {
      t.classList.remove("is-active");
      t.setAttribute("aria-selected", "false");
    });
    document.querySelectorAll<HTMLElement>(".demo-panel").forEach((p) => {
      p.classList.remove("is-active");
      p.hidden = true;
    });

    // Activate selected
    tab.classList.add("is-active");
    tab.setAttribute("aria-selected", "true");
    const panelId = `panel-${tab.dataset.tab}`;
    const panel = document.getElementById(panelId);
    if (panel) {
      panel.classList.add("is-active");
      panel.hidden = false;
    }

    hideResult();
  });
});

// ── Result rendering ──────────────────────────────────────────────────────────

function hideResult() {
  const panel = document.getElementById("result-panel") as HTMLElement;
  panel.hidden = true;
  panel.classList.remove("is-safe", "is-warn", "is-block");
}

function showResult(result: ScanResult, formId: string): void {
  const panel = document.getElementById("result-panel") as HTMLElement;
  const icon = document.getElementById("result-icon") as HTMLElement;
  const title = document.getElementById("result-title") as HTMLElement;
  const body = document.getElementById("result-body") as HTMLElement;

  panel.hidden = false;
  panel.classList.remove("is-safe", "is-warn", "is-block");

  if (result.isSafe) {
    panel.classList.add("is-safe");
    icon.textContent = "✓";
    title.textContent = "Safe — no sensitive data detected";
    body.innerHTML = `<p class="result-desc">No PII, credentials, or financial data found. Submission allowed.</p>`;
    return;
  }

  const action = result.policy.finalAction === "block" || result.risk.recommendation === "block"
    ? "block"
    : "warn";

  panel.classList.add(action === "block" ? "is-block" : "is-warn");
  icon.textContent = action === "block" ? "⊘" : "⚠";
  title.textContent = action === "block"
    ? `Blocked — ${result.risk.level.toUpperCase()} risk · ${result.risk.score}/100`
    : `Warning — ${result.risk.level.toUpperCase()} risk · ${result.risk.score}/100`;

  const overridable = isOverridable(result);

  // Category chips
  const chips = result.detection.categories
    .map((c) => `<span class="result-chip">${c.replace(/_/g, " ")}</span>`)
    .join("");

  // Leak preview rows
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

  const overrideNotice = !overridable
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
    ${overrideNotice}
    <div class="result-sdk-output">
      <span class="result-sdk-label">SDK output</span>
      <code class="result-sdk-code">shouldBlock: <strong>${result.shouldBlock}</strong>
isSafe: <strong>${result.isSafe}</strong>
risk.level: <strong>${result.risk.level}</strong>
risk.score: <strong>${result.risk.score}</strong>
policy.finalAction: <strong>${result.policy.finalAction}</strong></code>
    </div>`;
}

// ── Form protection ───────────────────────────────────────────────────────────

function wireForm(formId: string): void {
  const form = document.getElementById(formId) as HTMLFormElement | null;
  if (!form) return;

  shield.protectForm(form, {
    context: formId,
    onBlocked: (result) => showResult(result, formId),
    onWarning: (result) => showResult(result, formId),
  });

  // Also allow for safe submission feedback
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    // If we get here, ScamShield allowed it (isSafe or warn without block)
    const selector = "input[type=text], input[type=email], textarea";
    const fields = form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(selector);
    const text = Array.from(fields).map((f) => f.value).filter(Boolean).join("\n");
    const result = shield.scan(text, formId);
    showResult(result, formId);
  });
}

wireForm("form-safe");
wireForm("form-pii");
wireForm("form-secrets");
