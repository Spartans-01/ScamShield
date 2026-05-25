# ScamShield — Project Status
**Date:** 2026-05-25  
**Build:** 10/10 packages — 0 errors  
**Tests:** 122 passing, 0 failing

---

## Monorepo Structure

```
ScamShield/
├── apps/
│   ├── extension/          Chrome/Edge MV3 browser extension (Vite, TypeScript)
│   └── demo-app/           Vite + TS demo — 3 form risk scenarios
│
├── packages/
│   ├── shared-types/       All shared TypeScript interfaces and enums
│   ├── detection-engine/   Regex PII/secret detection — 11 categories
│   ├── policy-engine/      Org policy evaluation (allow / warn / block)
│   ├── risk-engine/        Composite 0–100 risk scoring
│   ├── replay-engine/      Metadata-only history + masked Leak Replay
│   ├── ai-engine/          Weighted action-risk classifier (no network)
│   └── sdk-core/           ScamShield public SDK class
│
└── packages/
    └── guard-proxy/        Express proxy — WHOIS, Safe Browsing, URLScan APIs
```

---

## Package Status

### `packages/shared-types` ✅ COMPLETE

| Type | Purpose |
|---|---|
| `DetectionCategory` | 11 categories: `secret`, `credit_card`, `iban`, `swift_bic`, `hr_data`, `email`, `phone`, `address`, `employee_id`, `customer_id`, `custom_keyword` |
| `DetectionMatch / DetectionResult` | Raw detection output with position, value, category |
| `PolicyAction` | `allow` / `warn` / `block` |
| `Policy / PolicyEvaluationResult` | Org policy schema with conflict resolution |
| `RiskLevel / RiskSignal / RiskResult` | Composite risk output |
| `ReplayRecord / ReplayPreviewItem` | History metadata + masked preview rows |
| `SupportedTool / AdapterContext / SiteAdapter` | Extension adapter contracts |
| `ExtensionConfig / CustomPattern` | Remote config schema |
| `Incident / UsageEvent` | Telemetry types |
| `ActionRiskContext` | AI engine input: url, title, form labels, behaviour signals |
| `AiActionRisk` | AI engine output: score, label, confidence, explanation[] |
| `Prompt` | Prompt library item (personal + company-level) |

---

### `packages/detection-engine` ✅ COMPLETE — 51 tests passing

- Regex detection for all 11 PII/secret categories
- Luhn validation on credit cards
- IBAN checksum validation
- Custom pattern support via `ExtensionConfig`
- `redactText()` — replaces matches with `[REDACTED]` for safe send path

---

### `packages/policy-engine` ✅ COMPLETE — 13 tests passing

- Evaluates org-defined policies against detection results
- Conflict resolution: `block` > `warn` > `allow`
- Supports: category scope, tool scope, severity threshold, custom rule IDs
- `allowOverride` flag — force-false for critical risk categories

---

### `packages/risk-engine` ✅ COMPLETE — 9 tests passing

Composite 0–100 score from four signal types:

| Signal | What it measures |
|---|---|
| `category_criticality` | Worst-case single-category base risk |
| `volume` | Number of distinct sensitive items found |
| `category_correlation` | Dangerous combos (e.g. `credit_card` + `email` = +20) |
| `destination_risk` | Per-destination governance multiplier |

---

### `packages/replay-engine` ✅ COMPLETE — 29 tests passing

- `buildLeakReplayPreview()` — pure function, in-memory masking, never stores raw values
- `addReplayRecord() / getReplayRecords()` — metadata-only history
- 29 tests covering: masking, dedup, raw value never in output, placeholders, exposureType, possibleImpact, all 11 categories

---

### `packages/ai-engine` ✅ COMPLETE — 20 tests passing

Weighted TypeScript classifier — no model download, no network, fully synchronous.

**Exports:**
- `classifyActionRisk(ctx: ActionRiskContext): AiActionRisk` — core classifier
- `analyzeDomain(url)` — typo-squat (Levenshtein), HTTP-only, suspicious path, IP detection
- `detectUrgencySignals(title, text)` — urgency/scam phrase detection
- `detectBrandImpersonation(pageText, pageTitle, hostname)` — brand impersonation
- `isKnownSafeDestination(url)` — safe AI platform allowlist

**5 risk labels:** `safe` / `data_leakage` / `credential_theft` / `scam_form` / `suspicious_link`  
**Data files:** `brand-directory.json` (21 brands), `scam-patterns.json`, `action-risk-rules.json`, `labelled-scenarios.json`

---

### `packages/sdk-core` ✅ SCAFFOLDED — 0 tests

`ScamShield` public class:
- `.scan(text, context)` → `ScanResult` (detection + risk + policy + leakPreview + shouldBlock + isSafe)
- `.protectForm(form, options)` → submit-event interceptor with cleanup
- `.autoProtect(options)` → discovers and protects all forms on page

**Remaining gaps:** No unit tests, `protectFetch()` not yet exposed.

---

### `packages/guard-proxy` ✅ COMPLETE

Secure Express server — all API keys server-side only, never in the extension.

| Endpoint | API | Purpose |
|---|---|---|
| `GET /domain-intel?domain=` | WhoisXML API | WHOIS age, registrar, country |
| `POST /safe-browsing` | Google Safe Browsing v4 | Malware, phishing, social engineering threats |
| `POST /url-scan` | URLScan.io | Full page scan, verdict, score |
| Rate limiting | In-memory | 60 req/min per IP |
| CORS | `ALLOWED_ORIGIN` env var | Extension-origin restricted |

**Run:** `cd packages/guard-proxy && npm run dev`  
**Requires `.env`:** `WHOISXML_API_KEY`, `GOOGLE_SAFE_BROWSING_KEY`, `URLSCAN_API_KEY`, `ALLOWED_ORIGIN`, `PORT=3001`

---

### `scamshield-backend` (Python ML Backend) ✅ COMPLETE

> Repo: `D:\PROJECTS\Github\scamshield-backend` — separate repository, runs at `http://localhost:8000`

#### Dataset

| Property | Value |
|---|---|
| File | `final_dataset.csv` |
| Total URLs | 579,920 |
| Legitimate | 339,074 (58.5%) |
| Phishing | 240,846 (41.5%) |
| Feature groups | Lexical (URL structure), DNS, WHOIS |
| Total features | 74 numerical, no missing values |

#### Trained Model (`models/`)

| File | Purpose |
|---|---|
| `phishing_rf_model.pkl` | Trained `RandomForestClassifier` — 100 trees, 25 critical features |
| `feature_columns.json` | Exact feature order required for inference |
| `risk_weights.json` | Accuracy 96.4%, PR-AUC 0.98, risk threshold config |
| `brand-directory.json` | Brand impersonation reference (mirrors `packages/ai-engine/data`) |
| `scam-patterns.json` | Urgency + credential harvesting patterns |
| `action-risk-rules.json` | Behaviour-signal rules |
| `labelled-scenarios.json` | 10+ labelled real-world attack scenarios |
| `ai-engine.ts` | TypeScript integration reference (mirrors `packages/ai-engine`) |

**25 critical features used for inference:**
`url_length`, `domain_length`, `num_dots`, `num_hyphens`, `entropy_url`, `entropy_hostname`, `num_subdomains`, `has_at_symbol`, `is_ip_address`, `domain_age_days`, `registrar_valid`, `dns_resolves`, `has_mx_record`, `has_ns_record`, `ttl_value`, `resolves_to_private_ip`, `contains_login`, `contains_verify`, `contains_secure`, `contains_bank`, `contains_update`, `contains_account`, `uses_https`, `is_suspicious_tld`, `unusual_double_slash`

#### Training Pipeline (`src/`)

| Script | Purpose |
|---|---|
| `prepare_data.py` | Load and validate dataset |
| `feature_engineering.py` | Feature extraction from raw URLs |
| `train_classifier.py` | Full train → evaluate → export pipeline |
| `export_model.py` | Export `.pkl` + `feature_columns.json` + `risk_weights.json` |
| `notebooks/feature_engineering.ipynb` | Interactive EDA |
| `notebooks/model_training.ipynb` | Interactive model training (just completed) |

#### FastAPI Service (`scamshield-ai-service/`)

| File | Purpose |
|---|---|
| `app.py` | FastAPI application — `GET /health`, `POST /predict`, `POST /batch-predict` |
| `utils/feature_extractor.py` | `extract_url_features(url)` — same 25 features as training |
| `api/browser_integration.py` | Python reference client for extension background script |
| `Dockerfile` | Production container |
| `docker-compose.yml` | One-command local deployment |
| `requirements.txt` | `fastapi`, `uvicorn`, `scikit-learn 1.6.1`, `joblib`, `pandas`, `pydantic 2.x` |

**API contract (`POST /predict`):**

```jsonc
// Request
{ "url": "https://example.com/login" }

// Response
{
  "is_phishing": true,
  "risk_score": 0.81,       // 0–1 probability
  "confidence": 0.81,       // max class probability
  "risk_level": "dangerous", // "safe" | "suspicious" | "dangerous"
  "explanation": "URL matches phishing patterns. Proceed with caution"
}
```

**Risk thresholds:** `safe < 0.3`, `suspicious 0.3–0.6`, `dangerous ≥ 0.6`

#### Test Results (May 24, 2026)

| Test Case | Risk Score | Risk Level | Verdict |
|---|---|---|---|
| `paypal-confirm-identity.com/verify` | 0.81 | Dangerous | ✅ Correct |
| `amazon.com.suspicious-domain.ru/account` | 0.80 | Dangerous | ✅ Correct |
| `http://10.0.0.1:8080/update` | 0.95 | Dangerous | ✅ Correct |
| `secure-verify-account.phishing-site.com` | 0.83 | Dangerous | ✅ Correct |
| `mail.google.com` | 0.15 | Safe | ✅ Correct |
| `www.github.com` | 0.32 | Suspicious | ⚠️ False positive |
| `www.google.com` | 0.32 | Suspicious | ⚠️ False positive |
| `bit.ly/malware123` | 0.33 | Suspicious | ✅ Acceptable |

**Overall: 96.4% accuracy on held-out test set. Known false-positive rate on well-known domains at low risk scores (0.30–0.35 band).**

#### Integration with Extension Background SW

`apps/extension/src/background.ts` → `ML_PREDICT` message handler calls:
```
POST http://localhost:8000/predict  { url: string }
```
2-second timeout; falls back to local TypeScript `ai-engine` classifier if service unreachable.

---

## Extension — Feature Status

### Site Coverage (manifest `host_permissions`)

| Site / Platform | Content Script | Protection Mode |
|---|---|---|
| `chatgpt.com` / `chat.openai.com` | ✅ | AI tool — intercept before send |
| `claude.ai` | ✅ | AI tool — intercept before send |
| `gemini.google.com` | ✅ | AI tool — intercept before send |
| `perplexity.ai` | ✅ | AI tool — intercept before send |
| `mail.google.com` (Gmail) | ✅ | Email — scan on open + link intercept |
| `outlook.live.com` / `outlook.office.com` / `outlook.office365.com` | ✅ | Email — scan on open + link intercept |
| `http://localhost:8000/*` | — | ML backend (background SW only) |
| `http://localhost:3001/*` | — | Guard proxy (background SW only) |
| Generic websites | ❌ Pending | `<all_urls>` not yet added to manifest |

---

### Adapters

| Adapter | File | What it does |
|---|---|---|
| **ChatGPT** | `adapters/chatgpt.ts` | Button click + Enter + Cmd+Enter intercept |
| **Claude** | `adapters/claude.ts` | Button click + Enter intercept |
| **Gemini** | `adapters/gemini.ts` | Button click intercept |
| **Perplexity** | `adapters/perplexity.ts` | Button click + Enter intercept |
| **Gmail** | `adapters/gmail.ts` | Reading-mode scan on email open; link intercept on click in body |
| **Outlook** | `adapters/outlook.ts` | Same as Gmail — covers live.com, office.com, office365.com |
| **Generic Form** | `adapters/generic-form.ts` | Any page — form submit + link click + paste intercept; shows "ScamShield is checking…" indicator |

---

### Intelligence Layer (`apps/extension/src/intelligence/`)

| Module | What it does |
|---|---|
| `domain-intel.ts` | Structural domain checks (IP address, homoglyphs, suspicious TLD, excessive subdomains) + WHOIS age via guard proxy. Returns `DomainIntelligence` with `isNewDomain`, `isVeryNewDomain`, `isSuspiciousTLD`, `hasHomoglyphs`, `structuralRiskScore` |
| `url-reputation.ts` | Safe Browsing + URLScan via guard proxy. 10-min in-memory cache by `origin+pathname`. Returns `URLReputationResult` with `isKnownMalicious`, `safeBrowsingThreats[]`, `urlScanScore`, `urlScanVerdict` |
| `risk-classifier.ts` | Pure scoring — no API calls. Aggregates domain intel + URL reputation + page context into `RiskAssessment` (0–100 score, `RiskLevel`, `reasons[]`, `shouldBlock`, `shouldWarn`, `attackType`) |

---

### Page Context Extraction (`apps/extension/src/context/page-context.ts`)

Collects 14 signals on every page load and sends to background via `PAGE_CONTEXT` message:

| Signal | Detail |
|---|---|
| URL / hostname / title | Navigation metadata |
| `textSnippet` | First ~1500 chars of visible text (TreeWalker, visibility-aware) |
| `formLabels[]` | All form label + placeholder text |
| `inputTypes[]` | All input type attributes |
| `buttonTexts[]` | All button text values |
| `linkHrefs[]` | All `<a href>` values |
| `detectedBrands[]` | 28 known brands matched against page text (PayPal, Amazon, Google, ABSA, FNB, SARS, etc.) |
| `urgencyPhrases[]` | 13 regex patterns: "action required", "account suspended", "verify now", etc. |
| `hasSensitiveInputs` | `true` if password / tel / cc-number / ssn fields present |
| `hasPasswordField` | Explicit password field detection |
| `hasLoginForm` | Login form detection |
| `hasPaymentForm` | Payment form detection |
| `metaDescription` | `<meta name="description">` content |

---

### Background Service Worker (`apps/extension/src/background.ts`)

Central message bus and orchestrator. Handles 15 message types:

| Message | Purpose |
|---|---|
| `GET_CONFIG` | Fetches `ExtensionConfig` from `localhost:3000/api/extension` (5-min TTL cache) |
| `GET_STATS` | Returns total scans, blocked, override counts |
| `USAGE_EVENT` | Posts usage telemetry to main API |
| `INCIDENT` | Posts incident record to main API |
| `GET_PROMPTS` | Returns merged company + personal prompts |
| `SAVE_PROMPT` | Persists personal prompt to `chrome.storage.local` |
| `DELETE_PROMPT` | Removes personal prompt |
| `INSERT_PROMPT` | Forwards prompt content to active tab's content script |
| `REPLAY_RECORD` | Stores replay metadata (no raw values) — up to 50 records |
| `GET_REPLAY_HISTORY` | Returns replay records |
| `CLEAR_REPLAY_HISTORY` | Wipes all replay history |
| `PAGE_CONTEXT` | Stores page context per-tab; triggers domain intelligence fetch |
| `ASSESS_RISK` | Full risk pipeline: domain intel + URL reputation + risk classify → `RiskAssessment` |
| `ML_PREDICT` | Proxies ML service call to `localhost:8000/predict` (2-sec timeout) |
| `EMAIL_SCAN_LINKS` | Full pipeline for up to 10 email links: ML + WHOIS + Safe Browsing + URLScan via `Promise.allSettled` |

**Per-tab state cache:** `Map<tabId, { pageContext, lastAssessment, domainFetched }>` — avoids duplicate domain intel fetches per navigation.

---

### Overlays and Modals (`apps/extension/src/overlay/`)

| Modal | CSS Prefix | Purpose |
|---|---|---|
| **Risk Warning / Block** | `.acc-overlay-*` | Main protection overlay — risk score bar, reasons list, Redact & Send path, View Leak Replay, Why Blocked |
| **Leak Replay** | `.acc-lr-*` | Full-screen replay — masked values per category, exposure type, possible impact per item |
| **Why Was This Blocked?** | `.acc-wb-*` | Detail modal — detected categories with icons + accent colours, risk engine signals, AI behaviour analysis, triggered policy reasons |
| **Email Scan** | `.ss-em-*` | Fires when a suspicious email is opened — threat breakdown, risk score, requires explicit user choice |
| **Link Warning** | `.ss-lw-*` | Fires when a suspicious link is clicked in an email — domain, verdict, Safe Browsing threats, explicit confirm to proceed |

---

### Popup (`apps/extension/src/popup/`)

Four-tab popup (340 × 600px max):

| Tab | Contents |
|---|---|
| **Status** | Active/inactive pulse indicator; Total / Blocked / Override stat cards; Extension version, policy mode, domain mode info rows |
| **Activity** | Live feed of last 12 detections — category names, tool/site, risk badge (critical/high/medium/low), block/warn/override chip |
| **Prompts** | Personal + company-level prompt library — create, edit, delete, insert into active AI tool; company prompts are read-only |
| **Settings** | Server URL field + Connect; Dashboard link |

---

### Design System

| Property | Value |
|---|---|
| **Primary font** | Space Grotesk (300–700) — geometric cyber professional typeface |
| **Monospace font** | Space Mono (400, 700) — URLs, domain names, redacted value chips |
| **Primary accent** | `#00e676` (cyber green) |
| **Secondary accent** | `#00c853` (deep green) |
| **Background** | `#0b0b11` (near-black) |
| **Top bar glow** | `box-shadow: 0 0 8px rgba(0,230,118,0.6), 0 0 16px rgba(0,230,118,0.3)` |
| **Warn colour** | `#f59e0b` (amber) — semantic, unchanged |
| **Block / critical** | `#ef4444` (red) — semantic, unchanged |
| **Theme** | Dark (default) + Light toggle |
| **i18n** | English + German — 40+ keys |

---

## Protection Flows

### AI Tool Flow

```
User types in ChatGPT / Claude / Gemini / Perplexity
  ↓ adapter intercepts send event
detect(text) → DetectionResult
  ↓ if matches found
calculateRisk(detection, toolId)       → RiskResult (0–100)
evaluatePolicies(detection, config)    → PolicyEvaluationResult (allow/warn/block)
classifyActionRisk(context)            → AiActionRisk (label, confidence, explanation[])
buildLeakReplayPreview(matches)        → ReplayPreviewItem[] (masked)
  ↓
showOverlay(risk, policy, leakPreview, aiRisk)
  ├─ Risk score bar + level badge
  ├─ "Why was this blocked?" → WhyBlockedModal
  ├─ Redact & Send → editable textarea with [REDACTED] replacements
  ├─ View Leak Replay → LeakReplayModal (masked values, exposure types)
  └─ Override & Send (disabled if riskLevel = critical)
```

### Generic Form / Website Flow

```
Any page with sensitive form fields
  ↓ attachFormProtection() runs in content script
document.addEventListener("submit", capture)
document.addEventListener("click", capture)     ← link clicks
document.addEventListener("paste", capture)     ← paste events
  ↓ form submit with sensitiveFieldsPresent = true
event.preventDefault() + stopImmediatePropagation()
showCheckingIndicator() — "ScamShield is checking this page…"
chrome.runtime.sendMessage({ type: "ASSESS_RISK" })
  → background: domain intel + URL reputation + risk classify
  ↓
risk.shouldBlock → showRiskWarning(risk, onProceed)
risk.shouldWarn  → showRiskWarning(risk, onProceed)
```

### Email Protection Flow

```
Gmail / Outlook — email opened
  ↓ tryScanOpenEmailAsync()
extract links from email body (up to 10)
chrome.runtime.sendMessage({ type: "EMAIL_SCAN_LINKS", urls })
  → background: ML predict + WHOIS + Safe Browsing + URLScan (Promise.allSettled)
  ↓ if isSuspicious
showEmailScanModal(threats, score) — user must choose "Go back" or "Continue"

User clicks link inside email body
  ↓ installLinkInterceptor()
3-second race: EMAIL_SCAN_LINKS vs. local ML fallback
  → if suspicious → showLinkWarningModal(url, domain, verdict, threats)
     → user must confirm before navigation proceeds
```

---

## Test Coverage Summary

| Package | Tests | Status |
|---|---|---|
| `detection-engine` | 51 | ✅ All passing |
| `policy-engine` | 13 | ✅ All passing |
| `risk-engine` | 9 | ✅ All passing |
| `replay-engine` | 29 | ✅ All passing |
| `ai-engine` | 20 | ✅ All passing |
| `sdk-core` | 0 | ⚠️ No tests yet |

---

## Remaining Gaps

| Item | Priority | Notes |
|---|---|---|
| **Universal website coverage** | HIGH | Manifest `host_permissions` still scoped to 8 specific domains — needs `<all_urls>` for true any-site form protection |
| **Python ML backend** | ✅ COMPLETE | Exists at `D:\PROJECTS\Github\scamshield-backend` — FastAPI service, trained RandomForest (96.4% acc), `POST /predict` on `localhost:8000` |
| **sdk-core unit tests** | MEDIUM | `packages/sdk-core` has 0 tests |
| **`protectFetch()` on SDK** | MEDIUM | Fetch/XHR interception not exposed in sdk-core |
| **ARCHITECTURE.md** | LOW | "AI Human-Action Firewall" positioning document not written |

---

## How to Run

```bash
# Install all dependencies
pnpm install

# Build entire monorepo (10 packages)
pnpm build

# Run all tests
pnpm test

# Start the guard proxy (port 3001)
cd packages/guard-proxy
npm run dev

# Start the Python ML backend (port 8000)
cd D:\PROJECTS\Github\scamshield-backend\scamshield-ai-service
pip install -r requirements.txt   # first time only
python app.py
# → Uvicorn running on http://0.0.0.0:8000

# (Docker alternative)
docker-compose up

# Load the extension
# 1. pnpm build (above)
# 2. Chrome → chrome://extensions → Load unpacked → apps/extension/dist
```
