import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { describe, it } from 'node:test';

import {
  formatSqliteInitializationError,
  isClosedContextError,
} from '../database.ts';
import { DATABASE_VERSION, initializeDatabaseSchema } from '../database-schema.ts';
import {
  addFavouriteWithDb,
  clearAllLocalDataWithDb,
  listFavouritesWithDb,
  setPreferenceWithDb,
} from '../favourites-repository.ts';
import { addHistoryEntryWithDb, listHistoryWithDb } from '../history-repository.ts';
import { resolveRouteParam } from '../../utils/route-params.ts';

function createInMemoryExecutor() {
  const nativeDb = new DatabaseSync(':memory:');
  return {
    nativeDb,
    executor: {
      async execAsync(source) {
        nativeDb.exec(source);
      },
      async runAsync(source, ...params) {
        const result = nativeDb.prepare(source).run(...params);
        return { changes: Number(result.changes ?? 0) };
      },
      async getFirstAsync(source, ...params) {
        return nativeDb.prepare(source).get(...params) ?? null;
      },
      async getAllAsync(source, ...params) {
        return nativeDb.prepare(source).all(...params);
      },
    },
  };
}

describe('OMNICALC Stability & SQLite Transaction Regressions', () => {
  it('normalizes string, array, and undefined Expo Router params safely', () => {
    assert.equal(resolveRouteParam('cat-5-physics'), 'cat-5-physics');
    assert.equal(resolveRouteParam(['cat-5-physics', 'extra']), 'cat-5-physics');
    assert.equal(resolveRouteParam([]), '');
    assert.equal(resolveRouteParam(undefined), '');
  });

  it('rolls back failed schema migration without bumping user_version', async () => {
    const { nativeDb, executor } = createInMemoryExecutor();
    let failOnV2 = true;
    const flakyExecutor = {
      ...executor,
      async execAsync(source) {
        if (failOnV2 && source.includes('calculation_history')) {
          throw new Error('Simulated DDL failure');
        }
        return executor.execAsync(source);
      },
    };

    await assert.rejects(() => initializeDatabaseSchema(flakyExecutor), /Simulated DDL failure/);
    const versionAfterFail = nativeDb.prepare('PRAGMA user_version').get();
    assert.equal(versionAfterFail.user_version, 0);

    // Retry cleanly succeeds to DATABASE_VERSION
    failOnV2 = false;
    await initializeDatabaseSchema(flakyExecutor);
    const versionAfterSuccess = nativeDb.prepare('PRAGMA user_version').get();
    assert.equal(versionAfterSuccess.user_version, DATABASE_VERSION);
    nativeDb.close();
  });

  it('keeps clearAllLocalDataWithDb atomic under transaction rollback', async () => {
    const { nativeDb, executor } = createInMemoryExecutor();
    await initializeDatabaseSchema(executor);

    await addFavouriteWithDb(executor, {
      itemId: 'cat-5-physics',
      itemType: 'category',
      title: 'Physics',
      categoryId: 'cat-5-physics',
    });
    await addHistoryEntryWithDb(executor, {
      expression: '2+2',
      result: '4',
      categoryId: 'cat-1-basic-calculator',
      categoryName: 'Basic Calculator',
    });
    await setPreferenceWithDb(executor, 'theme_preference', 'dark');

    const flakyExecutor = {
      ...executor,
      async runAsync(source, ...params) {
        if (source.includes('DELETE FROM app_preferences')) {
          throw new Error('Simulated delete failure');
        }
        return executor.runAsync(source, ...params);
      },
    };

    await assert.rejects(() => clearAllLocalDataWithDb(flakyExecutor), /Simulated delete failure/);

    // Verify favourites & history were rolled back cleanly
    assert.equal((await listFavouritesWithDb(executor)).length, 1);
    assert.equal((await listHistoryWithDb(executor)).length, 1);

    await clearAllLocalDataWithDb(executor);
    assert.equal((await listFavouritesWithDb(executor)).length, 0);
    assert.equal((await listHistoryWithDb(executor)).length, 0);
    nativeDb.close();
  });

  it('guards SQLite lock timeout, AppContext unmount timers, and UI-thread ApkShare dispatch', () => {
    const dbSrc = fs.readFileSync(path.resolve('src/services/database.ts'), 'utf8');
    const ctxSrc = fs.readFileSync(path.resolve('src/context/app-context.tsx'), 'utf8');
    const apkKtSrc = fs.readFileSync(
      path.resolve('android/app/src/main/java/com/omnicalc/app/ApkShareModule.kt'),
      'utf8'
    );

    assert.ok(dbSrc.includes('PRAGMA busy_timeout = 3000;'));
    assert.ok(ctxSrc.includes('pendingTimersRef'));
    assert.ok(ctxSrc.includes('getFavouriteByItem(input.itemType, input.itemId)'));
    assert.ok(ctxSrc.includes('if (mountedRef.current)'));
    assert.ok(apkKtSrc.includes('UiThreadUtil.runOnUiThread'));
    assert.ok(apkKtSrc.includes('override fun invalidate()'));
    assert.ok(apkKtSrc.includes('ioExecutor.shutdown()'));

    // Verify expo-sqlite is NEVER imported statically at top-level (prevents ExpoSQLite.defaultDatabaseDirectory crash at module evaluation)
    assert.equal(/^import\s+\*\s+as\s+SQLite/m.test(dbSrc), false);
    assert.ok(dbSrc.includes("import('expo-sqlite')"));
    assert.ok(dbSrc.includes('executeWithDatabase'));

    const motionSrc = fs.readFileSync(path.resolve('src/constants/motion.ts'), 'utf8');
    assert.ok(motionSrc.includes('useOptionalAppContext'));

    assert.equal(
      isClosedContextError(
        new Error('The ExpoContext of expo.modules.sqlite.SQLiteModule is closed')
      ),
      true
    );
    assert.equal(isClosedContextError(new Error('SQLITE_CONSTRAINT_UNIQUE')), false);
    assert.match(
      formatSqliteInitializationError(new Error("Cannot read property 'defaultDatabaseDirectory'")),
      /Expo Go.*SDK 58|development\/APK build/i
    );
  });
});
