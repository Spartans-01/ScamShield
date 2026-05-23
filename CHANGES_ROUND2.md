# ScamShield — Extension Upgrade Round 2: Feedback Response

> **Date:** 2026-05-24  
> **Scope:** Extension only (SDK deferred to next sprint per plan)  
> **Build status:** ✅ All 6 packages — 0 errors (`turbo build` — 9.86s)  
> **Responding to:** Mentor feedback session — "Make the security visible"

---

## What This Update Addresses

| Feedback item | Status |
|---|---|
| Replay is stored but not *shown* to the user — add Leak Replay modal | ✅ Done |
| `tool_risk` label is misleading — rename to "Destination Risk Multiplier" | ✅ Done |
| Signal descriptions should be defensible and professional | ✅ Done |
| i18n coverage for new UI | ✅ Done |
| SDK / demo-app | 🔜 Next sprint |

---

## Changed Files

### 1. `packages/shared-types/src/index.ts` — New type added

Added `ReplayPreviewItem` interface immediately after `ReplayRecord`:

```typescript
export interface ReplayPreviewItem {
  category: DetectionCategory;
  /** Masked representation of the matched value (e.g. "sk_li**********9a"). */
  maskedValue: string;
  /** Human-readable exposure type (e.g. "Credential / API Key Exposure"). */
  exposureType: string;
  /** Potential consequence if this data had been transmitted. */
  possibleImpact: string;
}
```

**Why:** The Leak Replay panel needs a typed structure for each masked item. Placing it in `shared-types` keeps it available to both the extension and the future SDK.

**Privacy note:** `maskedValue` is computed in-memory and never persisted. The raw matched text is masked at call-time in `buildLeakReplayPreview()` and the original value is discarded.

---

### 2. `packages/replay-engine/src/preview.ts` — New file

**Purpose:** Generates a Leak Replay preview from the detection engine's `DetectionMatch[]` list. The only output is `ReplayPreviewItem[]` with masked values.

#### Exposure type labels (per category)

| Category | Exposure type |
|---|---|
| `secret` | Credential / API Key Exposure |
| `credit_card` | Payment Data Exposure |
| `iban` | Banking Data Exposure |
| `swift_bic` | Financial Routing Exposure |
| `hr_data` | Employee Confidential Data Exposure |
| `email` | Personal Identity Exposure |
| `phone` | Direct Contact Exposure |
| `address` | Physical Location Exposure |
| `employee_id` | Internal Identifier Exposure |
| `customer_id` | Customer Reference Exposure |
| `custom_keyword` | Restricted Information Exposure |

#### Possible impact labels (per category)

| Category | Possible impact |
|---|---|
| `secret` | Could allow unauthorized API or system access |
| `credit_card` | Could enable financial fraud or unauthorized transactions |
| `iban` | Could enable unauthorized bank transfers or financial exfiltration |
| `swift_bic` | Could expose international banking routing data |
| `hr_data` | Could expose employee confidential records — GDPR/POPIA Art. 9 |
| `email` | Could expose personal identity information — GDPR/POPIA Art. 4 |
| `phone` | Could enable direct targeting or social engineering attacks |
| `address` | Could allow physical tracking or enable identity theft |
| `employee_id` | Could link to employee records or internal systems |
| `customer_id` | Could be used to access or correlate customer data |
| `custom_keyword` | Could expose organisation-restricted information |

#### Masking algorithm (`maskValue`)

```
raw.length ≤ 4  →  all stars  (e.g. "1234" → "****")
raw.length ≤ 8  →  first 2 visible  (e.g. "sk_abc" → "sk****")
else            →  first 3 + up to 14 stars + last 2  (e.g. "sk_live_51Jx9abc..." → "sk_**********bc")
```

#### De-duplication

Uses `Set<string>` keyed by `"${category}:${rawValue}"`. If the same value appears in multiple matches, only one row is emitted. If `matchedText` is absent (rule didn't capture the value), a placeholder `[CATEGORY NAME]` is shown instead.

#### Privacy guarantee

- `buildLeakReplayPreview` is a pure function — it takes the raw matches, returns masked items, and does not store anything.
- The overlay discards the return value when `removeOverlay()` is called (GC-eligible at that point).
- Raw matched text is never passed to background, storage, or the server.

---

### 3. `packages/replay-engine/src/index.ts` — Export added

```typescript
export { buildLeakReplayPreview } from "./preview";
```

`ReplayPreviewItem` is re-exported from `@scamshield/shared-types` — no extra export needed here.

---

### 4. `packages/risk-engine/src/risk.ts` — Signal renamed

**Before:**
```typescript
signal: "tool_risk",
description: `Tool "${toolId}" has elevated data-governance risk (+${extra} pts)`,
```

**After:**
```typescript
signal: "destination_risk",
description: `Destination "${toolId}" has an elevated organisational risk weight (+${extra} pts)`,
```

**Why:** The mentor flagged the old wording as potentially unfair to specific vendors. The new wording is policy-neutral — it describes a configurable organisational weight, not a judgement about a company's security posture. This is also consistent with renaming the concept "Destination Risk Multiplier" in all user-facing copy.

---

### 5. `apps/extension/src/content.ts` — Two changes

**Change A — Import updated:**
```typescript
// Before
import { createReplayRecord } from "@scamshield/replay-engine";

// After
import { createReplayRecord, buildLeakReplayPreview } from "@scamshield/replay-engine";
```

**Change B — Leak preview built and passed to overlay:**
```typescript
// After calculateRisk() + evaluatePolicies():
const leakPreview = buildLeakReplayPreview(detectionResult.matches);

// In showOverlay() call:
leakPreview,
```

The comment on the `calculateRisk` call was also updated from `// tool multiplier` to `// destination multiplier` for consistency.

---

### 6. `apps/extension/src/overlay/overlay.ts` — Five changes

**Change A — Import extended:**
```typescript
import type { ..., ReplayPreviewItem } from "@scamshield/shared-types";
```

**Change B — `OverlayOptions` interface extended:**
```typescript
/** Masked Leak Replay items built from live matches — never persisted. */
leakPreview?: ReplayPreviewItem[];
```

**Change C — `SIGNAL_ICONS` key renamed:**
```typescript
// Before
tool_risk: `<svg .../>`,

// After
destination_risk: `<svg .../>`,
```

**Change D — Leak Replay panel HTML added** (inside `showOverlay()`):

A new `leakReplayHtml` string is built when `options.leakPreview` is non-empty. Structure:

```
.acc-overlay-leak-replay            ← slide-up panel, position: absolute over the card
  .acc-overlay-lr-header
    button.acc-overlay-lr-back      ← "← Back"
    span.acc-overlay-lr-title       ← "Leak Replay"
  .acc-overlay-lr-status            ← "✓ Blocked before transmission" (green badge)
  .acc-overlay-lr-items
    .acc-overlay-lr-items-label     ← "What would have been exposed"
    .acc-overlay-lr-item *N         ← one per matched category/value
      .acc-overlay-lr-item-top
        .acc-overlay-lr-item-icon   ← category icon (reuses CATEGORY_ICONS)
        .acc-overlay-lr-item-exposure  ← e.g. "Credential / API Key Exposure"
        code.acc-overlay-lr-item-value ← e.g. "sk_**********bc" (monospace)
      p.acc-overlay-lr-item-impact  ← e.g. "Could allow unauthorized API access"
  .acc-overlay-lr-privacy           ← "🔒 Raw values shown in memory only..."
```

The panel is injected as a sibling of `.acc-overlay-footer` inside the card.

**Change E — "View Leak Replay" button + event listeners added:**

```typescript
// Button HTML (placed above the action row buttons in .acc-overlay-actions)
const leakReplayBtnHtml = options.leakPreview?.length
  ? `<button class="acc-overlay-btn acc-overlay-btn--leak-replay" id="acc-overlay-leak-replay">
       ▶ View Leak Replay
     </button>`
  : "";
```

Two new event listeners added:
1. `#acc-overlay-leak-replay` click → adds `.is-open` to the panel + sets `data-leak-open` on the card
2. `#acc-leak-replay-close` click → removes `.is-open` and `data-leak-open`, returns focus to the button

---

### 7. `apps/extension/public/assets/overlay.css` — Two blocks added

**Block A — "View Leak Replay" button (`.acc-overlay-btn--leak-replay`):**
- Subtle ghost button: `rgba(255,255,255,0.04)` background, `#6b7280` text
- `var(--acc-color)` tinted play-icon via `.acc-overlay-btn--leak-replay svg`
- Hover: slightly brighter background and text

**Block B — Leak Replay panel (`.acc-overlay-leak-replay` and children):**
- `position: absolute; inset: 0` — covers the card entirely when open
- Background `#0a0a12` (slightly darker than card for visual separation)
- Default state: `transform: translateY(100%); opacity: 0; pointer-events: none`
- Open state (`.is-open`): `transform: translateY(0); opacity: 1; pointer-events: auto`
- Transition: `0.32s cubic-bezier(0.22, 1, 0.36, 1)` — matches card slide-up animation curve
- `.acc-overlay-lr-status` — green badge (`rgba(34,197,94,0.08)` background)
- `.acc-overlay-lr-item-value` — monospace code tag, `var(--acc-color)` tinted, max-width 130px with ellipsis
- `.acc-overlay-lr-privacy` — locked-icon footnote row with subdued styling
- Full light-theme overrides included for all new selectors

---

### 8. `apps/extension/public/_locales/en/messages.json` — 6 new keys

| Key | Value |
|---|---|
| `overlay_btn_leak_replay` | `"View Leak Replay"` |
| `overlay_lr_title` | `"Leak Replay"` |
| `overlay_lr_back` | `"Back"` |
| `overlay_lr_blocked_status` | `"Blocked before transmission"` |
| `overlay_lr_what_exposed` | `"What would have been exposed"` |
| `overlay_lr_privacy_note` | `"Raw values shown in memory only. Nothing is stored or sent."` |

---

### 9. `apps/extension/public/_locales/de/messages.json` — Same 6 keys in German

| Key | Value |
|---|---|
| `overlay_btn_leak_replay` | `"Leak Replay anzeigen"` |
| `overlay_lr_title` | `"Leak Replay"` |
| `overlay_lr_back` | `"Zurück"` |
| `overlay_lr_blocked_status` | `"Vor der Übertragung blockiert"` |
| `overlay_lr_what_exposed` | `"Was wäre übermittelt worden"` |
| `overlay_lr_privacy_note` | `"Rohdaten nur im Arbeitsspeicher sichtbar. Es wird nichts gespeichert oder gesendet."` |

---

## What the User Now Sees

### Before this update

```
┌──────────────────────────────────┐
│ 🔴 Transmission blocked          │
│ High risk · 82/100               │
│                                  │
│ [Secret / API key] [Email]       │
│ ▸ Why was this blocked?          │
│                                  │
│ [✦ Anonymise text]               │
│ [Back & edit]  [Override & send] │
└──────────────────────────────────┘
```

### After this update

```
┌──────────────────────────────────┐
│ 🔴 Transmission blocked          │
│ High risk · 82/100               │
│ ████████████████░░░░ (score bar) │
│                                  │
│ [Secret / API key] [Email]       │
│ ▸ Why was this blocked?          │
│                                  │
│ [✦ Anonymise text]               │
│ [▶ View Leak Replay]  ← NEW      │
│ [Back & edit]  [Override & send] │
└──────────────────────────────────┘

   When "View Leak Replay" is clicked:
┌──────────────────────────────────┐
│ ← Back          LEAK REPLAY      │
│                                  │
│ ✓ Blocked before transmission    │
│                                  │
│ WHAT WOULD HAVE BEEN EXPOSED ──  │
│ 🔑 Credential / API Key Exposure │
│    sk_**********bc               │
│    Could allow unauthorized      │
│    API or system access          │
│                                  │
│ ✉ Personal Identity Exposure     │
│    th**************za            │
│    Could expose personal         │
│    identity information          │
│                                  │
│ 🔒 Raw values shown in memory    │
│    only. Nothing is stored.      │
└──────────────────────────────────┘
```

---

## Complete Data Flow (Updated)

```
User types message → adapter.onBeforeSend(text)
  │
  ├─ detect(text)                           → DetectionResult
  ├─ calculateRisk(detection, toolId)       → RiskResult
  │    └─ signals use "destination_risk"    (renamed from tool_risk)
  ├─ evaluatePolicies(detection, ...)       → PolicyEvaluationResult
  ├─ mergeActions(policy, risk)             → finalAction
  ├─ buildLeakReplayPreview(matches)        → ReplayPreviewItem[]  ← NEW
  │    └─ masks raw values in-memory, never stores them
  │
  └─ showOverlay({ ..., leakPreview })
       │
       ├─ Risk badge + score bar + risk signals (existing)
       ├─ [▶ View Leak Replay] button        ← NEW
       │    └─ Opens panel:
       │         ✓ Blocked before transmission
       │         What would have been exposed
       │         sk_**********bc  (masked API key)
       │         th**************za  (masked email)
       │         🔒 Nothing is stored or sent
       │
       ├─ onContinue / onGoBack / onSendRedacted
       │    ├─ reportIncident(..., riskResult)
       │    └─ storeReplayRecord(...)          → chrome.storage.local["replayHistory"]
       │         (metadata only — no raw text, no masked values)
```

---

## Build Output

```
@scamshield/shared-types:build      ✓
@scamshield/detection-engine:build  ✓
@scamshield/policy-engine:build     ✓
@scamshield/risk-engine:build       ✓
@scamshield/replay-engine:build     ✓  (new preview.ts compiled)
scamshield-extension:build          ✓

dist/background.js   4.29 kB  (gzip: 1.49 kB)
dist/popup.js       19.69 kB  (gzip: 6.42 kB)   ↑ +0.39 kB
dist/content.js     51.08 kB  (gzip: 14.83 kB)  ↑ +5.35 kB  (Leak Replay HTML + logic)

Tasks: 6 successful, 6 total — Time: 9.864s
```

---

## What Was NOT Changed (Intentionally)

| Item | Reason deferred |
|---|---|
| `packages/sdk-core` | Separate sprint — extension must be stable first |
| `apps/demo-app` | Depends on sdk-core |
| Popup "View Replay" button | Low priority vs. overlay modal; popup already shows risk badge |
| Architecture document | Will be updated alongside SDK sprint |
| Cloud backend / enterprise dashboard | Out of scope for MVP sprint |
| Tool risk multiplier values | Values unchanged — only the signal label and description were updated |

---

## Next Sprint Targets (SDK + Demo App)

Per mentor priority list:

1. **`packages/sdk-core`** — `ScamShield.init()`, `ScamShield.protectForm()`, `ScamShield.autoProtect()` wrapping the same shared engines
2. **`apps/demo-app`** — Vite + TypeScript, 3 forms (safe / PII-heavy / developer secrets)
3. **Architecture document** — Two delivery paths (Extension Guard + SDK) feeding same engine chain
4. **Before/after screenshots** — At least 3 vulnerability scenarios documented with visuals
