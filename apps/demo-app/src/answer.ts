/** Writes the answer of a check the way a developer sees it. */
import type { ScanResult } from "@scamshield/sdk-core";
import { paint } from "./ui";

export function answerOf(result: ScanResult): string {
  const list = (items: string[]) =>
    `[${items.map((item) => `"${item}"`).join(", ")}]`;
  const previews = result.leakPreview.map(
    (item) => `{ maskedValue: "${item.maskedValue}" }`,
  );
  return paint(
    [
      "{",
      `  shouldBlock: ${result.shouldBlock},`,
      `  isSafe: ${result.isSafe},`,
      `  risk: { score: ${result.risk.score}, level: "${result.risk.level}" },`,
      `  detection: { categories: ${list(result.detection.categories)} },`,
      `  aiRisk: { label: "${result.aiRisk.label}" },`,
      ...(previews.length > 1
        ? [
            "  leakPreview: [",
            ...previews.map((item) => `    ${item},`),
            "  ],",
          ]
        : [`  leakPreview: [${previews.join("")}],`]),
      "}",
    ].join("\n"),
  );
}
