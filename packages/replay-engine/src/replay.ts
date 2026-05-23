import type { ReplayRecord } from "@scamshield/shared-types";

const MAX_RECORDS = 50;

let records: ReplayRecord[] = [];

// ── Persistence adapter ───────────────────────────────────────────────────────

/**
 * Storage adapter interface so the replay engine is portable across the
 * browser extension (chrome.storage.local), SDK (localStorage / IndexedDB),
 * and demo-app (in-memory).
 */
export interface ReplayPersistenceAdapter {
  save(records: ReplayRecord[]): Promise<void>;
  load(): Promise<ReplayRecord[]>;
}

let persistenceAdapter: ReplayPersistenceAdapter | null = null;

export function configureReplayPersistence(adapter: ReplayPersistenceAdapter): void {
  persistenceAdapter = adapter;
}

// ── Lifecycle ─────────────────────────────────────────────────────────────────

/**
 * Load existing replay records from the configured persistence adapter.
 * Call once on startup before using addReplayRecord / getReplayRecords.
 */
export async function initReplay(): Promise<void> {
  if (persistenceAdapter) {
    records = await persistenceAdapter.load();
  }
}

// ── Write ─────────────────────────────────────────────────────────────────────

/**
 * Prepend a new replay record and trim the log to MAX_RECORDS.
 */
export async function addReplayRecord(record: ReplayRecord): Promise<void> {
  records = [record, ...records].slice(0, MAX_RECORDS);
  if (persistenceAdapter) {
    await persistenceAdapter.save(records);
  }
}

/**
 * Factory: generates a replay record from the engines' outputs.
 * Sensitive text is intentionally NOT stored — only category metadata,
 * risk scores, and action taken.
 */
export function createReplayRecord(
  params: Omit<ReplayRecord, "id" | "timestamp">,
): ReplayRecord {
  return {
    ...params,
    id: `replay-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
  };
}

// ── Read ──────────────────────────────────────────────────────────────────────

export function getReplayRecords(): ReplayRecord[] {
  return [...records];
}

// ── Clear ─────────────────────────────────────────────────────────────────────

export async function clearReplayHistory(): Promise<void> {
  records = [];
  if (persistenceAdapter) {
    await persistenceAdapter.save([]);
  }
}
