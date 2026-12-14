import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, describe, it } from 'node:test';

import {
  DATABASE_SCHEMA_V1_SQL,
  initializeDatabaseSchema,
} from '../database-schema.ts';
import { addFavouriteWithDb, listFavouritesWithDb } from '../favourites-repository.ts';
import {
  addHistoryEntryWithDb,
  clearHistoryWithDb,
  deleteHistoryEntryWithDb,
  filterHistoryEntries,
  listHistoryWithDb,
} from '../history-repository.ts';

function createSqliteExecutor(dbPath) {
  const nativeDb = new DatabaseSync(dbPath);
  return {
    executor: {
      async execAsync(source) {
        nativeDb.exec(source);
      },
      async runAsync(source, ...params) {
        const stmt = nativeDb.prepare(source);
        const result = stmt.run(...params);
        return { changes: Number(result.changes ?? 0) };
      },
      async getFirstAsync(source, ...params) {
        const stmt = nativeDb.prepare(source);
        const row = stmt.get(...params);
        return row ?? null;
      },
      async getAllAsync(source, ...params) {
        const stmt = nativeDb.prepare(source);
        return stmt.all(...params);
      },
    },
    close() {
      nativeDb.close();
    },
  };
}

const tempFiles = [];
function makeTempDbPath() {
  const file = path.join(
    os.tmpdir(),
    `omnicalc-hist-${Date.now()}-${Math.random().toString(16).slice(2)}.db`
  );
  tempFiles.push(file, `${file}-wal`, `${file}-shm`);
  return file;
}

afterEach(() => {
  while (tempFiles.length > 0) {
    const file = tempFiles.pop();
    if (file && fs.existsSync(file)) {
      try {
        fs.unlinkSync(file);
      } catch {
        // Ignore locked temp file cleanup errors
      }
    }
  }
});

describe('OMNICALC SQLite History & v2 Migration', () => {
  it('migrates an existing v1 database to v2 without losing favourites', async () => {
    const dbPath = makeTempDbPath();
    const first = createSqliteExecutor(dbPath);
    try {
      await first.executor.execAsync(DATABASE_SCHEMA_V1_SQL);
      await first.executor.execAsync('PRAGMA user_version = 1;');
      await addFavouriteWithDb(first.executor, {
        itemId: 'cat-1-basic-calculator',
        itemType: 'category',
        title: 'Basic Calculator',
      });
    } finally {
      first.close();
    }

    const second = createSqliteExecutor(dbPath);
    try {
      await initializeDatabaseSchema(second.executor);
      const favs = await listFavouritesWithDb(second.executor);
      assert.equal(favs.length, 1);
      assert.equal(favs[0].itemId, 'cat-1-basic-calculator');
    } finally {
      second.close();
    }
  });

  it('saves, filters, deletes, clears, and persists calculation history across restarts', async () => {
    const dbPath = makeTempDbPath();

    const s1 = createSqliteExecutor(dbPath);
    let firstId = '';
    try {
      await initializeDatabaseSchema(s1.executor);
      const e1 = await addHistoryEntryWithDb(s1.executor, {
        expression: '2 + 3 × 4',
        result: '14',
        categoryId: 'cat-1-basic-calculator',
        categoryName: 'Basic Calculator',
      });
      firstId = e1.id;

      await addHistoryEntryWithDb(s1.executor, {
        expression: 'sin(30)',
        result: '0.5',
        categoryId: 'cat-2-scientific-calculator',
        categoryName: 'Scientific Calculator',
      });
    } finally {
      s1.close();
    }

    const s2 = createSqliteExecutor(dbPath);
    try {
      await initializeDatabaseSchema(s2.executor);
      const loaded = await listHistoryWithDb(s2.executor);
      assert.equal(loaded.length, 2);

      const filtered = filterHistoryEntries(loaded, 'scientific');
      assert.equal(filtered.length, 1);
      assert.equal(filtered[0].result, '0.5');

      const deleted = await deleteHistoryEntryWithDb(s2.executor, firstId);
      assert.equal(deleted, true);

      const afterDelete = await listHistoryWithDb(s2.executor);
      assert.equal(afterDelete.length, 1);

      const clearedCount = await clearHistoryWithDb(s2.executor);
      assert.equal(clearedCount, 1);
      assert.equal((await listHistoryWithDb(s2.executor)).length, 0);
    } finally {
      s2.close();
    }
  });
});
