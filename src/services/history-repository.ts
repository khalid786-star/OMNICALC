import type { DatabaseExecutor } from './database-schema';

export interface HistoryRecord {
  id: string;
  expression: string;
  result: string;
  categoryId: string;
  categoryName: string;
  createdAt: string;
}

export interface AddHistoryInput {
  expression: string;
  result: string;
  categoryId: string;
  categoryName: string;
}

interface HistoryRow {
  id: string;
  expression: string;
  result: string;
  category_id: string;
  category_name: string;
  created_at: string;
}

function createHistoryId(): string {
  return `hist_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function mapRowToHistoryRecord(row: HistoryRow): HistoryRecord {
  return {
    id: row.id,
    expression: row.expression,
    result: row.result,
    categoryId: row.category_id,
    categoryName: row.category_name,
    createdAt: row.created_at,
  };
}

export async function listHistoryWithDb(db: DatabaseExecutor): Promise<HistoryRecord[]> {
  const rows = await db.getAllAsync<HistoryRow>(
    `SELECT id, expression, result, category_id, category_name, created_at
     FROM calculation_history
     ORDER BY created_at DESC`
  );
  return rows.map(mapRowToHistoryRecord);
}

export async function addHistoryEntryWithDb(
  db: DatabaseExecutor,
  input: AddHistoryInput
): Promise<HistoryRecord> {
  const id = createHistoryId();
  const createdAt = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO calculation_history (id, expression, result, category_id, category_name, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    id,
    input.expression,
    input.result,
    input.categoryId,
    input.categoryName,
    createdAt
  );

  return {
    id,
    expression: input.expression,
    result: input.result,
    categoryId: input.categoryId,
    categoryName: input.categoryName,
    createdAt,
  };
}

export async function deleteHistoryEntryWithDb(
  db: DatabaseExecutor,
  id: string
): Promise<boolean> {
  const result = await db.runAsync('DELETE FROM calculation_history WHERE id = ?', id);
  return result.changes > 0;
}

export async function clearHistoryWithDb(db: DatabaseExecutor): Promise<number> {
  const result = await db.runAsync('DELETE FROM calculation_history');
  return result.changes;
}

export function filterHistoryEntries(
  entries: HistoryRecord[],
  searchQuery: string
): HistoryRecord[] {
  const normalized = searchQuery.trim().toLowerCase();
  if (!normalized) {
    return entries;
  }

  return entries.filter((entry) => {
    const haystack = [entry.expression, entry.result, entry.categoryName]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

export function formatHistoryExport(records: HistoryRecord[]): string {
  if (records.length === 0) {
    return 'OMNICALC Calculation History (empty)';
  }
  const lines = [
    'OMNICALC Calculation History Export',
    `Entries: ${records.length}`,
    '',
    'timestamp,category,expression,result',
  ];
  const esc = (val: string) => `"${val.replaceAll('"', '""')}"`;
  for (const r of records) {
    lines.push([esc(r.createdAt), esc(r.categoryName), esc(r.expression), esc(r.result)].join(','));
  }
  return lines.join('\n');
}
