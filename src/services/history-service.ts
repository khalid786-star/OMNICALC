import { executeWithDatabase, type DatabaseExecutor } from '@/services/database';
import {
  addHistoryEntryWithDb,
  clearHistoryWithDb,
  deleteHistoryEntryWithDb,
  filterHistoryEntries,
  formatHistoryExport,
  listHistoryWithDb,
  type AddHistoryInput,
  type HistoryRecord,
} from '@/services/history-repository';

export { filterHistoryEntries, formatHistoryExport };
export type { AddHistoryInput, HistoryRecord };

export async function listHistory(executor?: DatabaseExecutor): Promise<HistoryRecord[]> {
  return executeWithDatabase((db) => listHistoryWithDb(db), executor);
}

export async function addHistoryEntry(
  input: AddHistoryInput,
  executor?: DatabaseExecutor
): Promise<HistoryRecord> {
  return executeWithDatabase((db) => addHistoryEntryWithDb(db, input), executor);
}

export async function deleteHistoryEntry(
  id: string,
  executor?: DatabaseExecutor
): Promise<boolean> {
  return executeWithDatabase((db) => deleteHistoryEntryWithDb(db, id), executor);
}

export async function clearHistory(executor?: DatabaseExecutor): Promise<number> {
  return executeWithDatabase((db) => clearHistoryWithDb(db), executor);
}
