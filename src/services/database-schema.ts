export const DATABASE_NAME = 'omnicalc.db';
export const DATABASE_VERSION = 2;

export type SqlBindValue = string | number | null | boolean | Uint8Array;

export interface DatabaseExecutor {
  execAsync(source: string): Promise<void>;
  runAsync(source: string, ...params: SqlBindValue[]): Promise<{ changes: number }>;
  getFirstAsync<T>(source: string, ...params: SqlBindValue[]): Promise<T | null>;
  getAllAsync<T>(source: string, ...params: SqlBindValue[]): Promise<T[]>;
}

export const DATABASE_SCHEMA_V1_SQL = `
  CREATE TABLE IF NOT EXISTS favourites (
    id TEXT PRIMARY KEY NOT NULL,
    item_id TEXT NOT NULL,
    item_type TEXT NOT NULL CHECK (item_type IN ('module', 'category', 'calculator', 'formula')),
    title TEXT NOT NULL,
    subtitle TEXT,
    module_id TEXT,
    category_id TEXT,
    created_at TEXT NOT NULL,
    UNIQUE(item_id, item_type)
  );

  CREATE INDEX IF NOT EXISTS idx_favourites_type_created
    ON favourites (item_type, created_at DESC);

  CREATE TABLE IF NOT EXISTS app_preferences (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`;

export const DATABASE_SCHEMA_V2_SQL = `
  CREATE TABLE IF NOT EXISTS calculation_history (
    id TEXT PRIMARY KEY NOT NULL,
    expression TEXT NOT NULL,
    result TEXT NOT NULL,
    category_id TEXT NOT NULL,
    category_name TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_history_created
    ON calculation_history (created_at DESC);
`;

export async function initializeDatabaseSchema(db: DatabaseExecutor): Promise<void> {
  // Enable WAL before opening a transaction because PRAGMA journal_mode cannot change inside a txn
  await db.execAsync('PRAGMA journal_mode = WAL;');

  const versionRow = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = versionRow?.user_version ?? 0;
  if (currentVersion >= DATABASE_VERSION) {
    return;
  }

  await db.execAsync('BEGIN IMMEDIATE');
  try {
    if (currentVersion < 1) {
      await db.execAsync(DATABASE_SCHEMA_V1_SQL);
    }

    if (currentVersion < 2) {
      await db.execAsync(DATABASE_SCHEMA_V2_SQL);
    }

    await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION};`);
    await db.execAsync('COMMIT');
  } catch (error) {
    try {
      await db.execAsync('ROLLBACK');
    } catch {
      // Ignore secondary rollback error if transaction already closed
    }
    throw error;
  }
}
