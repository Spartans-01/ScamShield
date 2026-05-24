import type { ReplayRecord } from "@scamshield/shared-types";
import type { ReplayPersistenceAdapter } from "./replay";

/**
 * Creates a `ReplayPersistenceAdapter` that persists incident records to a
 * remote HTTP backend.
 *
 * - `save()` PATCHes the full record list to `<baseUrl>/incidents`
 * - `load()` GETs the record list from `<baseUrl>/incidents`
 *
 * Raw sensitive text is never stored — only the sanitised `ReplayRecord`
 * metadata (categories, risk scores, timestamps) is transmitted.
 *
 * Usage:
 * ```ts
 * import { configureReplayPersistence } from "@scamshield/replay-engine";
 * import { createHttpReplayAdapter } from "@scamshield/replay-engine";
 *
 * configureReplayPersistence(
 *   createHttpReplayAdapter("https://api.example.com", "my-api-key"),
 * );
 * ```
 */
export function createHttpReplayAdapter(
  baseUrl: string,
  apiKey?: string,
): ReplayPersistenceAdapter {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
  };

  return {
    async save(records: ReplayRecord[]): Promise<void> {
      await fetch(`${baseUrl}/incidents`, {
        method: "PUT",
        headers,
        body: JSON.stringify(records),
      });
    },

    async load(): Promise<ReplayRecord[]> {
      const response = await fetch(`${baseUrl}/incidents`, { headers });
      if (!response.ok) return [];
      return (response.json() as Promise<ReplayRecord[]>).catch(() => []);
    },
  };
}
