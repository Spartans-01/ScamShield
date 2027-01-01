/** What the extension knows about each kind of private detail: its icon, weight and wording. */
import { t } from "../i18n";
import type { IconName } from "./icons";

const KINDS: Record<string, { icon: IconName; high?: boolean }> = {
  secret: { icon: "key", high: true },
  credit_card: { icon: "card", high: true },
  iban: { icon: "bank", high: true },
  swift_bic: { icon: "bank", high: true },
  hr_data: { icon: "people", high: true },
  custom_keyword: { icon: "flag" },
  address: { icon: "pin" },
  email: { icon: "mail" },
  phone: { icon: "phone" },
  employee_id: { icon: "badge" },
  customer_id: { icon: "tag" },
};

/** Most serious first. */
export const KIND_ORDER = Object.keys(KINDS);

export function kindIcon(category: string): IconName {
  return KINDS[category]?.icon ?? "alert";
}

/** Drives the colour: "high" is red, "mid" is amber. */
export function kindLevel(category: string): "high" | "mid" {
  return KINDS[category]?.high ? "high" : "mid";
}

export function kindName(category: string): string {
  return t(`category_${KINDS[category] ? category : "unknown"}`);
}

export function kindText(category: string, part: "risk" | "action"): string {
  return t(`category_${KINDS[category] ? category : "unknown"}_${part}`);
}

/** Labels written into the cleaned text, in the language of the browser. */
export function cleanLabels(): Record<string, string> {
  return Object.fromEntries(
    KIND_ORDER.map((kind) => [kind, t(`clean_${kind}`)]),
  );
}

const TOOL_NAMES: Record<string, string> = {
  chatgpt: "ChatGPT",
  claude: "Claude",
  gemini: "Gemini",
  perplexity: "Perplexity",
  gmail: "Gmail",
  outlook: "Outlook",
};

export function toolName(toolId: string): string {
  return TOOL_NAMES[toolId] ?? toolId;
}

export function riskName(level: string | undefined): string {
  return t(`risk_${level ?? "high"}`);
}
