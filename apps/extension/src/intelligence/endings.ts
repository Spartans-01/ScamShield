import { KNOWN_BRANDS } from "@scamshield/ai-engine";

/** Domain endings that phishing uses far more often than honest senders do. */
const RISKY_ENDINGS = new Set([
  "xyz", "top", "click", "loan", "work", "date", "bid",
  "win", "download", "stream", "gq", "cf", "ml", "ga", "tk",
  "buzz", "icu", "vip", "cyou", "bar", "monster",
]);

export function hasRiskyEnding(hostname: string): boolean {
  return RISKY_ENDINGS.has(hostname.split(".").pop() ?? "");
}

/** True for paypa1.com or g00gle.com: a known name appears once the swapped characters are put back. */
export function swapsLetters(hostname: string): boolean {
  const back = (one: string): string =>
    hostname
      .replace(/0/g, "o")
      .replace(/1/g, one)
      .replace(/3/g, "e")
      .replace(/5/g, "s")
      .replace(/rn/g, "m")
      .replace(/vv/g, "w");
  return [back("l"), back("i")].some((name) =>
    KNOWN_BRANDS.some(
      (brand) =>
        brand.length > 3 && name.includes(brand) && !hostname.includes(brand),
    ),
  );
}
