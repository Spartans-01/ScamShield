/**
 * Checks shared by the mail adapters: is this email, or this link in it, a scam?
 *
 * The local check always runs. The background adds the phishing model, the age of
 * the domain and its reputation when those services can be reached.
 */
import {
  classifyActionRisk,
  detectUrgencySignals,
  detectBrandImpersonation,
  analyzeDomain,
  queryMLService,
  mergeWithMLResult,
} from "@scamshield/ai-engine";
import type { MLServiceResponse } from "@scamshield/ai-engine";
import type { AiActionRisk } from "@scamshield/shared-types";
import { t } from "../i18n";
import { showToast } from "../ui/shell";
import {
  showEmailWarning,
  showLinkWarning,
  type Signal,
} from "../overlay/warnings";

const LINK_CHECK_TIMEOUT_MS = 3000;

export interface MailContent {
  subject: string;
  body: string;
  links: string[];
  /** Domain of the sender, when the page shows it. */
  senderDomain?: string;
}

/** The domain in "Name <someone@example.com>", or undefined. */
export function domainOf(
  address: string | null | undefined,
): string | undefined {
  return address?.match(/@([a-z0-9.-]+\.[a-z]{2,})/i)?.[1].toLowerCase();
}

interface LinkAnalysis {
  url: string;
  isSuspicious: boolean;
  overallScore: number;
  mlRiskLevel: string;
  reasons: string[];
}

/** Model calls go through the background: a secure page cannot call http://localhost itself. */
async function mlTransport(url: string): Promise<MLServiceResponse | null> {
  try {
    const res = await chrome.runtime.sendMessage({ type: "ML_PREDICT", url });
    return (res?.result as MLServiceResponse) ?? null;
  } catch {
    return null;
  }
}

async function analyzeLinks(urls: string[]): Promise<LinkAnalysis[]> {
  const res = await chrome.runtime.sendMessage({
    type: "EMAIL_SCAN_LINKS",
    urls,
  });
  return (res?.results ?? []) as LinkAnalysis[];
}

function classify(
  destinationUrl: string,
  title: string,
  text: string,
): AiActionRisk {
  return classifyActionRisk({
    destinationUrl,
    pageTitle: title,
    pageTextSnippet: text,
    formLabels: [],
    detectedCategories: [],
    matchCount: 0,
    userAction: "link_click",
    behaviorSignals: {},
  });
}

function mergeAnalysis(
  risk: AiActionRisk,
  analysis: LinkAnalysis,
): AiActionRisk {
  return mergeWithMLResult(risk, {
    score: analysis.overallScore,
    label:
      analysis.mlRiskLevel === "dangerous"
        ? "credential_theft"
        : "suspicious_link",
    confidence: analysis.overallScore / 100,
    explanation: analysis.reasons,
  });
}

/** What is wrong with an address, in the order a reader should see it. */
function linkSignals(url: string): Signal[] {
  let domain: ReturnType<typeof analyzeDomain>;
  try {
    domain = analyzeDomain(url);
  } catch {
    return [];
  }
  const signals: Signal[] = [];
  if (domain.typoSquatTarget !== null && domain.typoSquatDistance <= 2) {
    signals.push({
      icon: "mask",
      title: t("sig_lookalike", [brandName(domain.typoSquatTarget)]),
    });
  }
  if (domain.hasSubdomainOfBrand)
    signals.push({ icon: "mask", title: t("sig_borrowed") });
  if (domain.isIPAddress) signals.push({ icon: "pin", title: t("sig_ip") });
  if (domain.hasAtSymbol)
    signals.push({ icon: "link", title: t("sig_hidden") });
  if (domain.isHttpOnly) signals.push({ icon: "unlock", title: t("sig_http") });
  return signals;
}

/** Short names are initials: "fnb" is written FNB, "paypal" is written Paypal. */
export function brandName(brand: string): string {
  return brand.length <= 4
    ? brand.toUpperCase()
    : brand[0].toUpperCase() + brand.slice(1);
}

/** Warns when an opened email shows signs of a scam. */
export async function checkEmail(mail: MailContent): Promise<void> {
  const { subject, body, links, senderDomain } = mail;
  const hostname = window.location.hostname;
  const [phrase] = detectUrgencySignals(subject, body);
  // A brand may write about itself: only a sender from elsewhere is suspicious.
  const brand = detectBrandImpersonation(
    body,
    subject,
    senderDomain ?? hostname,
  );
  const unsafeLinks = links
    .slice(0, 20)
    .filter((link) => linkSignals(link).length > 0);

  const signals: Signal[] = [];
  if (brand) {
    signals.push({
      icon: "mask",
      title: t("sig_brand", [brandName(brand)]),
      detail: senderDomain
        ? t("sig_brand_sender", [senderDomain])
        : t("sig_brand_detail"),
    });
  }
  if (phrase)
    signals.push({
      icon: "clock",
      title: t("sig_pressure"),
      detail: `“${phrase}”`,
    });
  if (unsafeLinks.length > 0) {
    signals.push({
      icon: "link",
      title:
        unsafeLinks.length === 1
          ? t("sig_link_one")
          : t("sig_link_many", [String(unsafeLinks.length)]),
      detail: linkSignals(unsafeLinks[0])[0]?.title,
    });
  }
  if (signals.length === 0) return;

  let risk = classify(
    unsafeLinks[0] ?? `https://${hostname}`,
    subject,
    body.slice(0, 500),
  );

  if (links.length > 0) {
    try {
      const analyses = await analyzeLinks(links.slice(0, 10));
      for (const a of analyses.filter((x) => x.isSuspicious)) {
        for (const reason of a.reasons.slice(0, 2)) {
          if (!signals.some((s) => s.title === reason)) {
            signals.push({ icon: "alert", title: reason });
          }
        }
        if (!unsafeLinks.includes(a.url)) unsafeLinks.push(a.url);
      }
      const worst = analyses.reduce<LinkAnalysis | null>(
        (best, a) => (!best || a.overallScore > best.overallScore ? a : best),
        null,
      );
      if (worst && worst.overallScore > risk.score)
        risk = mergeAnalysis(risk, worst);
    } catch {
      // The background cannot be reached: ask the model directly for the first links.
      const results = await Promise.all(
        links.slice(0, 5).map((url) => queryMLService(url, mlTransport)),
      );
      const worst = results.reduce((best, r) =>
        r && (!best || r.score > best.score) ? r : best,
      );
      if (worst) risk = mergeWithMLResult(risk, worst);
    }
  }

  if (risk.score <= 30 && signals.length < 2) return;

  await showEmailWarning({
    subject,
    score: risk.score,
    signals,
    link: unsafeLinks[0],
  });
}

/** True for a link that needs a check before it opens. Runs without the network. */
export function needsLinkCheck(url: string): boolean {
  return linkSignals(url).length > 0 || hasSignInPath(url);
}

function hasSignInPath(url: string): boolean {
  try {
    return analyzeDomain(url).hasSuspiciousPath;
  } catch {
    return false;
  }
}

/** Shows what is wrong with a link and opens it only when the person says so. */
export async function openCheckedLink(url: string): Promise<void> {
  let risk = classify(url, document.title, "");
  const signals = linkSignals(url);
  if (hasSignInPath(url))
    signals.push({ icon: "key", title: t("sig_sign_in") });

  const checked = showToast(t("checking_link"), true);
  try {
    const analyses = await Promise.race([
      analyzeLinks([url]),
      new Promise<LinkAnalysis[]>((resolve) =>
        setTimeout(() => resolve([]), LINK_CHECK_TIMEOUT_MS),
      ),
    ]);
    const [analysis] = analyses;
    if (analysis && analysis.overallScore > 0) {
      risk = mergeAnalysis(risk, analysis);
      for (const reason of analysis.reasons.slice(0, 2)) {
        signals.push({ icon: "alert", title: reason });
      }
    }
  } catch {
    const result = await queryMLService(url, mlTransport);
    if (result) risk = mergeWithMLResult(risk, result);
  } finally {
    checked();
  }

  if (await showLinkWarning({ url, score: risk.score, signals })) {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}
