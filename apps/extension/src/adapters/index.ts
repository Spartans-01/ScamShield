import type { SiteAdapter } from "@scamshield/shared-types";
import { ChatGPTAdapter } from "./chatgpt";
import { ClaudeAdapter } from "./claude";
import { GeminiAdapter } from "./gemini";
import { PerplexityAdapter } from "./perplexity";
import { GmailAdapter } from "./gmail";
import { OutlookAdapter } from "./outlook";

const adapters: SiteAdapter[] = [
  new ChatGPTAdapter(),
  new ClaudeAdapter(),
  new GeminiAdapter(),
  new PerplexityAdapter(),
  new GmailAdapter(),
  new OutlookAdapter(),
];

export function getAdapterForUrl(url: string): SiteAdapter | null {
  return adapters.find((a) => a.matches(url)) ?? null;
}

export function getToolIdForUrl(url: string): string | null {
  const adapter = getAdapterForUrl(url);
  return adapter?.id ?? null;
}
