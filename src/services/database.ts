import type { SQLiteDatabase } from 'expo-sqlite';

import {
  DATABASE_NAME,
  initializeDatabaseSchema,
  type DatabaseExecutor,
} from './database-schema';

export type { DatabaseExecutor };
export {
  DATABASE_NAME,
  DATABASE_SCHEMA_V1_SQL,
  DATABASE_SCHEMA_V2_SQL,
  DATABASE_VERSION,
  initializeDatabaseSchema,
} from './database-schema';

export interface DatabaseStatus {
  ready: boolean;
  error: string | null;
}

let dbPromise: Promise<SQLiteDatabase> | null = null;
let activeDb: SQLiteDatabase | null = null;
let lastDatabaseError: string | null = null;

export function isClosedContextError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error ?? '');
  return /expocontext.*closed|sqlitemodule.*closed|native database.*closed|shared object.*released/i.test(
    msg
  );
}

export function formatSqliteInitializationError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error ?? '');
  if (/defaultDatabaseDirectory/i.test(raw) || /NativeModule/i.test(raw)) {
    return 'ExpoSQLite native module could not initialize in this runtime. Update Expo Go to a matching SDK 58 client or run a custom Android development/APK build.';
  }
  if (isClosedContextError(error)) {
    return 'Android ExpoContext for SQLiteModule was closed during reload. Tap Retry Database to reconnect.';
  }
  return raw || 'Local SQLite storage is unavailable in this runtime.';
}

export function isDatabaseReady(): boolean {
  return activeDb !== null && lastDatabaseError === null;
}

export function getDatabaseStatus(): DatabaseStatus {
  return {
    ready: activeDb !== null && lastDatabaseError === null,
    error: lastDatabaseError,
  };
}

export async function resetDatabaseConnection(): Promise<void> {
  const existing = activeDb;
  activeDb = null;
  dbPromise = null;
  if (existing && typeof existing.closeAsync === 'function') {
    try {
      await existing.closeAsync();
    } catch {
      // Ignore close errors when native ExpoContext has already closed
    }
  }
}

export async function getDatabase(): Promise<SQLiteDatabase> {
  if (activeDb) {
    return activeDb;
  }

  if (!dbPromise) {
    dbPromise = (async () => {
      let openedDb: SQLiteDatabase | null = null;
      try {
        // Lazy dynamic import prevents ExpoSQLite.defaultDatabaseDirectory from executing at module evaluation time
        const SQLite = await import('expo-sqlite');
        if (typeof SQLite?.openDatabaseAsync !== 'function') {
          throw new Error(
            'Local SQLite native module is unavailable in this runtime. Use a matching Expo Go SDK 58 client or standalone Android build.'
          );
        }
        openedDb = await SQLite.openDatabaseAsync(DATABASE_NAME);
        await openedDb.execAsync('PRAGMA busy_timeout = 3000;');
        await initializeDatabaseSchema(openedDb);
        activeDb = openedDb;
        lastDatabaseError = null;
        return openedDb;
      } catch (error) {
        const formatted = formatSqliteInitializationError(error);
        lastDatabaseError = formatted;
        activeDb = null;
        dbPromise = null;
        if (openedDb && typeof openedDb.closeAsync === 'function') {
          try {
            await openedDb.closeAsync();
          } catch {
            // Ignore close failure on broken handle
          }
        }
        throw new Error(formatted);
      }
    })();
  }

  return dbPromise;
}

/**
 * Executes a database operation using the shared connection, transparently resetting
 * and retrying once if Android Fast Refresh / Expo Go closed the underlying ExpoContext.
 */
export async function executeWithDatabase<T>(
  operation: (db: DatabaseExecutor) => Promise<T>,
  executorOverride?: DatabaseExecutor
): Promise<T> {
  if (executorOverride) {
    return operation(executorOverride);
  }
  const db = await getDatabase();
  try {
    return await operation(db);
  } catch (error) {
    if (isClosedContextError(error)) {
      await resetDatabaseConnection();
      const freshDb = await getDatabase();
      return await operation(freshDb);
    }
    throw error;
  }
}
