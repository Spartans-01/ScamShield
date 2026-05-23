import type { ReplayRecord } from "@scamshield/shared-types";
/**
 * Storage adapter interface so the replay engine is portable across the
 * browser extension (chrome.storage.local), SDK (localStorage / IndexedDB),
 * and demo-app (in-memory).
 */
export interface ReplayPersistenceAdapter {
    save(records: ReplayRecord[]): Promise<void>;
    load(): Promise<ReplayRecord[]>;
}
export declare function configureReplayPersistence(adapter: ReplayPersistenceAdapter): void;
/**
 * Load existing replay records from the configured persistence adapter.
 * Call once on startup before using addReplayRecord / getReplayRecords.
 */
export declare function initReplay(): Promise<void>;
/**
 * Prepend a new replay record and trim the log to MAX_RECORDS.
 */
export declare function addReplayRecord(record: ReplayRecord): Promise<void>;
/**
 * Factory: generates a replay record from the engines' outputs.
 * Sensitive text is intentionally NOT stored — only category metadata,
 * risk scores, and action taken.
 */
export declare function createReplayRecord(params: Omit<ReplayRecord, "id" | "timestamp">): ReplayRecord;
export declare function getReplayRecords(): ReplayRecord[];
export declare function clearReplayHistory(): Promise<void>;
//# sourceMappingURL=replay.d.ts.map