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
export declare function createHttpReplayAdapter(baseUrl: string, apiKey?: string): ReplayPersistenceAdapter;
//# sourceMappingURL=http-adapter.d.ts.map