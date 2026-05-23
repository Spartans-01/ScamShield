# ScamShield — MVP Extension Upgrade: Change Log

---

## Overview

This document covers every file that was **created**, **modified**, or **extended** during the MVP upgrade session. The goal was to add composite risk scoring and incident replay recording to the browser extension while keeping the monorepo fully buildable and type-safe.

Two new workspace packages were created (`risk-engine`, `replay-engine`) and eight existing files across the extension and shared-types were updated.

---

## New Packages

### `packages/risk-engine`

**Purpose:** Produces a composite risk score (0–100) for each interception event. More nuanced than the detection engine's binary severity score — it factors in category criticality, volume of matches, dangerous category combinations, and the destination tool's data-governance posture.

#### Files created

| File | Description |
|---|---|
| `package.json` | Package manifest — name `@scamshield/risk-engine`, `main: ./dist/index.js`, `types: ./dist/index.d.ts`. Depends on `@scamshield/shared-types`. |
| `tsconfig.json` | Extends `../../tsconfig.base.json`, `outDir: ./dist`, `rootDir: ./src`. |
| `vitest.config.ts` | Standard `defineConfig({ test: { globals: true } })` — matches existing package pattern. |
| `src/risk.ts` | Core implementation — see details below. |
| `src/index.ts` | Re-exports `calculateRisk` from `./risk`. |
| `src/__tests__/risk.test.ts` | 9 unit test cases — see details below. |

#### `src/risk.ts` — algorithm detail

**Imports:** `DetectionResult`, `DetectionCategory`, `RiskLevel`, `RiskResult`, `RiskSignal`, `PolicyAction` from `@scamshield/shared-types`.

**Category base weights (`CATEGORY_RISK`):**

| Category | Score | Rationale |
|---|---|---|
| `secret` | 95 | API keys / passwords → immediate system compromise |
| `credit_card` | 90 | PCI-DSS regulated, fraud risk |
| `iban` | 85 | Banking data, civil/criminal liability |
| `swift_bic` | 80 | International transfer routing exposure |
| `hr_data` | 75 | GDPR Art. 9 sensitive (salary, SSN, tax ID) |
| `custom_keyword` | 60 | Organisation-defined confidential terms |
| `address` | 55 | Physical location, GDPR Art. 4 |
| `email` | 50 | PII, GDPR Art. 4 identity |
| `phone` | 45 | Direct identification vector |
| `employee_id` | 40 | Internal identifier, limited standalone risk |
| `customer_id` | 35 | Linkage risk, low standalone impact |

**Tool risk multipliers (`TOOL_RISK_MULTIPLIER`):**

| Tool | Multiplier | Rationale |
|---|---|---|
| `chatgpt` | 1.0 | OpenAI enterprise tier with data protection options |
| `claude` | 1.0 | Anthropic commercial API with clear data policies |
| `gemini` | 1.05 | Google's broader data collection policies |
| `perplexity` | 1.1 | Startup-tier, less enterprise-grade DPA available |

**Dangerous category correlations (`HIGH_RISK_CORRELATIONS`):**

| Category A | Category B | Bonus pts | Reason |
|---|---|---|---|
| `credit_card` | `email` | +20 | Payment + identity → fraud |
| `iban` | `email` | +15 | Banking + identity → financial exfiltration |
| `secret` | `email` | +10 | Credentials + identity → account takeover |
| `hr_data` | `employee_id` | +10 | Complete HR record exposure |
| `credit_card` | `address` | +10 | Cardholder billing data completeness |
| `iban` | `swift_bic` | +5 | Full international banking details |

**Score computation (in `calculateRisk(detection, toolId)`):**

1. **Category criticality** — take the highest `CATEGORY_RISK` score among all detected categories; add a `category_criticality` signal.
2. **Volume bonus** — `min((matchCount - 1) * 5, 25)` extra points when more than one match is found; adds a `volume` signal.
3. **Category correlation** — iterate `HIGH_RISK_CORRELATIONS`; for each pair both present in the result, add the bonus and a `category_correlation` signal.
4. **Tool multiplier** — multiply the running score by the tool's multiplier; add a `tool_risk` signal for the extra points only if the multiplier is >1.0.
5. **Clamp** to 100 with `Math.min(Math.round(score), 100)`.

**Level thresholds (`scoreToLevel`):**

| Score | Level |
|---|---|
| ≥ 80 | `critical` |
| ≥ 60 | `high` |
| ≥ 35 | `medium` |
| < 35 | `low` |

**Level → action mapping (`levelToAction`):**

| Level | Recommended action |
|---|---|
| `critical` / `high` | `block` |
| `medium` | `warn` |
| `low` | `allow` |

#### `src/__tests__/risk.test.ts` — test cases

| # | Test | Assertion |
|---|---|---|
| 1 | `credit_card + email` combination | `level === "critical"`, `score ≥ 80` |
| 2 | `iban` alone | `level` is `"high"` or `"critical"` |
| 3 | Tool multiplier — perplexity vs chatgpt | perplexity score > chatgpt score |
| 4 | Volume bonus — 5 matches vs 1 match | many-match score > single-match score |
| 5 | Low severity single category (`customer_id`) | level is `"low"` or `"medium"` |
| 6 | `recommendation` is `"block"` for critical | `recommendation === "block"` |
| 7 | `recommendation` is `"allow"` for low risk | `recommendation === "allow"` |
| 8 | `signals` array is non-empty | `signals.length > 0` |
| 9 | `signals` contains `category_criticality` signal | signal property present |

---

### `packages/replay-engine`

**Purpose:** Records interception incidents for audit/replay purposes. Critically, **no raw sensitive text is stored** — only category metadata, risk scores, match counts, and actions taken. The storage backend is injectable via a `ReplayPersistenceAdapter` interface, making the engine reusable across the extension (chrome.storage.local), a future SDK (localStorage/IndexedDB), and the demo-app (in-memory).

#### Files created

| File | Description |
|---|---|
| `package.json` | Package manifest — name `@scamshield/replay-engine`, `main: ./dist/index.js`, `types: ./dist/index.d.ts`. Depends on `@scamshield/shared-types`. `test` script uses `--passWithNoTests` flag. |
| `tsconfig.json` | Extends `../../tsconfig.base.json`, `outDir: ./dist`, `rootDir: ./src`. |
| `src/replay.ts` | Core implementation — see details below. |
| `src/index.ts` | Re-exports all public symbols from `./replay`. |

#### `src/replay.ts` — API

```
MAX_RECORDS = 50    (oldest records beyond this limit are dropped)
records: ReplayRecord[]    (in-memory store)
```

**`ReplayPersistenceAdapter` interface:**
```typescript
interface ReplayPersistenceAdapter {
  save(records: ReplayRecord[]): Promise<void>;
  load(): Promise<ReplayRecord[]>;
}
```

**Exported functions:**

| Function | Signature | Description |
|---|---|---|
| `configureReplayPersistence` | `(adapter) → void` | Sets the storage backend. Must be called before `initReplay()`. |
| `initReplay` | `() → Promise<void>` | Loads existing records from the adapter on startup. |
| `createReplayRecord` | `(params: Omit<ReplayRecord, "id" \| "timestamp">) → ReplayRecord` | Factory — auto-generates `id` (`replay-{Date.now()}-{random}`) and `timestamp` (ISO 8601). |
| `addReplayRecord` | `(record) → Promise<void>` | Prepends a record, trims to `MAX_RECORDS`, persists via adapter. |
| `getReplayRecords` | `() → ReplayRecord[]` | Returns a shallow copy of the in-memory records. |
| `clearReplayHistory` | `() → Promise<void>` | Clears in-memory records and persists the empty list. |

---

## Modified Files

### `packages/shared-types/src/index.ts`

**What was added:** Four new exported types before the `SiteAdapter` section.

```typescript
export type RiskLevel = "low" | "medium" | "high" | "critical";

export interface RiskSignal {
  signal: string;
  weight: number;
  description: string;
}

export interface RiskResult {
  score: number;
  level: RiskLevel;
  signals: RiskSignal[];
  recommendation: PolicyAction;
}

export interface ReplayRecord {
  id: string;
  timestamp: string;
  toolId: string;
  domain: string;
  categories: DetectionCategory[];
  matchCount: number;
  originalTextLength: number;
  riskResult: RiskResult;
  policyResult: PolicyEvaluationResult;
  actionTaken: IncidentAction;
}
```

**Nothing else in the file was touched.**

---

### `apps/extension/src/content.ts`

**What was changed:**

1. **New imports added at the top:**
   ```typescript
   import type { RiskResult } from "@scamshield/shared-types";
   import { calculateRisk } from "@scamshield/risk-engine";
   import { createReplayRecord } from "@scamshield/replay-engine";
   ```

2. **`handleBeforeSend()` — risk engine call inserted** immediately after `evaluatePolicies()`:
   ```typescript
   const riskResult: RiskResult = calculateRisk(detectionResult, toolId);
   ```

3. **`mergeActions()` helper added** (takes the stricter of two `PolicyAction` values — block > warn > allow):
   ```typescript
   function mergeActions(a: PolicyAction, b: PolicyAction): PolicyAction {
     if (a === "block" || b === "block") return "block";
     if (a === "warn" || b === "warn") return "warn";
     return "allow";
   }
   ```

4. **`finalAction` now uses the stricter of policy and risk recommendation:**
   ```typescript
   const finalAction = mergeActions(policyResult.finalAction, riskResult.recommendation);
   ```

5. **`showOverlay()` call extended** with three new options:
   ```typescript
   riskScore: riskResult.score,
   riskLevel: riskResult.level,
   riskSignals: riskResult.signals,
   ```

6. **All three overlay callbacks** (`onContinue`, `onGoBack`, `onSendRedacted`) now call `storeReplayRecord()` in addition to `reportIncident()`.

7. **`storeReplayRecord()` function added** — calls `createReplayRecord()` with detection metadata (no raw text — only `originalTextLength`) and sends a `REPLAY_RECORD` message to the background service worker:
   ```typescript
   function storeReplayRecord(
     toolId, categories, matchCount, textLength, riskResult, policyResult, actionTaken
   )
   ```

8. **`reportIncident()` signature extended** — now accepts an optional `riskResult?: RiskResult` parameter. When present, `riskScore` and `riskLevel` are included in the `INCIDENT` message payload sent to the background.

---

### `apps/extension/src/overlay/overlay.ts`

**What was changed:**

1. **Type imports extended:**
   ```typescript
   import type { PolicyAction, DetectionCategory, DetectionMatch, RiskLevel, RiskSignal }
   ```
   *(added `RiskLevel` and `RiskSignal`)*

2. **`OverlayOptions` interface extended** with three new optional properties:
   ```typescript
   riskScore?: number;
   riskLevel?: RiskLevel;
   riskSignals?: RiskSignal[];
   ```

3. **`RISK_LEVEL_I18N` mapping added** — maps risk levels to i18n keys:
   ```typescript
   const RISK_LEVEL_I18N: Record<RiskLevel, string> = {
     critical: "overlay_risk_critical",
     high:     "overlay_risk_high",
     medium:   "overlay_risk_medium",
     low:      "overlay_risk_low",
   };
   ```

4. **`SIGNAL_ICONS` record added** — inline SVG icons (16×16, Lucide-style) for each signal type:
   - `category_criticality` — tag/label icon
   - `volume` — layers/stack icon
   - `category_correlation` — link/chain icon
   - `tool_risk` — shield-alert icon

5. **Risk badge updated** — when `riskScore` is provided, the badge now shows `"${riskLevelLabel} · ${score}/100"` with a `title` attribute pointing to the `overlay_risk_score_title` i18n key.

6. **Score bar HTML added** — a progress bar inserted at the top of `.acc-overlay-body`:
   ```html
   <div class="acc-overlay-score-bar">
     <div class="acc-overlay-score-bar-fill" style="width: ${riskScore}%"></div>
   </div>
   ```

7. **Risk signals panel added** — inside the "Why was this blocked?" accordion section, after the category explanations:
   ```html
   <div class="acc-overlay-risk-signals">
     <div class="acc-overlay-risk-signals-label">{i18n: overlay_risk_signals_label}</div>
     <!-- one row per signal: icon + description + weight pts -->
   </div>
   ```

8. **Bug fix** — a `const categoryTags = options.categories` line was accidentally dropped during an earlier multi-replace. It was restored with a targeted replacement to re-attach the `.map()` chain.

---

### `apps/extension/src/background.ts`

**What was changed:**

1. **Import extended:**
   ```typescript
   import type { ExtensionConfig, Prompt, ReplayRecord } from "@scamshield/shared-types";
   ```
   *(added `ReplayRecord`)*

2. **`MAX_REPLAY` constant added:**
   ```typescript
   const MAX_REPLAY = 50;
   ```

3. **Three new message handler cases added** to the `chrome.runtime.onMessage` switch:
   ```typescript
   case "REPLAY_RECORD":
     saveReplayRecord(message.payload as ReplayRecord);
     break;

   case "GET_REPLAY_HISTORY":
     getReplayHistory().then((records) => sendResponse({ records }));
     return true;

   case "CLEAR_REPLAY_HISTORY":
     clearReplayHistory().then(() => sendResponse({ success: true }));
     return true;
   ```

4. **`RecentDetection` interface extended** with three new optional fields:
   ```typescript
   riskScore?: number;
   riskLevel?: string;
   matchCount?: number;
   ```

5. **`trackIncident()` updated** — `riskScore` and `riskLevel` are now stored in each `RecentDetection` entry written to `chrome.storage.local`:
   ```typescript
   riskScore: payload.riskScore as number | undefined,
   riskLevel: payload.riskLevel as string | undefined,
   ```

6. **Three new storage functions added** (at the bottom of the file, after `getDefaultConfig()`):

   ```typescript
   async function saveReplayRecord(record: ReplayRecord): Promise<void> {
     const { replayHistory = [] } = await chrome.storage.local.get("replayHistory");
     const updated = [record, ...(replayHistory as ReplayRecord[])].slice(0, MAX_REPLAY);
     await chrome.storage.local.set({ replayHistory: updated });
   }

   async function getReplayHistory(): Promise<ReplayRecord[]> {
     const { replayHistory = [] } = await chrome.storage.local.get("replayHistory");
     return replayHistory as ReplayRecord[];
   }

   async function clearReplayHistory(): Promise<void> {
     await chrome.storage.local.set({ replayHistory: [] });
   }
   ```

   Storage key: `"replayHistory"` in `chrome.storage.local`. Max 50 records (newest first).

---

### `apps/extension/src/popup/popup.ts`

**What was changed:**

1. **`Detection` interface extended:**
   ```typescript
   interface Detection {
     categories: string[];
     toolId: string;
     actionTaken: string;
     timestamp: string;
     riskScore?: number;   // ← new
     riskLevel?: string;   // ← new
     matchCount?: number;  // ← new
   }
   ```

2. **`renderItem()` updated** — adds a coloured risk score badge when `riskScore` and `riskLevel` are available:
   ```typescript
   const riskBadgeHtml =
     d.riskScore != null && d.riskLevel
       ? `<span class="activity-risk activity-risk--${escHtml(d.riskLevel)}">${d.riskScore}/100</span>`
       : "";
   ```
   The badge is injected inside `.activity-meta`, before the tool label.

---

### `apps/extension/src/popup/popup.html`

**What was changed:**

CSS for the new risk score badge classes added inside the existing `<style>` block (before the closing `</style>` tag):

```css
/* Risk score badge in activity items */
.activity-risk {
  display: inline-flex;
  align-items: center;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.04em;
  padding: 1px 5px;
  border-radius: 4px;
  background: rgba(99, 102, 241, 0.12);
  color: #6366f1;
  margin-right: 2px;
}
.activity-risk--critical { background: rgba(239, 68, 68, 0.12);  color: #ef4444; }
.activity-risk--high     { background: rgba(249, 115, 22, 0.12); color: #f97316; }
.activity-risk--medium   { background: rgba(234, 179, 8, 0.12);  color: #ca8a04; }
.activity-risk--low      { background: rgba(34, 197, 94, 0.12);  color: #16a34a; }
```

---

### `apps/extension/public/assets/overlay.css`

**What was changed:** Six new CSS rule blocks appended at the end of the file (before the `@media (prefers-reduced-motion)` block):

```css
/* Risk score bar */
.acc-overlay-score-bar {
  height: 4px;
  background: rgba(255, 255, 255, 0.07);
  border-radius: 999px;
  margin-bottom: 16px;
  overflow: hidden;
}
.acc-overlay-score-bar-fill {
  height: 100%;
  background: var(--acc-color);
  border-radius: 999px;
  transition: width 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Risk signals */
.acc-overlay-risk-signals        { margin-top: 10px; }
.acc-overlay-risk-signals-label  { font-size: 9px; font-weight: 700; letter-spacing: 0.12em;
                                    text-transform: uppercase; color: #374151; margin-bottom: 6px; }
.acc-overlay-risk-signal-row     { display: flex; align-items: flex-start; gap: 6px; padding: 4px 0;
                                    border-top: 1px solid rgba(255, 255, 255, 0.04); }
.acc-overlay-risk-signal-icon    { color: var(--acc-color); opacity: 0.7; flex-shrink: 0; margin-top: 1px; }
.acc-overlay-risk-signal-desc    { flex: 1; font-size: 11px; color: #4b5563; line-height: 1.5; }
.acc-overlay-risk-signal-pts     { font-size: 10px; font-weight: 700; color: var(--acc-color);
                                    opacity: 0.8; flex-shrink: 0; }
```

---

### `apps/extension/public/_locales/en/messages.json`

**What was changed:** Six new i18n keys added inside the `overlay_*` section (after the existing `overlay_risk_high` key):

| Key | Message |
|---|---|
| `overlay_risk_medium` | `"Medium risk"` |
| `overlay_risk_low` | `"Low risk"` |
| `overlay_risk_signals_label` | `"Risk signals"` |
| `overlay_risk_score_title` | `"Composite risk score"` |

> Note: `overlay_risk_critical` and `overlay_risk_high` were pre-existing. The new keys fill out the full level set.

---

### `apps/extension/public/_locales/de/messages.json`

**What was changed:** Same four keys added in German:

| Key | Message |
|---|---|
| `overlay_risk_medium` | `"Mittleres Risiko"` |
| `overlay_risk_low` | `"Niedriges Risiko"` |
| `overlay_risk_signals_label` | `"Risikosignale"` |
| `overlay_risk_score_title` | `"Zusammengesetzter Risikowert"` |

---

### `apps/extension/package.json`

**What was changed:** Two new workspace dependencies added to the `dependencies` block:

```json
"@scamshield/risk-engine": "workspace:*",
"@scamshield/replay-engine": "workspace:*"
```

Full `dependencies` block after the change:
```json
"dependencies": {
  "@scamshield/detection-engine": "workspace:*",
  "@scamshield/policy-engine":    "workspace:*",
  "@scamshield/risk-engine":      "workspace:*",
  "@scamshield/replay-engine":    "workspace:*",
  "@scamshield/shared-types":     "workspace:*"
}
```

---

## Bug Fixes

| File | Bug | Fix |
|---|---|---|
| `packages/risk-engine/src/risk.ts` | `HIGH_RISK_CORRELATIONS` was typed as `[string, string, number][]`. TypeScript rejected `detectedCats.has(catA)` because `Set<DetectionCategory>` does not accept `string`. | Added `DetectionCategory` to imports and changed the tuple type to `[DetectionCategory, DetectionCategory, number][]`. |
| `apps/extension/src/overlay/overlay.ts` | A multi-replace operation accidentally dropped the `const categoryTags = options.categories` declaration line, leaving the `.map()` chain dangling and causing a compile error. | Restored the full `const categoryTags = ...map(...)` block with a targeted replacement. |

---

## Data Flow After Changes

```
User types message → adapter.onBeforeSend(text)
  │
  ├─ detect(text)                        → DetectionResult
  ├─ calculateRisk(detection, toolId)    → RiskResult         (NEW)
  ├─ evaluatePolicies(detection, ...)    → PolicyEvaluationResult
  ├─ mergeActions(policy, risk)          → finalAction         (NEW)
  │
  └─ showOverlay({ ..., riskScore, riskLevel, riskSignals })   (EXTENDED)
       │
       ├─ onContinue / onGoBack / onSendRedacted
       │    ├─ reportIncident(..., riskResult)                  (EXTENDED)
       │    └─ storeReplayRecord(...)                           (NEW)
       │         └─ chrome.runtime.sendMessage("REPLAY_RECORD")
       │               └─ background.saveReplayRecord()         (NEW)
       │                    └─ chrome.storage.local["replayHistory"]
       │
       └─ Overlay renders:
            ├─ Risk badge: "High risk · 72/100"
            ├─ Score bar (CSS animated fill)
            └─ Risk signals breakdown panel
```

---

## Storage Keys Summary

| Key | Location | Content | Max items |
|---|---|---|---|
| `replayHistory` | `chrome.storage.local` | `ReplayRecord[]` (no raw text) | 50 |
| `recentDetections` | `chrome.storage.local` | `RecentDetection[]` (with `riskScore`, `riskLevel`) | 12 |
| `sessionStats` | `chrome.storage.local` | `SessionStats` — daily counts | 1 (reset daily) |

---

## Build Output

```
@scamshield/shared-types:build    ✓
@scamshield/detection-engine:build ✓
@scamshield/policy-engine:build    ✓
@scamshield/risk-engine:build      ✓
@scamshield/replay-engine:build    ✓
scamshield-extension:build         ✓

dist/background.js    4.29 kB  (gzip: 1.49 kB)
dist/popup.js        19.30 kB  (gzip: 6.28 kB)
dist/content.js      45.73 kB  (gzip: 13.58 kB)

Tasks: 6 successful, 6 total — Time: 10.014s
```
