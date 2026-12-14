import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, describe, it } from 'node:test';

import { initializeDatabaseSchema } from '../database-schema.ts';
import {
  addFavouriteWithDb,
  filterAndSearchFavourites,
  getAllPreferencesWithDb,
  getPreferenceWithDb,
  listFavouritesWithDb,
  removeAllFavouritesWithDb,
  removeFavouriteWithDb,
  setPreferenceWithDb,
} from '../favourites-repository.ts';

function createSqliteExecutor(dbPath) {
  const nativeDb = new DatabaseSync(dbPath);

  const executor = {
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
  };

  return {
    executor,
    close() {
      nativeDb.close();
    },
  };
}

const tempFiles = [];

function makeTempDbPath() {
  const file = path.join(
    os.tmpdir(),
    `omnicalc-test-${Date.now()}-${Math.random().toString(16).slice(2)}.db`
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
        // Ignore locked temp file cleanup errors on Windows
      }
    }
  }
});

describe('OMNICALC SQLite Favourites Repository', () => {
  it('adds, lists, and removes individual favourites', async () => {
    const dbPath = makeTempDbPath();
    const { executor, close } = createSqliteExecutor(dbPath);

    try {
      await initializeDatabaseSchema(executor);

      const modRes = await addFavouriteWithDb(executor, {
        itemId: 'scientific-calculator',
        itemType: 'module',
        title: 'Scientific Calculator',
        subtitle: 'Core, Scientific & Number Systems',
        moduleId: 'scientific-calculator',
      });
      assert.equal(modRes.inserted, true);
      assert.equal(modRes.record.id, 'module:scientific-calculator');

      const catRes = await addFavouriteWithDb(executor, {
        itemId: 'cat-5-physics',
        itemType: 'category',
        title: 'Physics',
        subtitle: 'Engineering & Applied Sciences',
        moduleId: 'engineering-sciences',
        categoryId: 'cat-5-physics',
      });
      assert.equal(catRes.inserted, true);
      assert.equal(catRes.record.id, 'category:cat-5-physics');

      let all = await listFavouritesWithDb(executor);
      assert.equal(all.length, 2);

      const removed = await removeFavouriteWithDb(executor, 'module', 'scientific-calculator');
      assert.equal(removed, true);

      all = await listFavouritesWithDb(executor);
      assert.equal(all.length, 1);
      assert.equal(all[0].itemId, 'cat-5-physics');
    } finally {
      close();
    }
  });

  it('prevents duplicate favourite entries at both service and SQLite constraint levels', async () => {
    const dbPath = makeTempDbPath();
    const { executor, close } = createSqliteExecutor(dbPath);

    try {
      await initializeDatabaseSchema(executor);

      const first = await addFavouriteWithDb(executor, {
        itemId: 'cat-1-basic-calculator',
        itemType: 'category',
        title: 'Basic Calculator',
        moduleId: 'scientific-calculator',
        categoryId: 'cat-1-basic-calculator',
      });
      const second = await addFavouriteWithDb(executor, {
        itemId: 'cat-1-basic-calculator',
        itemType: 'category',
        title: 'Basic Calculator',
        moduleId: 'scientific-calculator',
        categoryId: 'cat-1-basic-calculator',
      });

      assert.equal(first.inserted, true);
      assert.equal(second.inserted, false);
      assert.equal(second.record.id, first.record.id);

      const all = await listFavouritesWithDb(executor);
      assert.equal(all.length, 1);

      // Verify UNIQUE(item_id, item_type) constraint directly in SQLite.
      await assert.rejects(
        executor.runAsync(
          `INSERT INTO favourites (id, item_id, item_type, title, created_at)
           VALUES (?, ?, ?, ?, ?)`,
          'custom-duplicate-id',
          'cat-1-basic-calculator',
          'category',
          'Basic Calculator',
          new Date().toISOString()
        )
      );
    } finally {
      close();
    }
  });

  it('supports All, Modules, Categories, Calculators, Formulas filters and search', async () => {
    const dbPath = makeTempDbPath();
    const { executor, close } = createSqliteExecutor(dbPath);

    try {
      await initializeDatabaseSchema(executor);

      await addFavouriteWithDb(executor, {
        itemId: 'engineering-sciences',
        itemType: 'module',
        title: 'Engineering & Applied Sciences',
        subtitle: 'Physics, Mechanics, Units & Chemistry',
      });
      await addFavouriteWithDb(executor, {
        itemId: 'cat-16-chemistry',
        itemType: 'category',
        title: 'Chemistry',
        subtitle: 'Engineering & Applied Sciences',
      });
      await addFavouriteWithDb(executor, {
        itemId: 'calc-ideal-gas',
        itemType: 'calculator',
        title: 'Ideal Gas Law Calculator',
        subtitle: 'Chemistry',
      });
      await addFavouriteWithDb(executor, {
        itemId: 'formula-ohms-law',
        itemType: 'formula',
        title: "Ohm's Law Formula",
        subtitle: 'V = I * R',
      });

      const all = await listFavouritesWithDb(executor);
      assert.equal(filterAndSearchFavourites(all, 'all', '').length, 4);
      assert.equal(filterAndSearchFavourites(all, 'module', '').length, 1);
      assert.equal(filterAndSearchFavourites(all, 'category', '').length, 1);
      assert.equal(filterAndSearchFavourites(all, 'calculator', '').length, 1);
      assert.equal(filterAndSearchFavourites(all, 'formula', '').length, 1);

      const searchChem = filterAndSearchFavourites(all, 'all', 'chem');
      assert.equal(searchChem.length, 3);

      const searchOhm = filterAndSearchFavourites(all, 'all', 'ohm');
      assert.equal(searchOhm.length, 1);
      assert.equal(searchOhm[0].itemId, 'formula-ohms-law');

      const searchFiltered = filterAndSearchFavourites(all, 'category', 'chem');
      assert.equal(searchFiltered.length, 1);
      assert.equal(searchFiltered[0].itemId, 'cat-16-chemistry');
    } finally {
      close();
    }
  });

  it('removes all favourites cleanly with removeAllFavouritesWithDb', async () => {
    const dbPath = makeTempDbPath();
    const { executor, close } = createSqliteExecutor(dbPath);

    try {
      await initializeDatabaseSchema(executor);

      await addFavouriteWithDb(executor, {
        itemId: 'advanced-mathematics',
        itemType: 'module',
        title: 'Advanced Mathematics',
      });
      await addFavouriteWithDb(executor, {
        itemId: 'cat-12-statistics',
        itemType: 'category',
        title: 'Statistics',
      });

      const deletedCount = await removeAllFavouritesWithDb(executor);
      assert.equal(deletedCount, 2);

      const remaining = await listFavouritesWithDb(executor);
      assert.equal(remaining.length, 0);
    } finally {
      close();
    }
  });

  it('persists favourites and theme preference across database close and reopen (app restart simulation)', async () => {
    const dbPath = makeTempDbPath();

    // First app session
    const session1 = createSqliteExecutor(dbPath);
    try {
      await initializeDatabaseSchema(session1.executor);
      await addFavouriteWithDb(session1.executor, {
        itemId: 'formula-reference',
        itemType: 'module',
        title: 'Formula Reference',
        subtitle: 'Unified Library Across All 16 Categories',
        moduleId: 'formula-reference',
      });
      await addFavouriteWithDb(session1.executor, {
        itemId: 'cat-10-unit-converter',
        itemType: 'category',
        title: 'Unit Converter',
        subtitle: 'Engineering & Applied Sciences',
        moduleId: 'engineering-sciences',
        categoryId: 'cat-10-unit-converter',
      });
      await setPreferenceWithDb(session1.executor, 'theme_preference', 'dark');
      await setPreferenceWithDb(session1.executor, 'sound_volume', '0.85');
      await setPreferenceWithDb(session1.executor, 'accent_color', 'blue');
    } finally {
      session1.close();
    }

    // Second app session (re-opening the SQLite file)
    const session2 = createSqliteExecutor(dbPath);
    try {
      await initializeDatabaseSchema(session2.executor);
      const persistedFavourites = await listFavouritesWithDb(session2.executor);
      const persistedTheme = await getPreferenceWithDb(session2.executor, 'theme_preference');
      const allPrefs = await getAllPreferencesWithDb(session2.executor);

      assert.equal(persistedFavourites.length, 2);
      assert.ok(
        persistedFavourites.some(
          (f) => f.id === 'module:formula-reference' && f.title === 'Formula Reference'
        )
      );
      assert.ok(
        persistedFavourites.some(
          (f) => f.id === 'category:cat-10-unit-converter' && f.title === 'Unit Converter'
        )
      );
      assert.equal(persistedTheme, 'dark');
      assert.equal(allPrefs.theme_preference, 'dark');
      assert.equal(allPrefs.sound_volume, '0.85');
      assert.equal(allPrefs.accent_color, 'blue');
    } finally {
      session2.close();
    }
  });
});
