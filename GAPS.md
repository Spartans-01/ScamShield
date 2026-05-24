# ScamShield — Complete Missing-Pieces Reference
**Generated:** 2026-05-24  
**Purpose:** Full specification of every unbuilt feature — what it is, why it matters, exactly how it must work.  
**Scope:** Covers everything flagged in STATUS.md, ordered from highest to lowest implementation priority.

---

## Table of Contents

1. [packages/ai-engine — Core classifier package](#1-packagesai-engine--core-classifier-package)
2. [shared-types — Two missing types](#2-shared-types--two-missing-types)
3. [AI engine wired into content.ts](#3-ai-engine-wired-into-contentts)
4. [AI engine wired into sdk-core](#4-ai-engine-wired-into-sdk-core)
5. [Page context extraction in content.ts](#5-page-context-extraction-in-contentts)
6. [Behaviour signal tracking](#6-behaviour-signal-tracking)
7. [Generic form adapter — any website](#7-generic-form-adapter--any-website)
8. [Manifest broadening](#8-manifest-broadening)
9. [Domain risk analysis](#9-domain-risk-analysis)
10. [Phishing / fake site detection](#10-phishing--fake-site-detection)
11. [Link-click interceptor](#11-link-click-interceptor)
12. [Gmail / Outlook email page adapter](#12-gmail--outlook-email-page-adapter)
13. [sdk-core — protectFetch()](#13-sdk-core--protectfetch)
14. [sdk-core — static init pattern](#14-sdk-core--static-init-pattern)
15. [sdk-core — unit tests](#15-sdk-core--unit-tests)
16. [ai-engine — unit tests](#16-ai-engine--unit-tests)
17. [Demo app — AI engine display](#17-demo-app--ai-engine-display)
18. [ARCHITECTURE.md — positioning document](#18-architecturemd--positioning-document)
19. [README rewrite — AI Human-Action Firewall framing](#19-readme-rewrite--ai-human-action-firewall-framing)
20. [TensorFlow.js / ONNX upgrade roadmap note](#20-tensorflowjs--onnx-upgrade-roadmap-note)

---

## 1. `packages/ai-engine` — Core classifier package

### What it is
A new monorepo package at `packages/ai-engine/` that exports a single function `classifyActionRisk()`. This is the package that turns ScamShield from "regex scanner" into "AI action risk classifier." It receives the full context of what a user is about to do — not just the text they typed — and outputs a structured risk verdict.

### Why it matters
The detection engine tells you *what* was found ("credit card number, email address"). The AI engine tells you *why the action is dangerous* ("this looks like a credential-theft form on a fake banking page, not a legitimate AI tool"). Without this distinction, ScamShield cannot credibly claim to be an "AI Human-Action Firewall."

### File structure to create
```
packages/ai-engine/
  package.json          name: @scamshield/ai-engine
  tsconfig.json         extends ../../tsconfig.base.json
  vitest.config.ts
  src/
    index.ts            re-exports classifyActionRisk + types
    classifier.ts       the core function
    features.ts         all feature-extraction helpers
    labels.ts           label-determination logic
    signals.ts          urgency words, brand names, suspicious patterns
```

### Exact TypeScript interface

```typescript
// ── Input ─────────────────────────────────────────────────────────────────

export type ActionRiskContext = {
  /** Full URL of the destination page (form action URL or current page URL) */
  destinationUrl: string;

  /** document.title of the current page */
  pageTitle?: string;

  /** First ~500 chars of visible page body text (for urgency/brand scanning) */
  pageTextSnippet?: string;

  /** Text content of all <label> elements near the form being submitted */
  formLabels?: string[];

  /** detectionResult.categories — which PII/secret categories were found */
  detectedCategories: string[];

  /** Total number of distinct sensitive matches found */
  matchCount: number;

  /** The type of user action that triggered the scan */
  userAction: "prompt_send" | "form_submit" | "link_click";

  /** Signals collected from user behaviour during this session */
  behaviorSignals: {
    /** User pasted text into the field rather than typing character-by-character */
    pastedSensitiveData?: boolean;
    /** User hit submit within 3 seconds of the page loading (bot-like) */
    fastSubmit?: boolean;
  };
};

// ── Output ────────────────────────────────────────────────────────────────

export type AiActionRisk = {
  /** 0 = completely safe, 100 = maximum risk */
  score: number;

  /**
   * The best-fit risk label for this action.
   * safe               — no significant signals
   * data_leakage       — user sending sensitive data to an untrusted destination
   * credential_theft   — destination looks like it is harvesting passwords/keys
   * scam_form          — form shows signs of being a fake/impersonation page
   * suspicious_link    — URL contains signals of a phishing/redirect attack
   */
  label: "safe" | "data_leakage" | "credential_theft" | "scam_form" | "suspicious_link";

  /** 0–1 confidence in the assigned label (1 = very sure) */
  confidence: number;

  /** Human-readable list of reasons shown in the overlay's "Why?" section */
  explanation: string[];
};
```

### How the classifier must work (step by step)

The classifier is a **weighted feature scorer** — no model download, no network, fully synchronous. Every feature contributes a score delta. The final score is clamped to 0–100 and the label is determined by which feature cluster dominated.

**Step 1 — Extract features from context**

| Feature | How to extract |
|---|---|
| `isKnownSafeDestination` | URL hostname matches a known AI tool (chatgpt.com, claude.ai, etc.) |
| `isUnknownDestination` | Hostname not in any known-safe list |
| `isHttpOnly` | URL starts with `http://` not `https://` |
| `domainAge` | Cannot check WHOIS in browser — use domain pattern heuristics (see Domain Analysis section) |
| `typoSquatScore` | Levenshtein distance to known brands ≤ 2 (e.g. "g00gle.com" → 2 from "google.com") |
| `hasUrgencyWords` | pageTitle or pageTextSnippet contains words from urgency list |
| `hasBrandImpersonation` | Page text contains brand name but hostname doesn't match brand domain |
| `formLabelsAreSensitive` | formLabels contain "password", "card number", "ssn", "secret", "token", "cvv", etc. |
| `pastedSensitiveData` | behaviorSignals.pastedSensitiveData === true |
| `fastSubmit` | behaviorSignals.fastSubmit === true |
| `hasHighCriticalityCategories` | detectedCategories includes "secret", "credit_card", or "iban" |
| `categoryCount` | detectedCategories.length |
| `matchVolume` | matchCount |
| `userActionIsFormSubmit` | userAction === "form_submit" |
| `userActionIsLinkClick` | userAction === "link_click" |

**Step 2 — Score each feature**

Each feature adds to one of five buckets. The bucket with the highest total determines the label. A weighted sum of all buckets becomes the score.

```
safe bucket              — safe features reduce score
data_leakage bucket      — high-criticality categories + unknown destination
credential_theft bucket  — sensitive form labels + brand impersonation + fake page signals
scam_form bucket         — urgency words + HTTP-only + fast submit + form_submit action
suspicious_link bucket   — link_click + typo-squatting + redirect signals
```

Example weights (illustrative):

| Feature fires | Adds to bucket | Weight |
|---|---|---|
| isKnownSafeDestination | safe | +30 |
| isUnknownDestination | data_leakage | +20 |
| isHttpOnly | scam_form, suspicious_link | +25 each |
| typoSquatScore ≤ 2 | credential_theft, scam_form | +30 each |
| hasUrgencyWords | scam_form | +20 |
| hasBrandImpersonation | credential_theft | +35 |
| formLabelsAreSensitive | credential_theft | +25 |
| pastedSensitiveData | data_leakage | +15 |
| fastSubmit | scam_form | +20 |
| hasHighCriticalityCategories | data_leakage | +20 |
| categoryCount ≥ 3 | data_leakage | +15 |
| matchVolume ≥ 5 | data_leakage | +10 |
| userActionIsLinkClick + typosquat | suspicious_link | +35 |

**Step 3 — Determine label**

The label is the bucket with the highest accumulated score. Ties broken by: scam_form > credential_theft > data_leakage > suspicious_link > safe.

**Step 4 — Build explanation[]**

Each fired feature contributes a human-readable string to `explanation[]`. Only include strings for features that actually fired, so the explanation is always evidence-based.

Examples:
- `"Destination is not a recognised safe AI tool"`
- `"Page title contains urgency language: 'VERIFY NOW'"`
- `"Form collects password and card number together"`
- `"Domain uses HTTP without encryption"`
- `"User pasted sensitive data rather than typing it"`
- `"Domain closely resembles 'paypal.com' (possible typo-squatting)"`

**Step 5 — Compute confidence**

Confidence = `(winning bucket score) / (winning bucket score + second-highest bucket score)`. Clamp to 0–1. High confidence = one bucket dominated. Low confidence = multiple buckets near-equal.

---

## 2. `shared-types` — Two missing types

### What is missing
`ActionRiskContext` and `AiActionRisk` (defined above) must be added to `packages/shared-types/src/index.ts`. Every package that touches the AI engine imports from `@scamshield/shared-types` — this is the single source of truth for the type contract.

### How it must work
Simply add the two type exports to `packages/shared-types/src/index.ts`. The `ai-engine` package imports them. `content.ts` imports them. `sdk-core` imports them. No other change needed to the shared-types package itself.

### Impact if missing
Without the shared types, the ai-engine, content.ts, and sdk-core cannot be typed against each other consistently. The TypeScript compiler cannot catch mismatches between what content.ts passes as context and what the AI engine expects.

---

## 3. AI engine wired into `content.ts`

### What is missing
`apps/extension/src/content.ts` currently runs this pipeline:

```
detect() → calculateRisk() → evaluatePolicies() → buildLeakReplayPreview() → showOverlay()
```

The AI engine step is entirely absent. It should sit between `detect()` and `calculateRisk()`.

### How it must work

After `detect(text)` returns a `DetectionResult`, content.ts must:

1. **Build the `ActionRiskContext`** from available browser APIs:
   ```typescript
   const context: ActionRiskContext = {
     destinationUrl: adapter.id,           // or window.location.href for generic adapter
     pageTitle: document.title,
     pageTextSnippet: document.body.innerText.slice(0, 500),
     formLabels: extractFormLabels(),       // new helper — see section 5
     detectedCategories: detectionResult.categories,
     matchCount: detectionResult.matches.length,
     userAction: "prompt_send",            // or "form_submit" for generic adapter
     behaviorSignals: {
       pastedSensitiveData: hasPastedData, // from paste event tracking — see section 6
       fastSubmit: hasFastSubmit,          // from timing tracker — see section 6
     },
   };
   ```

2. **Call `classifyActionRisk(context)`** → `AiActionRisk`

3. **Pass the AI result into `calculateRisk()`**:
   The risk engine should receive the AI label as an additional signal. This means `calculateRisk()` needs a new optional parameter `aiRisk?: AiActionRisk` — when provided, it contributes a `"ai_context"` signal to the risk score if the label is not `"safe"`.

4. **Pass `aiRisk` to `showOverlay()`**:
   The overlay receives the label ("scam_form", "data_leakage", etc.) and `explanation[]` to show in the "Why?" panel. Currently the overlay only shows `riskSignals` from the risk engine — the AI explanation should appear as a separate section.

### Concrete change to the call site in `handleBeforeSend()`

```typescript
// BEFORE (current state):
const detectionResult = detect(text, config.customPatterns, []);
const riskResult = calculateRisk(detectionResult, toolId);

// AFTER (with ai-engine):
const detectionResult = detect(text, config.customPatterns, []);
const aiContext = buildActionContext(detectionResult, "prompt_send");  // new helper
const aiRisk = classifyActionRisk(aiContext);                          // new call
const riskResult = calculateRisk(detectionResult, toolId, aiRisk);    // aiRisk now feeds risk engine
```

---

## 4. AI engine wired into `sdk-core`

### What is missing
`packages/sdk-core/src/sdk.ts` currently calls `detect()`, `calculateRisk()`, `evaluatePolicies()`, and `buildLeakReplayPreview()` in sequence. It does not call `classifyActionRisk()`. The `ScanResult` type does not include `aiRisk`.

### How it must work

1. `sdk.scan(text, context)` must build an `ActionRiskContext` from the text and the optional `context` string (which is the `destinationUrl` for SDK callers).

2. `ScanResult` must gain an `aiRisk: AiActionRisk` field.

3. The `shouldBlock` flag must consider the AI label: a `"credential_theft"` or `"scam_form"` label with confidence > 0.7 should set `shouldBlock = true` even if the detection engine alone would only warn.

4. SDK consumers (web app integrators) can then do:
   ```typescript
   const result = shield.scan(userInput, window.location.href);
   if (result.aiRisk.label === "scam_form") {
     showWarning(result.aiRisk.explanation);
   }
   ```

---

## 5. Page context extraction in `content.ts`

### What is missing
The content script has access to the full DOM but currently only reads the text content of the AI tool's input field. It does not collect:
- `document.title`
- Visible page text (first ~500 chars of `document.body.innerText`)
- Form label text (`<label>` elements inside the form being submitted)
- Meta description

### How it must work

A new helper function `extractPageContext()` in `content.ts` (or a shared utility in `packages/detection-engine/src/page-context.ts`):

```typescript
function extractPageContext(): {
  pageTitle: string;
  pageTextSnippet: string;
  formLabels: string[];
} {
  const pageTitle = document.title ?? "";

  // First 500 chars of body text — enough for urgency word detection
  const pageTextSnippet = (document.body?.innerText ?? "").slice(0, 500);

  // All <label> elements on the page — helps detect credential-harvesting forms
  const formLabels = Array.from(document.querySelectorAll("label"))
    .map(el => el.innerText.trim().toLowerCase())
    .filter(text => text.length > 0 && text.length < 100);

  return { pageTitle, pageTextSnippet, formLabels };
}
```

This output feeds directly into `ActionRiskContext.pageTitle`, `pageTextSnippet`, and `formLabels`. The helper must run every time `handleBeforeSend()` is triggered, not once at page load, because SPAs change their DOM dynamically.

---

## 6. Behaviour signal tracking

### What is missing
The content script does not track:
- Whether the user pasted data into the input field (as opposed to typing it)
- Whether the user submitted the form very quickly after page load

Both signals are important for the AI engine: pasted sensitive data is a stronger indicator of data-leakage intent than typed data; fast submission is a scam-form signal.

### How it must work

**Paste tracking:**  
In `adapter.installHooks()`, after attaching the keydown/click listeners, also attach a `paste` event listener on the input element:

```typescript
// In BaseAdapter.installHooks()
const input = this.findInputElement();
if (input) {
  input.addEventListener("paste", () => {
    this.ctx?.onPaste?.();   // new callback on AdapterContext
  });
}
```

`AdapterContext` gains an optional `onPaste?: () => void` callback. In `content.ts`, the context factory sets `onPaste: () => { hasPastedData = true; }` — a simple boolean flag that resets to `false` after each submission.

**Fast-submit tracking:**  
Record `pageLoadTime = Date.now()` at the top of `content.ts`. In `handleBeforeSend()`, compute:

```typescript
const fastSubmit = Date.now() - pageLoadTime < 3000;
```

This flag is `true` if the user triggered a submission within 3 seconds of the page loading — a strong signal for bot-driven fake forms.

---

## 7. Generic form adapter — any website

### What is missing
The entire extension currently only activates on 4 specific domains: chatgpt.com, claude.ai, gemini.google.com, perplexity.ai. Every other website — including real phishing pages, fake banking forms, and malicious login pages — receives zero protection.

A new `GenericFormAdapter` must protect form submissions on any website.

### How it must work

**New file:** `apps/extension/src/adapters/generic-form.ts`

```typescript
export class GenericFormAdapter extends BaseAdapter {
  id = "web_form";

  matches(_url: string): boolean {
    // Matches any URL — this is the catch-all adapter.
    // It runs after all specific adapters; if a specific adapter matched, this is never used.
    return true;
  }

  findInputElement(): HTMLElement | null {
    // On a generic form, the "input element" is the form itself.
    // We intercept the form's submit event, not individual fields.
    return document.querySelector<HTMLElement>("form") ?? null;
  }

  findSendButton(): HTMLElement | null {
    return (
      document.querySelector<HTMLElement>('button[type="submit"]') ??
      document.querySelector<HTMLElement>('input[type="submit"]') ??
      null
    );
  }

  extractText(_input: HTMLElement): string {
    // For forms, collect all visible input field values
    const form = document.querySelector<HTMLFormElement>("form");
    if (!form) return "";
    const values = Array.from(form.elements)
      .filter((el): el is HTMLInputElement | HTMLTextAreaElement =>
        el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement
      )
      .filter(el => el.type !== "password" && el.type !== "hidden")
      .map(el => el.value)
      .filter(v => v.trim().length > 0);
    return values.join(" ");
  }

  // Override to intercept ALL forms, not just a known send button
  installHooks(ctx: AdapterContext): void {
    super.installHooks(ctx);
    // Additionally listen for form submit events
    document.addEventListener("submit", this.onFormSubmit, { capture: true });
  }

  destroy(): void {
    super.destroy();
    document.removeEventListener("submit", this.onFormSubmit, { capture: true });
  }
}
```

**Adapter selection change in `content.ts`:**  
The adapter resolution in `content.ts` currently returns `null` for unknown pages and does nothing. It must fall through to `GenericFormAdapter` when no specific adapter matches:

```typescript
// BEFORE:
const adapter = getAdapterForUrl(window.location.href);
if (!adapter) return;   // exits — no protection on non-AI-tool pages

// AFTER:
const adapter = getAdapterForUrl(window.location.href) ?? new GenericFormAdapter();
```

The `userAction` in the `ActionRiskContext` must be `"form_submit"` (not `"prompt_send"`) when the generic adapter is active.

---

## 8. Manifest broadening

### What is missing
`apps/extension/public/manifest.json` currently declares:

```json
"host_permissions": [
  "https://chatgpt.com/*",
  "https://chat.openai.com/*",
  "https://claude.ai/*",
  "https://gemini.google.com/*",
  "https://www.perplexity.ai/*",
  "https://perplexity.ai/*"
],
"content_scripts": [
  {
    "matches": [
      "https://chatgpt.com/*",
      ...
    ]
  }
]
```

The content script only injects on those 6 match patterns. No other site receives any protection.

### How it must work

**Option A — All URLs (full protection):**
```json
"host_permissions": ["<all_urls>"],
"content_scripts": [{ "matches": ["<all_urls>"], "js": ["content.js"] }]
```

This makes the extension active on every page. The content script's `init()` function must then be smart enough to:
1. Try specific adapters first (ChatGPT, Claude, etc.)
2. Fall back to `GenericFormAdapter` if no specific adapter matches
3. If no form is found on the page, do nothing — the overhead of injecting the script is minimal

**Option B — Selective (AI tools + known-risky sites):**  
Add additional known phishing/fraud categories via match patterns. More conservative, less useful for unknown phishing pages. Not recommended for the full vision.

**Reason Option A is correct:** Phishing pages appear on completely random domains. A static allowlist will never cover them.

---

## 9. Domain risk analysis

### What is missing
Neither the risk engine nor the AI engine currently examines the destination URL in any meaningful way beyond matching it against a 4-entry known-tools map. There is no analysis of:
- Whether the domain is HTTP vs HTTPS
- Whether the domain closely resembles a known brand (typo-squatting)
- Whether the domain is suspiciously short-lived (not checkable in-browser without a service, but domain pattern heuristics help)
- Whether the URL contains suspicious path patterns (`/login-verify`, `/confirm-account`, `/reset-password`)

### How it must work

A new utility file `packages/ai-engine/src/domain-analysis.ts` (used internally by the classifier):

```typescript
export type DomainRiskSignals = {
  isHttpOnly: boolean;
  typoSquatTarget: string | null;   // null = no match, otherwise the brand it resembles
  typoSquatDistance: number;        // Levenshtein distance
  hasSuspiciousPath: boolean;
  isKnownSafeDomain: boolean;
  isIPAddress: boolean;
  hasSubdomainOfBrand: boolean;     // "paypal.evil.com" — brand in subdomain, not apex
};

export function analyzeDomain(url: string): DomainRiskSignals;
```

**Typo-squat detection algorithm:**  
For each brand in a `KNOWN_BRANDS` set (`["paypal", "google", "microsoft", "apple", "amazon", "chase", "wellsfargo", "bankofamerica", "gmail", "outlook", "facebook", "instagram"]`), compute the Levenshtein distance between the URL's apex domain (stripped of TLD) and the brand name. If distance ≤ 2 and the domain is NOT the actual brand domain, flag it.

**Suspicious path patterns:**  
Check the pathname against a list:
```
/login, /verify, /confirm, /reset-password, /account-suspended,
/update-payment, /signin, /secure-login, /banking/login
```

**IP address detection:**  
If the hostname matches an IPv4 pattern (`/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/`), it is an IP address — almost never legitimate for banking or login.

**Subdomain brand abuse:**  
Check if any segment of the full hostname (split by `.`) matches a known brand name, but the apex domain does not. E.g. `paypal.login-verify.xyz` — `paypal` appears in subdomain but apex is `login-verify.xyz`.

---

## 10. Phishing / fake site detection

### What is missing
No part of the system currently scans the *page itself* for signs of being a phishing or fake site. The extension only scans what the user is *about to send*, not where they are sending it.

### How it must work

A new utility `packages/ai-engine/src/signals.ts` (also used internally by the classifier):

**Urgency word detection:**
```typescript
const URGENCY_WORDS = [
  "urgent", "immediately", "verify now", "account suspended",
  "limited time", "action required", "expire", "confirm your identity",
  "your account will be", "unusual activity", "sign in to verify",
  "click here to restore", "security alert", "warning"
];

export function detectUrgencySignals(title: string, text: string): string[] {
  // Returns list of matched urgency phrases found in title or text
}
```

**Brand impersonation detection:**
```typescript
const BRAND_OFFICIAL_DOMAINS: Record<string, string> = {
  paypal: "paypal.com",
  google: "google.com",
  microsoft: "microsoft.com",
  apple: "apple.com",
  amazon: "amazon.com",
  chase: "chase.com",
  wellsfargo: "wellsfargo.com",
};

export function detectBrandImpersonation(
  pageText: string,
  currentHostname: string
): string | null {
  // Returns the impersonated brand name if the page text prominently 
  // mentions a brand but the current hostname is not that brand's domain.
  // Returns null if no impersonation detected.
}
```

These two functions are called from the classifier's feature extraction step. Their results feed `hasUrgencyWords` and `hasBrandImpersonation` in the `ActionRiskContext`.

**Passive scan mode:**  
On page load (when the content script first runs), these signals should be computed once and cached. This passive scan does not block anything — it just pre-computes context so it is available instantly when the user tries to submit a form. The passive scan result can also trigger a subtle warning icon in the extension's toolbar badge (amber dot = something looks suspicious on this page).

---

## 11. Link-click interceptor

### What is missing
Currently the extension only intercepts `prompt_send` and `form_submit` actions. It does not intercept link clicks. A user clicking a phishing link in a Gmail page or in a forum post receives no protection.

### How it must work

**New action type:** `userAction: "link_click"` is already defined in `ActionRiskContext` — but nothing currently produces it.

**Where to add this:**
- In `GenericFormAdapter` (or a new `LinkInterceptor` utility) — attach a `click` handler to the document
- When the clicked element is an `<a>` tag with an `href`, extract the URL
- Build a minimal `ActionRiskContext` with `userAction: "link_click"`, `destinationUrl: href`
- Run `classifyActionRisk()` synchronously (it is fast — no network)
- If the AI label is `"suspicious_link"` or `"credential_theft"` with confidence > 0.6, prevent navigation and show a lightweight inline warning (not the full overlay — a small banner is enough)
- The user must be able to proceed anyway (no hard block on link clicks, only soft warnings)

**What the AI engine checks for link clicks:**
- Typo-squatting of known brands
- HTTP-only URLs
- Known redirect/tracking domains
- Suspicious path patterns
- URL contains `@` (credential bypass trick: `http://paypal.com@evil.com/`)
- URL contains suspicious query params (`?redirect=`, `?token=`, `?confirm=`)

---

## 12. Gmail / Outlook email page adapter

### What is missing
There are no adapters for email clients. A user typing an email containing sensitive data (contract terms, HR data, credentials) in Gmail or Outlook web receives zero protection.

### How it must work

**New files:**
- `apps/extension/src/adapters/gmail.ts`
- `apps/extension/src/adapters/outlook.ts`

These adapters extend `BaseAdapter` and implement the same interface as the AI tool adapters (ChatGPT, etc.).

**Gmail adapter behaviour:**
- `matches(url)`: `mail.google.com`
- `findInputElement()`: Gmail's compose window uses a `div[aria-label="Message Body"]` contenteditable
- `findSendButton()`: `div[data-tooltip*="Send"]` or `[aria-label*="Send"]`
- `extractText()`: `innerText` of the contenteditable compose body
- `userAction` in context: `"prompt_send"` (email send is analogous to prompt send)

**Outlook adapter behaviour:**
- `matches(url)`: `outlook.live.com`, `outlook.office.com`, `outlook.office365.com`
- `findInputElement()`: Outlook uses `div[aria-label="Message body"]`
- `findSendButton()`: `button[aria-label*="Send"]`
- Same `extractText()` pattern

**Manifest addition:**
```json
"https://mail.google.com/*",
"https://outlook.live.com/*",
"https://outlook.office.com/*",
"https://outlook.office365.com/*"
```

(These would be included automatically if Option A manifest broadening is adopted.)

**Difference from AI tool adapters:**  
Email protection is a warn-only channel by default — blocking an email send is more disruptive than blocking an AI prompt. The block-only policy (section 5 of STATUS.md) should not apply to email adapters unless the org policy explicitly enables it.

---

## 13. `sdk-core` — `protectFetch()`

### What is missing
The SDK currently only protects forms via submit-event interception. There is no way for an application to protect `fetch()` / `XMLHttpRequest` calls that send data to APIs — a common pattern in SPAs that don't use traditional form submission.

### How it must work

**New method on `ScamShield`:**

```typescript
protectFetch(
  url: string,
  init: RequestInit,
  options?: { context?: string; onBlocked?: (result: ScanResult) => void }
): Promise<Response | null>
```

**Behaviour:**
1. Extract the body from `init.body` — if it is a `string`, scan it directly; if it is `FormData`, serialize to key=value pairs; if it is JSON (`Content-Type: application/json`), `JSON.stringify()` and scan
2. Run `this.scan(bodyText, url)`
3. If `result.shouldBlock`:
   - Call `options.onBlocked?.(result)`
   - Return `null` (caller is responsible for handling null — prevents the fetch)
4. If not blocked, call `window.fetch(url, init)` and return the `Response`

**Usage pattern for SDK consumers:**
```typescript
const shield = new ScamShield({ policies: myPolicies });

// Instead of:
await fetch("/api/submit", { method: "POST", body: JSON.stringify(payload) });

// Use:
const response = await shield.protectFetch("/api/submit", {
  method: "POST",
  body: JSON.stringify(payload),
  headers: { "Content-Type": "application/json" }
}, {
  onBlocked: (result) => showErrorToUser(result.risk.level, result.leakPreview)
});

if (!response) return; // was blocked
```

---

## 14. `sdk-core` — Static init pattern

### What is missing
The current SDK is instance-based: `new ScamShield(options)`. The mentor asked for a static `ScamShield.init()` pattern that is more idiomatic for page-level singletons and is easier to demonstrate in one line.

### How it must work

```typescript
// Static factory
ScamShield.init({ mode: "strict", enableReplay: true, policies: [...] }): ScamShield

// Options
type InitOptions = {
  mode?: "strict" | "warn-only" | "monitor";
  // strict   = block on critical risk
  // warn-only = always show overlay, never hard block
  // monitor  = silent scan, no UI, just emits events
  enableReplay?: boolean;
  policies?: Policy[];
  customPatterns?: CustomPattern[];
  onDetection?: (result: ScanResult) => void;
};
```

Internally, `ScamShield.init()` creates a singleton instance, stores it as `ScamShield._instance`, and calls `this.autoProtect()` if `mode !== "monitor"`.

The existing instance-based API (`new ScamShield(options)`) must continue to work — static init is an addition, not a replacement.

---

## 15. `sdk-core` — Unit tests

### What is missing
`packages/sdk-core/` has 0 unit tests. The SDK is the public integration surface — it must be tested.

### What must be tested

**File:** `packages/sdk-core/src/__tests__/sdk.test.ts`

| Test case | What it proves |
|---|---|
| `scan()` returns `isSafe: true` for clean text | Safe path works |
| `scan()` returns `shouldBlock: true` for secret + critical risk | Block path works |
| `scan()` `leakPreview` contains masked values, never raw | Privacy guarantee |
| `scan()` `shouldBlock` is false when risk is warn-only | Threshold correct |
| `protectForm()` attaches submit listener | Hook installs |
| `protectForm()` cleanup removes listener | No memory leaks |
| `autoProtect()` finds and protects all forms | Bulk hook works |
| Once ai-engine exists: `scan()` `aiRisk.label` is correct for known inputs | AI path works |

---

## 16. `ai-engine` — Unit tests

### What is missing
The ai-engine package does not exist yet. When it is built, it needs a test suite covering all 5 label outcomes.

### What must be tested

**File:** `packages/ai-engine/src/__tests__/classifier.test.ts`

| Test case | Input | Expected label |
|---|---|---|
| Known AI tool, clean categories | `destinationUrl: "https://chatgpt.com"`, no categories | `"safe"` |
| API key sent to unknown site | unknown URL, categories: `["secret"]` | `"data_leakage"` |
| Form with password/cvv labels, HTTP only | `formLabels: ["password", "cvv"]`, `isHttpOnly: true` | `"credential_theft"` |
| Page with urgency words + fast submit | `hasUrgencyWords: true`, `fastSubmit: true` | `"scam_form"` |
| Typo-squatted link click | `destinationUrl: "http://paypa1.com"`, `userAction: "link_click"` | `"suspicious_link"` |
| Brand name in page text, wrong domain | `pageText: "PayPal Security Alert"`, domain: `login-secure.xyz` | `"credential_theft"` |
| Confidence is high when signals are clear | Single dominant cluster | `confidence >= 0.75` |
| Confidence is low when signals conflict | Multiple equal clusters | `confidence < 0.6` |
| `explanation[]` is non-empty when label is not safe | Any non-safe input | `explanation.length > 0` |
| `explanation[]` contains only fired signals | No hallucinated reasons | each string matches a real feature |

---

## 17. Demo app — AI engine display

### What is missing
`apps/demo-app/src/main.ts` currently shows:
- `shouldBlock` (boolean)
- `risk.level` and `risk.score`
- Leak Replay row list

It does not show the AI engine output (`aiRisk.label` and `aiRisk.explanation[]`) because the engine does not exist yet.

### How it must work

Once the AI engine is wired into `sdk-core`, the demo's `showResult()` function must be extended to render:

```html
<div class="ai-verdict">
  <span class="ai-label ai-label--${result.aiRisk.label}">${result.aiRisk.label.replace(/_/g, ' ')}</span>
  <span class="ai-confidence">${Math.round(result.aiRisk.confidence * 100)}% confidence</span>
  <ul class="ai-explanation">
    ${result.aiRisk.explanation.map(e => `<li>${e}</li>`).join('')}
  </ul>
</div>
```

The three demo scenarios must be updated so each one produces a *different* AI label to demonstrate the classifier's range:

| Demo tab | Expected AI label | How to achieve |
|---|---|---|
| Safe Input | `safe` | Known context, no sensitive categories |
| PII Heavy | `data_leakage` | IBAN + email, destination context is unknown |
| Developer Secrets | `credential_theft` | API keys + form labels include "API Key", "Secret" |

A fourth demo scenario could be added: **"Phishing Simulation"** — uses a fake urgency page with `pageTitle: "URGENT: Verify your account"`, `formLabels: ["password", "card number"]`, `isHttpOnly: true` → should produce `scam_form` label.

---

## 18. `ARCHITECTURE.md` — Positioning document

### What is missing
There is no architecture documentation. The README describes the extension as "a browser extension that prevents you from accidentally leaking sensitive data to AI chatbots." This is underselling the product concept. The mentor wants the system positioned as an **AI Human-Action Firewall**.

### What must be in this document

**File:** `ARCHITECTURE.md` at the monorepo root.

**Required sections:**

1. **The problem statement** — Humans are the last line of defence but they are the weakest link. When a user pastes an API key into a fake support form, their employer's entire cloud infrastructure may be at risk. The attack surface is every human action, not just AI prompts.

2. **The firewall concept** — ScamShield intercepts at the human decision point. Not at the network level (too late), not at the server level (too late), but at the exact moment the user is about to commit an action. Before Send. Before Submit. Before Click. Before Damage.

3. **The architecture diagram** — Full ASCII/Mermaid diagram showing:
   - User Action layer (prompt send / form submit / link click)
   - ScamShield Guard (extension) and ScamShield SDK (app integration) as two parallel entry points
   - Both converging on the shared package pipeline:
     - Detection Engine → AI Engine → Risk Engine → Policy Engine → Replay Engine
   - Outputs: Block / Warn / Allow / Educate

4. **Package responsibilities** — One paragraph per package explaining exactly what it does and does not do.

5. **Data flow narrative** — "A user pastes their AWS secret key into a form on what appears to be a bank page. Here is what happens..."

6. **Security model** — All processing is client-side. No raw text ever leaves the browser. Only metadata (category + match count + timestamp) is stored in `chrome.storage.local`. The user's sensitive data is never transmitted to any ScamShield server.

7. **Roadmap** — The current AI engine is a weighted classifier. The next step is TensorFlow.js with a small pre-trained model for intent classification. After that: ONNX model for cross-platform mobile (React Native) support.

---

## 19. README rewrite — AI Human-Action Firewall framing

### What is missing
The current README (inferred from project state) positions ScamShield as a browser extension for AI tool users. This is too narrow for the full vision and too modest for a competitive pitch.

### How it must be rewritten

**New headline:**
> **ScamShield — The AI Human-Action Firewall**  
> Stop data leaks, credential theft, and scam interactions before they happen.  
> Before Send. Before Submit. Before Damage.

**What must be in the README:**

1. **One-liner elevator pitch** — "ScamShield is a browser extension and developer SDK that intercepts unsafe user actions in real time, combining regex-based data detection with an AI context classifier to distinguish a legitimate AI prompt from a credential-theft attack."

2. **Three protection modes** — Prompt Protection / Form Protection / Link Protection (even though Link Protection is partially unbuilt, document the full vision)

3. **Architecture overview** diagram (abbreviated from ARCHITECTURE.md)

4. **SDK quick start** — Show `ScamShield.init()` and `shield.scan()` in 5 lines of code

5. **Extension install instructions** — Load from `apps/extension/dist/` as unpacked extension

6. **Test + build commands** — `pnpm build`, `pnpm test` summary

7. **Package reference table** — Each package, its purpose, test count

8. **Honest AI section** — "The current AI engine is a local, synchronous weighted classifier. No model weights are downloaded. No network calls are made. The roadmap includes an optional TensorFlow.js model for higher accuracy."

9. **Security model note** — "All detection runs client-side. No text is sent to any ScamShield server."

10. **Compliance mentions** — GDPR Art. 4 (PII), PCI-DSS (credit card), SOC 2 (secret key leakage) — these are already baked into the detection categories

---

## 20. TensorFlow.js / ONNX upgrade roadmap note

### What is missing
No document or code comment describes the upgrade path from the current weighted classifier to a proper ML model. This is important for the pitch: judges/mentors need to know the current implementation is *intentionally* lightweight, not an oversight.

### What must exist

A section in both ARCHITECTURE.md and the README that reads:

> **AI Engine Roadmap**
>
> **Current (MVP):** Synchronous weighted feature classifier written in TypeScript.
> No model file, no download, zero latency, works offline. Covers 15 contextual
> features across 5 risk labels.
>
> **v2 — TensorFlow.js model:** A small (~500 KB) fine-tuned text classification
> model loaded via `@tensorflow/tfjs`. Runs in-browser via WebGL/WASM. Higher
> accuracy on novel phishing language. Requires a one-time model download on
> extension install.
>
> **v3 — ONNX runtime:** ONNX format enables the same model to run in:
> - Chrome/Edge extension (via onnxruntime-web)
> - React Native mobile app (via onnxruntime-react-native)
> - Node.js server-side SDK (via onnxruntime-node)
>
> This makes the full detection + AI pipeline portable to mobile without
> retraining or rewriting.

A companion comment should also exist at the top of `packages/ai-engine/src/classifier.ts` making clear this is an intentional MVP and not a placeholder:

```typescript
/**
 * AI Action Risk Classifier — MVP Implementation
 *
 * This is a synchronous, deterministic weighted feature classifier.
 * It does NOT use a neural network model. This is intentional for v1:
 *  - Zero latency (no async/await required)
 *  - No model download or network dependency
 *  - Fully testable with deterministic inputs
 *  - Transparent (every score contribution is traceable)
 *
 * Upgrade path: see ARCHITECTURE.md §7 for TensorFlow.js / ONNX roadmap.
 */
```

---

## Summary Checklist

| # | Item | Package / File | Priority |
|---|---|---|---|
| 1 | `classifyActionRisk()` classifier function | `packages/ai-engine/` (new) | CRITICAL |
| 2 | `ActionRiskContext` + `AiActionRisk` types | `packages/shared-types/` | CRITICAL |
| 3 | Wire AI engine into `content.ts` pipeline | `apps/extension/src/content.ts` | CRITICAL |
| 4 | Wire AI engine into `sdk-core.scan()` | `packages/sdk-core/` | CRITICAL |
| 5 | `extractPageContext()` helper in content.ts | `apps/extension/src/content.ts` | HIGH |
| 6 | Paste event + fast-submit tracking | `apps/extension/src/adapters/base.ts` | HIGH |
| 7 | `GenericFormAdapter` for any website | `apps/extension/src/adapters/generic-form.ts` (new) | HIGH |
| 8 | Manifest broadened to `<all_urls>` | `apps/extension/public/manifest.json` | HIGH |
| 9 | Domain analysis utility (typo-squat, HTTP, path) | `packages/ai-engine/src/domain-analysis.ts` (new) | HIGH |
| 10 | Phishing signals utility (urgency, brand impersonation) | `packages/ai-engine/src/signals.ts` (new) | HIGH |
| 11 | Link-click interceptor | `apps/extension/src/adapters/generic-form.ts` | MEDIUM |
| 12 | Gmail adapter | `apps/extension/src/adapters/gmail.ts` (new) | MEDIUM |
| 13 | Outlook adapter | `apps/extension/src/adapters/outlook.ts` (new) | MEDIUM |
| 14 | `protectFetch()` on `ScamShield` class | `packages/sdk-core/src/sdk.ts` | MEDIUM |
| 15 | `ScamShield.init()` static factory | `packages/sdk-core/src/sdk.ts` | MEDIUM |
| 16 | `sdk-core` unit tests | `packages/sdk-core/src/__tests__/sdk.test.ts` (new) | MEDIUM |
| 17 | `ai-engine` unit tests (5 labels + confidence + explanation) | `packages/ai-engine/src/__tests__/classifier.test.ts` (new) | HIGH (with #1) |
| 18 | Demo app renders `aiRisk.label` + `explanation[]` | `apps/demo-app/src/main.ts` | MEDIUM |
| 19 | `ARCHITECTURE.md` with firewall positioning + diagram | `ARCHITECTURE.md` (new) | HIGH (pitch) |
| 20 | README rewrite with full framing | `README.md` | HIGH (pitch) |
| 21 | TensorFlow.js / ONNX roadmap note | `ARCHITECTURE.md` + `README.md` | LOW (pitch) |
