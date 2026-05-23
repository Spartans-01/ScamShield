const MAX_RECORDS = 50;
let records = [];
let persistenceAdapter = null;
export function configureReplayPersistence(adapter) {
    persistenceAdapter = adapter;
}
// ── Lifecycle ─────────────────────────────────────────────────────────────────
/**
 * Load existing replay records from the configured persistence adapter.
 * Call once on startup before using addReplayRecord / getReplayRecords.
 */
export async function initReplay() {
    if (persistenceAdapter) {
        records = await persistenceAdapter.load();
    }
}
// ── Write ─────────────────────────────────────────────────────────────────────
/**
 * Prepend a new replay record and trim the log to MAX_RECORDS.
 */
export async function addReplayRecord(record) {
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
export function createReplayRecord(params) {
    return {
        ...params,
        id: `replay-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        timestamp: new Date().toISOString(),
    };
}
// ── Read ──────────────────────────────────────────────────────────────────────
export function getReplayRecords() {
    return [...records];
}
// ── Clear ─────────────────────────────────────────────────────────────────────
export async function clearReplayHistory() {
    records = [];
    if (persistenceAdapter) {
        await persistenceAdapter.save([]);
    }
}
//# sourceMappingURL=replay.js.map