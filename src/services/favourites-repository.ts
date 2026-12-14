import type { DatabaseExecutor } from './database-schema';

export type FavouriteItemType = 'module' | 'category' | 'calculator' | 'formula';

export type FavouriteFilterType = 'all' | FavouriteItemType;

export interface FavouriteRecord {
  id: string;
  itemId: string;
  itemType: FavouriteItemType;
  title: string;
  subtitle: string | null;
  moduleId: string | null;
  categoryId: string | null;
  createdAt: string;
}

export interface AddFavouriteInput {
  itemId: string;
  itemType: FavouriteItemType;
  title: string;
  subtitle?: string | null;
  moduleId?: string | null;
  categoryId?: string | null;
}

interface FavouriteRow {
  id: string;
  item_id: string;
  item_type: FavouriteItemType;
  title: string;
  subtitle: string | null;
  module_id: string | null;
  category_id: string | null;
  created_at: string;
}

export function createFavouriteUniqueId(itemType: FavouriteItemType, itemId: string): string {
  return `${itemType}:${itemId}`;
}

function mapRowToRecord(row: FavouriteRow): FavouriteRecord {
  return {
    id: row.id,
    itemId: row.item_id,
    itemType: row.item_type,
    title: row.title,
    subtitle: row.subtitle,
    moduleId: row.module_id,
    categoryId: row.category_id,
    createdAt: row.created_at,
  };
}

export async function listFavouritesWithDb(db: DatabaseExecutor): Promise<FavouriteRecord[]> {
  const rows = await db.getAllAsync<FavouriteRow>(
    `SELECT id, item_id, item_type, title, subtitle, module_id, category_id, created_at
     FROM favourites
     ORDER BY created_at DESC, title ASC`
  );
  return rows.map(mapRowToRecord);
}

export async function getFavouriteByItemWithDb(
  db: DatabaseExecutor,
  itemType: FavouriteItemType,
  itemId: string
): Promise<FavouriteRecord | null> {
  const id = createFavouriteUniqueId(itemType, itemId);
  const row = await db.getFirstAsync<FavouriteRow>(
    `SELECT id, item_id, item_type, title, subtitle, module_id, category_id, created_at
     FROM favourites
     WHERE id = ? OR (item_id = ? AND item_type = ?)`,
    id,
    itemId,
    itemType
  );
  return row ? mapRowToRecord(row) : null;
}

export async function addFavouriteWithDb(
  db: DatabaseExecutor,
  input: AddFavouriteInput
): Promise<{ record: FavouriteRecord; inserted: boolean }> {
  const existing = await getFavouriteByItemWithDb(db, input.itemType, input.itemId);
  if (existing) {
    return { record: existing, inserted: false };
  }

  const id = createFavouriteUniqueId(input.itemType, input.itemId);
  const createdAt = new Date().toISOString();

  await db.runAsync(
    `INSERT OR IGNORE INTO favourites
      (id, item_id, item_type, title, subtitle, module_id, category_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    input.itemId,
    input.itemType,
    input.title,
    input.subtitle ?? null,
    input.moduleId ?? null,
    input.categoryId ?? null,
    createdAt
  );

  const saved = await getFavouriteByItemWithDb(db, input.itemType, input.itemId);
  if (!saved) {
    throw new Error(`Failed to persist favourite ${id}`);
  }

  return { record: saved, inserted: true };
}

export async function removeFavouriteWithDb(
  db: DatabaseExecutor,
  itemType: FavouriteItemType,
  itemId: string
): Promise<boolean> {
  const id = createFavouriteUniqueId(itemType, itemId);
  const result = await db.runAsync(
    'DELETE FROM favourites WHERE id = ? OR (item_id = ? AND item_type = ?)',
    id,
    itemId,
    itemType
  );
  return result.changes > 0;
}

export async function removeAllFavouritesWithDb(db: DatabaseExecutor): Promise<number> {
  const result = await db.runAsync('DELETE FROM favourites');
  return result.changes;
}

export function filterAndSearchFavourites(
  records: FavouriteRecord[],
  filter: FavouriteFilterType,
  searchQuery: string
): FavouriteRecord[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return records.filter((item) => {
    if (filter !== 'all' && item.itemType !== filter) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [item.title, item.subtitle ?? '', item.itemType, item.itemId]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export async function getPreferenceWithDb(
  db: DatabaseExecutor,
  key: string
): Promise<string | null> {
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM app_preferences WHERE key = ?',
    key
  );
  return row?.value ?? null;
}

export async function getAllPreferencesWithDb(
  db: DatabaseExecutor
): Promise<Record<string, string>> {
  const rows = await db.getAllAsync<{ key: string; value: string }>(
    'SELECT key, value FROM app_preferences'
  );
  const prefs: Record<string, string> = {};
  for (const row of rows) {
    prefs[row.key] = row.value;
  }
  return prefs;
}

export async function setPreferenceWithDb(
  db: DatabaseExecutor,
  key: string,
  value: string
): Promise<void> {
  const updatedAt = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO app_preferences (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    key,
    value,
    updatedAt
  );
}

export async function clearAllPreferencesWithDb(db: DatabaseExecutor): Promise<number> {
  const result = await db.runAsync('DELETE FROM app_preferences');
  return result.changes;
}

export async function clearAllLocalDataWithDb(db: DatabaseExecutor): Promise<void> {
  await db.execAsync('BEGIN IMMEDIATE');
  try {
    await db.runAsync('DELETE FROM favourites');
    await db.runAsync('DELETE FROM calculation_history');
    await db.runAsync('DELETE FROM app_preferences');
    await db.execAsync('COMMIT');
  } catch (error) {
    try {
      await db.execAsync('ROLLBACK');
    } catch {
      // Ignore secondary rollback error
    }
    throw error;
  }
}
