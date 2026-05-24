/**
 * page-context.ts
 * Runs in the content script context.
 * Collects everything ScamShield needs to classify a page.
 */

export interface PageContext {
  url: string;
  hostname: string;
  title: string;
  textSnippet: string;       // First ~1500 chars of visible text
  formLabels: string[];
  inputTypes: string[];
  buttonTexts: string[];
  linkHrefs: string[];
  detectedBrands: string[];
  urgencyPhrases: string[];
  hasSensitiveInputs: boolean;
  hasPasswordField: boolean;
  hasLoginForm: boolean;
  hasPaymentForm: boolean;
  metaDescription: string;
  collectedAt: number;
}

// Well-known brand names to detect impersonation
const KNOWN_BRANDS = [
  "paypal", "amazon", "google", "microsoft", "apple", "facebook",
  "instagram", "twitter", "netflix", "bank of america", "wells fargo",
  "chase", "citibank", "absa", "fnb", "nedbank", "standard bank",
  "capitec", "discovery", "sanlam", "old mutual", "sars", "home affairs",
  "dhl", "fedex", "ups", "usps", "post office",
];

// Urgency phrases common in scam pages
const URGENCY_PATTERNS = [
  /your account (has been|will be) (suspended|locked|closed|terminated)/i,
  /verify (your|account|identity|details) (immediately|now|urgently)/i,
  /unusual (activity|sign-?in|access) detected/i,
  /action required/i,
  /limited time/i,
  /expires? (in|within) \d+ (hours?|minutes?|days?)/i,
  /confirm (your|account|identity|details)/i,
  /security (alert|warning|notice)/i,
  /unauthori[sz]ed (access|activity|login)/i,
  /your (account|card|payment) (has been|was) (flagged|suspended|blocked)/i,
  /click here (immediately|now|urgently)/i,
  /update (your|billing|payment|account) (information|details)/i,
  /congratulations? you (have|'ve) (won|been selected)/i,
];

function getVisibleText(maxLength = 1500): string {
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        const el = node.parentElement;
        if (!el) return NodeFilter.FILTER_REJECT;
        const style = getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden") {
          return NodeFilter.FILTER_REJECT;
        }
        if (["SCRIPT", "STYLE", "NOSCRIPT"].includes(el.tagName)) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    }
  );

  const parts: string[] = [];
  let total = 0;
  let node: Node | null;

  while ((node = walker.nextNode()) && total < maxLength) {
    const text = node.textContent?.trim();
    if (text && text.length > 2) {
      parts.push(text);
      total += text.length;
    }
  }

  return parts.join(" ").slice(0, maxLength);
}

function getFormLabels(): string[] {
  const labels = new Set<string>();

  // <label> elements
  document.querySelectorAll("label").forEach((el) => {
    const text = el.textContent?.trim();
    if (text) labels.add(text.toLowerCase());
  });

  // placeholder attributes
  document.querySelectorAll<HTMLInputElement>("input[placeholder]").forEach((el) => {
    const ph = el.placeholder?.trim();
    if (ph) labels.add(ph.toLowerCase());
  });

  // aria-labels
  document.querySelectorAll("[aria-label]").forEach((el) => {
    const al = el.getAttribute("aria-label")?.trim();
    if (al) labels.add(al.toLowerCase());
  });

  return Array.from(labels);
}

function getInputTypes(): string[] {
  return Array.from(
    new Set(
      Array.from(document.querySelectorAll<HTMLInputElement>("input")).map(
        (el) => el.type || "text"
      )
    )
  );
}

function getButtonTexts(): string[] {
  const texts: string[] = [];
  document.querySelectorAll("button, input[type='submit'], a[role='button']").forEach((el) => {
    const text = el.textContent?.trim() || (el as HTMLInputElement).value?.trim();
    if (text && text.length < 80) texts.push(text);
  });
  return texts.slice(0, 20);
}

function getLinkHrefs(): string[] {
  return Array.from(document.querySelectorAll<HTMLAnchorElement>("a[href]"))
    .map((a) => a.href)
    .filter((href) => href.startsWith("http"))
    .slice(0, 50);
}

function detectBrands(text: string): string[] {
  const lower = text.toLowerCase();
  return KNOWN_BRANDS.filter((brand) => lower.includes(brand));
}

function detectUrgencyPhrases(text: string): string[] {
  return URGENCY_PATTERNS
    .filter((pattern) => pattern.test(text))
    .map((p) => p.source);
}

function hasSensitiveFields(): boolean {
  const sensitiveTypes = ["password", "tel", "email"];
  const sensitiveNames = /ssn|social.?security|passport|id.?number|tax|cvv|credit|debit|card.?number|account.?number/i;

  for (const input of document.querySelectorAll<HTMLInputElement>("input")) {
    if (sensitiveTypes.includes(input.type)) return true;
    if (sensitiveNames.test(input.name + " " + input.id + " " + input.placeholder)) {
      return true;
    }
  }
  return false;
}

function hasLoginForm(): boolean {
  const forms = document.querySelectorAll("form");
  for (const form of forms) {
    const hasPassword = form.querySelector("input[type='password']");
    const hasText = form.querySelector("input[type='text'], input[type='email']");
    if (hasPassword && hasText) return true;
  }
  return false;
}

function hasPaymentForm(): boolean {
  const paymentPatterns = /credit.?card|debit.?card|card.?number|cvv|cvc|expiry|billing/i;
  const formText = document.querySelector("form")?.textContent || "";
  return paymentPatterns.test(formText);
}

export function collectPageContext(): PageContext {
  const text = getVisibleText();
  const url = window.location.href;
  const hostname = window.location.hostname;

  return {
    url,
    hostname,
    title: document.title,
    textSnippet: text,
    formLabels: getFormLabels(),
    inputTypes: getInputTypes(),
    buttonTexts: getButtonTexts(),
    linkHrefs: getLinkHrefs(),
    detectedBrands: detectBrands(text + " " + document.title),
    urgencyPhrases: detectUrgencyPhrases(text),
    hasSensitiveInputs: hasSensitiveFields(),
    hasPasswordField: !!document.querySelector("input[type='password']"),
    hasLoginForm: hasLoginForm(),
    hasPaymentForm: hasPaymentForm(),
    metaDescription:
      document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content || "",
    collectedAt: Date.now(),
  };
}
