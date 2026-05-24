# ScamShield — Final Build Roadmap
> Mentor direction for the final 48-hour sprint.  
> This document defines the product story, architecture, team splits, timeline, and the three demo scenes that can win.

---

## The Problem With the Current Direction

The idea is not weak. The problem is that it became too wide.

The goal now is to turn it into **one powerful product story** with only the strongest features.

---

## Final Product Direction

### ScamShield = AI Human-Action Firewall

ScamShield protects users before they do something dangerous:

- Before they submit credentials to a fake website
- Before they click a scam email link
- Before they leak secrets into AI tools
- Before an app sends sensitive data through a form or request

**The winning message:**

> ScamShield does not only detect scams. It stops unsafe human actions before data leaves the browser or application.

### Two Delivery Modes

| Mode | What it is |
|---|---|
| **ScamShield Guard** | Browser extension — protects users across the web |
| **ScamShield SDK** | Developer toolkit — apps embed the same protection |

Both use the same core engine:

```
Detection Engine
+ AI Context Classifier
+ Domain Intelligence APIs
+ Risk Engine
+ Policy Engine
+ Leak / Attack Replay
```

That is strong, realistic, and aligned with the hackathon.

---

## The Four Features

The four features selected by the team are good. But they must be presented as **one system**, not four random modules.

---

### Feature 1 — Generic Website & Form Protection

This is the **main ScamShield Guard feature**.

It protects users on suspicious websites, fake login pages, fake banking pages, scam forms, and unsafe links.

#### What it must do

```
User visits page
↓
ScamShield reads current tab URL + page context
↓
Domain intelligence checks the domain
↓
AI engine classifies page/action risk
↓
User submits form or clicks link
↓
ScamShield blocks/warns before action completes
```

#### What it should collect

**From the active tab:**
- Current URL
- Domain / hostname
- Page title
- Visible page text snippet
- Form labels
- Input types
- Button text
- Links on page
- Detected brand names
- Urgency phrases

**From APIs:**
- Domain creation date
- Domain age
- Registrar / registration metadata
- Malicious reputation (if available)
- URL scan result (if suspicious)

**From the user action:**
- Form submission
- Link click
- Paste event
- Fast submit timing
- Sensitive data categories detected

#### Secure API Integration

Do not put private API keys directly inside the extension — extension code can be inspected. The secure approach is:

```
Extension
↓
Background script
↓
Small backend / proxy API
↓
WHOISXML / URLScan / Safe Browsing style service
```

For the hackathon, a local/hosted mini proxy is enough.

#### Minimum Working Version

```
Open fake banking / scam page
↓
ScamShield detects suspicious domain / page / form
↓
User enters password or ID
↓
User clicks Submit
↓
ScamShield blocks
↓
Shows risk score + reasons + Attack Replay
```

This is one of the strongest demo moments.

---

### Feature 2 — AI Engine with JSON Dataset

This is the **intelligence layer**.

Do not call it only regex. Do not make it sound like fake AI. Position it correctly:

> ScamShield uses an explainable local AI context classifier trained/configured from a JSON knowledge base of scam patterns, sensitive action rules, brand profiles, and labelled attack scenarios.

#### JSON Dataset Files to Create

```
packages/ai-engine/data/brand-directory.json
packages/ai-engine/data/scam-patterns.json
packages/ai-engine/data/action-risk-rules.json
packages/ai-engine/data/labelled-scenarios.json
```

#### Example: `brand-directory.json`

```json
{
  "fnb": {
    "officialDomains": ["fnb.co.za"],
    "keywords": ["fnb", "first national bank", "online banking"]
  },
  "sars": {
    "officialDomains": ["sars.gov.za"],
    "keywords": ["sars", "tax refund", "eFiling"]
  },
  "capitec": {
    "officialDomains": ["capitecbank.co.za"],
    "keywords": ["capitec", "bank account", "banking app"]
  }
}
```

#### Example: `scam-patterns.json`

```json
{
  "urgency": [
    "verify now",
    "account suspended",
    "action required",
    "limited time",
    "your account will be blocked"
  ],
  "credentialHarvesting": [
    "enter your password",
    "confirm your identity",
    "update your banking details",
    "security verification"
  ],
  "financialScam": [
    "tax refund",
    "payment failed",
    "claim your reward",
    "unusual transaction"
  ]
}
```

#### AI Engine Output Shape

```typescript
{
  score: 94,
  label: "scam_form",
  confidence: 0.89,
  explanation: [
    "Page mentions FNB but domain is not fnb.co.za",
    "Urgency phrase detected: account suspended",
    "Form requests password and ID number",
    "Domain intelligence returned high-risk indicators"
  ]
}
```

#### Why This Is Defensible

Tell judges:

> "Our MVP AI engine is an explainable, data-driven classifier using a JSON knowledge base of scam patterns, brand profiles, user-action context, and domain intelligence. It is local-first, deterministic, testable, and designed to upgrade later to TensorFlow.js or ONNX."

That is serious and honest.

---

### Feature 3 — Functional SDK

This is crucial. The SDK is the feature that makes the solution feel like it belongs inside real software.

> The SDK is the proof that ScamShield is not only a browser extension.

#### What the SDK Must Do

A developer should be able to add ScamShield like this:

```typescript
import { ScamShield } from "@scamshield/sdk-core";

ScamShield.init({
  mode: "strict",
  enableReplay: true
});

ScamShield.protectForm("#login-form");
ScamShield.protectForm("#payment-form");
```

Then ScamShield protects the app:

```
User submits form
↓
SDK scans form values
↓
AI engine classifies action risk
↓
Domain/API context is checked
↓
Risk engine calculates score
↓
Policy engine decides allow/warn/block
↓
Attack Replay explains what was stopped
```

#### Important Strategy

The extension should use the same SDK/core logic internally. The story becomes:

> "We built the SDK first as the core protection layer. Our browser extension is one implementation of that SDK for users across the web."

Even if technically the extension imports shared packages rather than the SDK package directly, the explanation is: **SDK and Guard both use the same ScamShield core engine.**

#### Minimum SDK Demo

Build a demo app with 3 forms:

| Form | Expected outcome |
|---|---|
| Safe contact form | Allowed |
| Payment / PII form | Warning / block |
| Developer secrets form | Critical block |

Show the integration code on screen:

```typescript
ScamShield.protectForm("#developer-support-form");
```

Then submit:

```
STRIPE_SECRET_KEY=sk_live_...
DATABASE_URL=postgres://admin:SuperSecret123@prod-db...
```

ScamShield blocks and shows Leak Replay. That proves the SDK can be embedded into any web application.

#### Mobile / Cross-Platform Story

> "Our MVP is a web TypeScript SDK. The architecture is portable to React Native, desktop Electron apps, and backend SDKs because the core detection, AI, and policy engines are framework-independent."

Do not claim mobile is already built unless it is.

---

### Feature 4 — Email Scam Detection

This is strong, but it must not become too huge.

Email scam detection should focus on **opened email + link click protection**, not scanning the whole inbox.

#### What it Should Do — Gmail First

```
User opens suspicious email
↓
ScamShield reads visible email subject / body / links
↓
AI engine detects scam context
↓
User clicks suspicious link
↓
ScamShield pauses navigation
↓
Domain intelligence checks link
↓
Warning appears before user leaves email
```

#### What it Should Detect

- Urgency language
- Fake refund messages
- Fake account suspension messages
- Brand impersonation
- Suspicious sender / link mismatch
- Links pointing to non-official domains
- Shortened or redirected URLs

#### Minimum Email MVP

**Gmail only.** Outlook is roadmap.

The demo should show:

```
Email says: "Your SARS refund is ready. Verify now."
Link: sars-refund-claim.xyz
↓
ScamShield blocks click
Reasons:
  - SARS mentioned
  - domain is not sars.gov.za
  - urgency/refund scam pattern detected
  - domain intelligence indicates suspicious domain
```

This is a powerful real-world demo.

---

## The Valuable Product — Pitch It This Way

Do not pitch 20 features. Pitch this:

> **ScamShield protects the user's dangerous actions across 3 places:**
>
> 1. **Websites** — Fake login pages, scam forms, suspicious domains.
> 2. **Emails** — Scam links and impersonation messages before click.
> 3. **Applications** — SDK embedded into apps to secure forms and sensitive submissions.
>
> And one existing bonus:
>
> 4. **AI tools** — Stops leaking secrets into AI prompts.

AI prompt protection should become a **supporting proof**, not the whole product.

---

## Final Product Architecture

```
                 User Action
        Send / Submit / Click / Paste
                         │
        ┌────────────────┴────────────────┐
        │                                 │
 ScamShield Guard                  ScamShield SDK
 Browser Extension                 App Integration
        │                                 │
        └────────────────┬────────────────┘
                         │
              Detection Engine
        PII, secrets, credentials, forms
                         │
              Domain Intelligence
        WHOIS / URL reputation / typosquatting
                         │
              AI Context Classifier
        JSON scam dataset + action context
                         │
              Risk Engine
        0–100 explainable score
                         │
              Policy Engine
        Allow / Warn / Block / Redact
                         │
              Replay Engine
        Leak Replay / Attack Replay
```

---

## Team Assignment

**3 builders + 1 documentation lead.**

---

### Builder 1 — Web Threat Intelligence + Generic Website/Form Protection

Owns Feature 1 completely.

**Responsibilities:**
- Generic website / form adapter
- Active tab analysis
- Domain classification
- WHOIS / domain API integration
- URL reputation / deep scan integration
- Fake website indicators
- Form submit protection
- Link click protection for websites

**Files / modules:**
```
apps/extension/src/adapters/generic-form.ts
apps/extension/src/context/page-context.ts
apps/extension/src/intelligence/domain-intel.ts
apps/extension/src/intelligence/url-reputation.ts
apps/extension/src/background.ts
apps/extension/public/manifest.json
```

**Must deliver:**
```
User visits suspicious website
↓
Domain API returns intelligence
↓
User submits sensitive form
↓
ScamShield blocks/warns
↓
Shows score + reasons
```

**Do not wait for AI engine.** Use a temporary mock:

```typescript
const aiRisk = classifyActionRisk?.(context) ?? fallbackRisk(context);
```

---

### Builder 2 — AI Engine + Email Scam Detection

Owns the intelligence layer and email context.

These belong together because email detection depends heavily on AI context classification.

**Responsibilities:**
- AI engine package
- JSON scam datasets
- Brand directory
- Urgency pattern classifier
- Scam / form / link labels
- Gmail email adapter
- Email link context extraction
- AI explanations
- AI tests

**Files / modules:**
```
packages/ai-engine/
packages/ai-engine/data/brand-directory.json
packages/ai-engine/data/scam-patterns.json
packages/ai-engine/src/classifier.ts
packages/ai-engine/src/signals.ts
apps/extension/src/adapters/gmail.ts
```

**Must deliver:**
```typescript
classifyActionRisk(context)
→ score
→ label
→ confidence
→ explanation[]
```

**Email demo deliverable:**
```
Open scam email
↓
ScamShield detects suspicious message
↓
User clicks link
↓
ScamShield blocks/warns before navigation
```

---

### Builder 3 — SDK + Demo App

Owns the developer product.

**Responsibilities:**
- `sdk-core` completion
- `ScamShield.init()`
- `protectForm()`
- `autoProtect()`
- `protectFetch()` if possible
- SDK integration with AI engine
- Demo app
- SDK tests

**Files / modules:**
```
packages/sdk-core/
apps/demo-app/
packages/sdk-core/src/__tests__/
```

**Must deliver:**
```
Developer adds ScamShield SDK
↓
Demo app form is protected
↓
Risky submission blocked
↓
Attack/Leak Replay shown
```

**Demo app must show:**
- Safe input → allowed
- PII-heavy form → warning / block
- Developer secrets → critical block

Also show the integration code on screen.

---

### Documentation / Delivery Lead

Owns the hackathon submission.

**Responsibilities:**
- Architecture document
- SSDLC checklist
- Vulnerability report
- Data protection policy
- Demo video script
- Screenshots
- Final slide updates
- Sonke submission

**Must deliver:**
```
ARCHITECTURE.md
README.md
SSDLC document
Vulnerabilities mitigated report
Data protection policy
Demo video link
Final pitch/demo script
```

---

## How Builders Avoid Blocking Each Other — Fixed Contracts

### Contract 1 — AI Engine Output

Everyone agrees the AI engine returns:

```typescript
type AiActionRisk = {
  score: number;
  label:
    | "safe"
    | "data_leakage"
    | "credential_theft"
    | "scam_form"
    | "suspicious_link";
  confidence: number;
  explanation: string[];
};
```

Until Builder 2 finishes, Builder 1 and Builder 3 can mock it.

### Contract 2 — Domain Intelligence Output

Builder 1 provides:

```typescript
type DomainIntel = {
  url: string;
  hostname: string;
  domainAgeDays?: number;
  isNewDomain?: boolean;
  reputation?: "clean" | "suspicious" | "malicious" | "unknown";
  typoSquatTarget?: string | null;
  brandMismatch?: string | null;
  reasons: string[];
};
```

Builder 2 can use mock domain intelligence until Builder 1 finishes.

### Contract 3 — Final Decision Output

All modules must eventually produce:

```typescript
type ScamShieldDecision = {
  finalAction: "allow" | "warn" | "block" | "redact";
  score: number;
  level: "low" | "medium" | "high" | "critical";
  aiLabel: string;
  confidence: number;
  reasons: string[];
  leakPreview: ReplayPreviewItem[];
};
```

This decision powers: extension overlay · SDK result · demo app UI · email warning · website warning.

---

## Build Timeline

### First 4 Hours

| Builder | Focus |
|---|---|
| Builder 1 | Generic form adapter + domain intelligence API skeleton |
| Builder 2 | AI engine + JSON dataset + classifier output shape |
| Builder 3 | SDK demo app showing final decision output |
| Docs lead | Architecture diagram + SSDLC/vulnerability templates |

### Hours 4–12

| Builder | Focus |
|---|---|
| Builder 1 | Connect real WHOIS/domain API · cache results · show domain reasons in overlay |
| Builder 2 | Connect AI engine into extension and Gmail/link context |
| Builder 3 | Wire SDK to AI engine and shared decision output |
| Docs lead | Capture screenshots from early working demos |

### Hours 12–24 — Integration

- Generic website demo works
- Email scam link demo works
- SDK demo works
- AI prompt DLP demo still works

### Hours 24–36 — Polish

- UI consistency
- Bug fixing
- Tests
- Screenshot evidence
- Architecture doc
- Data protection document

### Hours 36–48 — Submission

- Record demo video
- Finalize docs
- Upload to drive
- Update Sonke profile
- Prepare final pitch

---

## What To Drop From Final MVP

The following are **roadmap only** — do not build now:

- Full Outlook support
- Full inbox scanning
- Enterprise dashboard
- Mobile SDK
- Full TensorFlow.js model
- Admin portal
- Payment system
- User accounts
- Cloud analytics

---

## The Three Demo Scenes That Can Win

### Demo 1 — Generic Scam Website Protection

```
Fake banking page opens
↓
Domain intelligence shows suspicious domain
↓
Page asks for password + ID
↓
User clicks Submit
↓
ScamShield blocks
↓
Attack Replay shows what would have been stolen
```

**Proves: web scam protection.**

---

### Demo 2 — Email Scam Link Protection

```
User opens scam email
↓
Email says: SARS refund / bank verification
↓
User clicks link
↓
ScamShield checks link + context
↓
Blocks navigation
↓
Explains:
  - SARS brand mentioned
  - domain is not sars.gov.za
  - urgency/refund scam pattern detected
  - domain intelligence indicates suspicious domain
```

**Proves: email scam protection.**

---

### Demo 3 — SDK Embedded App Protection

```
Developer installs ScamShield SDK
↓
Demo app has protected form
↓
User submits API key / password / card details
↓
SDK blocks before request
↓
Leak Replay explains exposure
```

**Proves: secure-by-design integration.**

---

## Final Pitch Message

Say only this:

> ScamShield is an AI Human-Action Firewall that protects users before they click Send, Submit, or open a dangerous link.
>
> It works in two ways:
> **Guard** — a browser extension that protects users across websites and emails; and
> **SDK** — a developer toolkit that embeds the same protection inside applications.
>
> Our system combines real domain intelligence, a JSON-powered AI context classifier, sensitive-data detection, policy enforcement, and Attack Replay to stop scams before damage happens.

That is the winning story.

---

## Final Honest Recommendation

Your team is capable. Build the real thing.

But build the real thing **with discipline**.

Your strongest MVP is not 20 half-working features.

Your strongest MVP is:

1. Scam website protection with real domain intelligence
2. AI context classifier with JSON scam dataset
3. Functional SDK used in demo app
4. Email scam link protection
5. Attack / Leak Replay explaining every block

That is enough to look powerful, original, and secure-by-design.
