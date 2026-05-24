# ScamShield — Project Status Audit
**Date:** 2026-05-24  
**Build:**  All 8 packages — 0 errors  
**Tests:**  102 passing, 0 failing (detection: 51, policy: 13, risk: 9, replay-preview: 29)

---

## Current Architecture (What Exists) 

```
apps/
  extension/       Chrome/Edge MV3 browser extension
  demo-app/        Vite + TS demo, 3 form scenarios

packages/
  shared-types/    All shared TypeScript types
  detection-engine/  Regex-based PII/secret detection
  policy-engine/   Organisation policy evaluation
  risk-engine/     Composite 0–100 risk scoring
  replay-engine/   Replay records + masked Leak Replay preview
  sdk-core/        ScamShield class (scan / protectForm / autoProtect)
```

---

## Package-by-Package Status

### `packages/shared-types` ✅ COMPLETE
All type definitions in use across the monorepo.

| Type | Purpose |
|---|---|
| `DetectionCategory` | 11 categories: secret, credit_card, iban, swift_bic, hr_data, email, phone, address, employee_id, customer_id, custom_keyword |
| `DetectionMatch / DetectionResult` | Raw detection output |
| `PolicyAction` | allow / warn / block |
| `Policy / PolicyEvaluationResult` | Org policy schema |
| `RiskLevel / RiskSignal / RiskResult` | Composite risk output |
| `ReplayRecord / ReplayPreviewItem` | History + masked preview items |
| `SupportedTool / AdapterContext / SiteAdapter` | Extension adapter contracts |
| `ExtensionConfig / CustomPattern` | Config schema |
| `Incident / UsageEvent` | Telemetry types |

**Missing types (required by mentor):**
- `ActionRiskContext` — AI engine input (url, page title, form labels, behaviour signals, user action type)
- `AiActionRisk` — AI engine output (score, label, confidence, explanation[])

---

### `packages/detection-engine` ✅ COMPLETE — 51 tests passing

Regex-based detection for all 11 categories. Luhn validation on credit cards, IBAN checksum validation. Custom pattern support.

**Limitation flagged by mentor:** Detection alone is not enough to classify action risk. A leaked API key sent to ChatGPT is different from a leaked API key submitted to a form on a fake bank page. The detection engine correctly identifies *what* was found — it does not classify *why the action is dangerous*.

---

### `packages/policy-engine` ✅ COMPLETE — 13 tests passing

Evaluates org-defined policies against detection results. Conflict resolution: block > warn > allow. Supports category scope, tool scope, severity threshold, custom rule IDs.

---

### `packages/risk-engine` ✅ COMPLETE — 9 tests passing

Composite 0–100 score. Four signal types:

| Signal | What it measures |
|---|---|
| `category_criticality` | Worst-case single-category base risk |
| `volume` | Number of distinct sensitive items |
| `category_correlation` | Dangerous category combinations (e.g. credit_card + email = +20) |
| `destination_risk` | Per-destination governance multiplier (perplexity: ×1.1) |

**Gap flagged by mentor:** Destination context is currently limited to the 4 AI tools. There is no domain analysis (new domain, typo-squatting, SSL status, WHOIS age) and no page context signals (urgency words, brand impersonation). These should feed the AI engine.

---

### `packages/replay-engine` ✅ COMPLETE — 29 tests passing

`buildLeakReplayPreview()` — pure function, in-memory masking, never stores raw values. 7-point test coverage per mentor requirement.

`addReplayRecord() / getReplayRecords()` — metadata-only history (no raw text stored).

---

### `packages/sdk-core` ✅ SCAFFOLDED — 0 tests

`ScamShield` class:
- `.scan(text, context)` → `ScanResult` (detection + risk + policy + leakPreview + shouldBlock + isSafe)
- `.protectForm(form, options)` → submit-event interceptor with cleanup
- `.autoProtect(options)` → discovers and protects all forms on page

**Gaps:**
- No unit tests
- Does not yet call the AI engine (does not exist yet)
- Does not expose `protectFetch()` (mentioned in mentor's SDK API)
- No `ScamShield.init({ mode, enableReplay })` static init pattern (mentor showed static API; current is instance-based)

---

### `packages/ai-engine` ❌ MISSING — **HIGHEST PRIORITY**

This is the most important missing piece. The mentor's core argument:

> "Your AI is an action-level risk classifier that protects the human decision point."

Without this package, the pitch is "regex + weighted rules" — not AI.

**Required interface:**

```typescript
// Input
type ActionRiskContext = {
  destinationUrl: string;
  pageTitle?: string;
  pageTextSnippet?: string;
  formLabels?: string[];
  detectedCategories: string[];
  matchCount: number;
  userAction: "prompt_send" | "form_submit" | "link_click";
  behaviorSignals: {
    pastedSensitiveData?: boolean;
    fastSubmit?: boolean;
  };
};

// Output
type AiActionRisk = {
  score: number;           // 0–100
  label:
    | "safe"
    | "data_leakage"
    | "credential_theft"
    | "scam_form"
    | "suspicious_link";
  confidence: number;      // 0–1 
  explanation: string[];   // Human-readable reasons 
};
```

**Implementation approach for MVP:** Weighted feature classifier (TypeScript, no model download). This is honest and defensible: "MVP uses a lightweight local classifier; roadmap supports TensorFlow.js/ONNX."

Feature inputs to weight:
- Is destination a known AI tool vs an unknown URL?
- Does page title contain urgency words ("URGENT", "VERIFY NOW", "Account suspended")?
- Does page contain brand impersonation signals?
- Is the domain new (< 6 months), a typo-squatted variant, or HTTP-only?
- Are form labels asking for login/banking/identity data?
- Did the user paste (not type) sensitive data?
- Did the user submit in < 3 seconds?
- How many high-criticality categories are present?

---

### `apps/extension` — PARTIALLY COMPLETE

#### What works ✅
| Feature | Status |
|---|---|
| ChatGPT adapter | ✅ button click + Enter intercept |
| Claude adapter | ✅ |
| Gemini adapter | ✅ |
| Perplexity adapter | ✅ |
| Risk score overlay | ✅ badge + 0-100 score bar |
| Risk signals display | ✅ expandable "Why was this blocked?" |
| Redact & send path | ✅ `buildRedactedText()` + textarea edit |
| Leak Replay modal | ✅ standalone modal, per-category masked values |
| Critical block-only | ✅ secret/credit_card/iban + critical = no override |
| i18n (EN + DE) | ✅ 40+ keys |
| Dark + light theme | ✅ |
| Replay history | ✅ chrome.storage.local (metadata only) |
| Popup activity feed | ✅ recent detections with risk badge |

#### What is missing ❌

| Feature | Priority | Notes |
|---|---|---|
| **Website/form protection** | HIGH | Currently only AI tools. Manifest `host_permissions` is limited to 4 domains. |
| **Phishing / fake site detection** | HIGH | No page context scanning at all |
| **Link checking** | MEDIUM | No URL risk analysis before click |
| **Email page scanning** | MEDIUM | No Gmail/Outlook adapter |
| **Behaviour signals** | MEDIUM | No paste event tracking, no fast-submit detection |
| **Page context extraction** | HIGH | No page title, form label, urgency word extraction |
| **AI engine integration** | HIGH | Does not call `classifyActionRisk()` (doesn't exist) |
| **Domain analysis** | MEDIUM | No WHOIS age / SSL / typo-squatting check |

---

### `apps/demo-app` ✅ SCAFFOLDED

Vite + TypeScript. Three tabbed scenarios:
1. **Safe Input** — `isSafe: true`, submission allowed
2. **PII Heavy** — email, phone, IBAN intercepted with warn/block
3. **Developer Secrets** — Stripe + OpenAI key → `critical`, block-only enforced

Uses `@scamshield/sdk-core`. Shows SDK output (shouldBlock, risk.level, risk.score) + Leak Replay rows.

**Gap:** Demo does not yet show the AI engine's `label` or `explanation[]` because the engine doesn't exist.

---

## Test Coverage Summary

| Package | Tests | Status |
|---|---|---|
| detection-engine | 51 | ✅ All passing |
| policy-engine | 13 | ✅ All passing |
| risk-engine | 9 | ✅ All passing |
| replay-engine (preview) | 29 | ✅ All passing |
| **sdk-core** | **0** | ❌ No tests |
| **ai-engine** | **0** | ❌ Package doesn't exist |

---

## Mentor Feedback — Item-by-Item Response

### 1. "Reframe as AI Human-Action Firewall" — ⚠️ NOT YET DONE

The system needs to be positioned as:

> ScamShield stops unsafe human actions before data leaves the browser or application.  
> Before Send. Before Submit. Before Exfiltration. Before Damage.

Current pitch is still "browser extension for AI tools." This reframe needs to happen in README, demo copy, and the overlay itself.

**Action needed:** Update README.md positioning + add `ARCHITECTURE.md`.

---

### 2. "Build `packages/ai-engine`" — ❌ NOT DONE

This is the single most important missing piece. See above for required interface.

**Action needed:** Create `packages/ai-engine` with:
- `classifyActionRisk(context: ActionRiskContext): AiActionRisk`
- Weighted feature scoring (TypeScript, no external model)
- Unit tests covering safe / data_leakage / credential_theft / scam_form / suspicious_link outputs

---

### 3. "SDK must not sound like a small add-on" — ⚠️ PARTIALLY DONE

The `sdk-core` class exists and compiles. But:
- No `ScamShield.init({ mode, enableReplay })` static pattern
- No `protectFetch()` method
- Does not yet call the AI engine
- No unit tests

**Action needed:** Extend `sdk-core` once AI engine exists. Add `protectFetch()`. Write tests.

---

### 4. "Extension should be broader than AI tools" — ❌ NOT DONE

The manifest currently only has `host_permissions` for 4 AI tool domains.

To support website/form protection, the extension needs:
- Manifest update: `"<all_urls>"` or `"*://*/*"` + `"activeTab"`
- A generic `FormAdapter` that runs on any page
- Page context extraction: title, meta description, form labels, urgency keyword scan
- This feeds into `ActionRiskContext` for the AI engine

**Action needed:** Create `apps/extension/src/adapters/generic-form.ts` and broaden the manifest.

---

### 5. "Override must be policy-controlled" — ✅ DONE

`allowOverride = false` when `riskLevel === "critical"` + categories include `secret`, `credit_card`, or `iban`. The "Override & send" button is replaced with a locked policy notice. This is defensible to judges.

---

### 6. "Unit tests for Leak Replay preview" — ✅ DONE

29 tests covering all 7 mentor-specified categories (masking, dedup, raw value not in output, placeholders, exposureType accuracy, possibleImpact accuracy, coverage of all 11 categories).

---

### 7. "Demo path must be bulletproof" — ⚠️ PARTIALLY

Interceptors cover: button click, Enter key, Cmd+Enter (via base adapter's key handler). Not yet covered: paste events, fast-submit timing, slow page load (MutationObserver on DOM not yet active).

---

## Architecture — Target State (from mentor)

```
                ┌─────────────────────────┐
                │      User Action         │
                │ Send / Submit / Click    │
                └───────────┬─────────────┘
                            │
          ┌─────────────────┴─────────────────┐
          │                                   │
┌─────────▼──────────┐             ┌──────────▼─────────┐
│ ScamShield Guard   │             │ ScamShield SDK     │
│ Browser Extension  │             │ App Integration    │
└─────────┬──────────┘             └──────────┬─────────┘
          │                                   │
          └──────────────┬────────────────────┘
                         │
              ┌──────────▼──────────┐
              │ Detection Engine     │  ✅ Done
              │ PII, secrets, forms  │
              └──────────┬──────────┘
                         │
              ┌──────────▼──────────┐
              │ AI Action Risk Engine│  ❌ MISSING
              │ Context classifier   │
              └──────────┬──────────┘
                         │
              ┌──────────▼──────────┐
              │ Risk Engine          │  ✅ Done
              │ 0–100 score          │
              └──────────┬──────────┘
                         │
              ┌──────────▼──────────┐
              │ Policy Engine        │  ✅ Done
              │ Allow/Warn/Block     │
              └──────────┬──────────┘
                         │
              ┌──────────▼──────────┐
              │ Replay + Education   │  ✅ Done
              │ Attack/Leak Replay   │
              └─────────────────────┘
```

**Current data flow (extension):**

```
User types → adapter.onBeforeSend(text)
  → detect(text)                          ✅
  → calculateRisk(detection, toolId)      ✅
  → evaluatePolicies(detection, ...)      ✅
  → buildLeakReplayPreview(matches)       ✅
  → showOverlay(...)                      ✅

MISSING between detection and risk:
  → classifyActionRisk(context)           ❌ (no ai-engine)
```

---

## Priority Action Plan

### Sprint 3 — Make AI Real (next)

| # | Task | Effort | Impact |
|---|---|---|---|
| 1 | Create `packages/ai-engine` with `classifyActionRisk()` + weighted feature scoring | Medium | **Critical** |
| 2 | Add `ActionRiskContext` + `AiActionRisk` to `shared-types` | Small | Critical |
| 3 | Wire AI engine between detection and risk engine in `content.ts` + `sdk-core` | Small | Critical |
| 4 | Write unit tests for AI engine (safe, data_leakage, credential_theft, scam_form, suspicious_link) | Medium | Critical |
| 5 | Create `apps/extension/src/adapters/generic-form.ts` (any website form protection) | Medium | High |
| 6 | Broaden manifest `host_permissions` to cover websites + forms | Small | High |
| 7 | Add page context extraction to content.ts (title, form labels, urgency keywords) | Medium | High |
| 8 | Add behaviour signal tracking (paste events, fast-submit) | Small | Medium |
| 9 | Add `protectFetch()` to `sdk-core` | Small | Medium |
| 10 | Write `sdk-core` unit tests | Small | Medium |
| 11 | Update demo app to show AI engine label + explanation | Small | Medium |
| 12 | Write `ARCHITECTURE.md` with reframed positioning + architecture diagram | Small | High (pitch) |

### Sprint 4 — Polish + Pitch (after Sprint 3)

| # | Task |
|---|---|
| 1 | Domain risk analysis (WHOIS age, SSL, typo-squatting) |
| 2 | Gmail / Outlook adapter for email scanning |
| 3 | Link-click interceptor |
| 4 | Before/after screenshots for 3+ scenarios |
| 5 | README rewrite with "AI Human-Action Firewall" framing |
| 6 | TensorFlow.js / ONNX roadmap note in README |

---

## What to Say to Judges Right Now

**Strong (already true):**
- "ScamShield stops unsafe user actions before data leaves the browser — before send, before submit, before damage."
- "Our detection engine catches 11 categories of sensitive data: API keys, credit cards, IBANs, HR data, and more — with 51 unit tests proving reliability."
- "Our policy engine enforces block-only for critical risk categories — even if the user wants to override, the policy says no."
- "The Leak Replay modal shows users exactly what would have been exposed — with masked values, never raw data."
- "Our SDK lets any web application embed the same protection in 3 lines of code."

**Needs work to be true:**
- "Our AI classifies the *action context* — not just the data." ← requires `ai-engine`
- "ScamShield protects you on any website, not just AI tools." ← requires generic adapter
- "We detect phishing and fake login pages." ← requires page context + domain analysis

---

## Build Output (last clean build)

```
dist/background.js    4.29 kB  (gzip: 1.49 kB)
dist/popup.js        19.85 kB  (gzip: 6.46 kB)
dist/content.js      56.84 kB  (gzip: 15.69 kB)

sdk-core:            compiled to dist/ (tsc)
demo-app:            18.42 kB  (gzip: 7.34 kB)

Tasks: 8 successful, 8 total — Time: 9.6s
```
