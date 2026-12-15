import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { DatabaseSync } from 'node:sqlite';

import { initializeDatabaseSchema } from '../../services/database-schema.ts';
import {
  clearAllPreferencesWithDb,
  getPreferenceWithDb,
  setPreferenceWithDb,
} from '../../services/favourites-repository.ts';

function createExecutor(db) {
  return {
    async execAsync(sql) {
      db.exec(sql);
    },
    async runAsync(sql, ...params) {
      const info = db.prepare(sql).run(...params);
      return { changes: Number(info.changes ?? 0) };
    },
    async getFirstAsync(sql, ...params) {
      return db.prepare(sql).get(...params) ?? null;
    },
    async getAllAsync(sql, ...params) {
      return db.prepare(sql).all(...params);
    },
  };
}

describe('Modular Android Settings Structure & Routes', () => {
  it('organizes Settings hub into all 5 categories and maps every item to a valid route', () => {
    const hubSource = fs.readFileSync(path.resolve('src/app/(tabs)/settings.tsx'), 'utf8');
    const layoutSource = fs.readFileSync(path.resolve('src/app/_layout.tsx'), 'utf8');

    for (const label of [
      'Appearance',
      'Calculator Preferences',
      'Personalisation',
      'Help & Support',
      'About',
    ]) {
      assert.ok(hubSource.includes(label), `Missing category section ${label}`);
    }

    const expectedRoutes = [
      'settings/appearance',
      'settings/accent-color',
      'settings/animations',
      'settings/angle-mode',
      'settings/precision',
      'settings/haptics',
      'settings/history-preferences',
      'settings/storage',
      'settings/clear-history',
      'settings/privacy',
      'settings/version',
    ];

    for (const route of expectedRoutes) {
      assert.ok(
        fs.existsSync(path.resolve(`src/app/${route}.tsx`)),
        `Missing screen file src/app/${route}.tsx`
      );
      assert.ok(
        layoutSource.includes(`name="${route}"`),
        `Route ${route} not registered in _layout.tsx`
      );
      assert.ok(
        hubSource.includes(`/${route}`),
        `Route /${route} not linked from settings.tsx`
      );
    }

    // Reuses existing Help/FAQ, Formula Reference, Favourites, Feedback/Bug Report, and About pages
    assert.ok(hubSource.includes("router.push('/favourites')"));
    assert.ok(hubSource.includes("pathname: '/module/[id]', params: { id: 'formula-reference' }"));
    assert.ok(hubSource.includes("pathname: '/help', params: { tab: 'guide' }"));
    assert.ok(hubSource.includes("pathname: '/help', params: { tab: 'faq' }"));
    assert.ok(hubSource.includes("pathname: '/feedback', params: { kind: 'Feature Request' }"));
    assert.ok(hubSource.includes("pathname: '/feedback', params: { kind: 'Bug Report' }"));
    const hasExactHttpsLiteral = (source, expectedHost, expectedPath) => {
      for (const match of source.matchAll(/['"](https:\/\/[^'"]+)['"]/g)) {
        try {
          const parsed = new URL(match[1]);
          if (
            parsed.protocol === 'https:' &&
            parsed.hostname === expectedHost &&
            parsed.pathname === expectedPath
          ) {
            return true;
          }
        } catch {
          // Ignore malformed literal
        }
      }
      return false;
    };

    assert.ok(hubSource.includes("router.push('/about')"));
    assert.ok(hasExactHttpsLiteral(hubSource, 'github.com', '/khalid786-star'));
    assert.ok(
      hasExactHttpsLiteral(hubSource, 'www.linkedin.com', '/in/shaik-mohammad-khalid-43a6ab39a')
    );
  });

  it('reuses help.tsx and feedback.tsx with query-parameter preselection', () => {
    const helpSource = fs.readFileSync(path.resolve('src/app/help.tsx'), 'utf8');
    const feedbackSource = fs.readFileSync(path.resolve('src/app/feedback.tsx'), 'utf8');
    assert.ok(helpSource.includes('useLocalSearchParams'));
    assert.ok(helpSource.includes("params.tab === 'guide'"));
    assert.ok(feedbackSource.includes('useLocalSearchParams'));
    assert.ok(feedbackSource.includes('params.kind'));
  });

  it('persists auto_save_history and all preferences safely in SQLite', async () => {
    const dbSync = new DatabaseSync(':memory:');
    const db = createExecutor(dbSync);
    await initializeDatabaseSchema(db);

    await setPreferenceWithDb(db, 'auto_save_history', 'false');
    await setPreferenceWithDb(db, 'haptic_feedback', 'false');
    await setPreferenceWithDb(db, 'angle_mode', 'RAD');
    assert.equal(await getPreferenceWithDb(db, 'auto_save_history'), 'false');
    assert.equal(await getPreferenceWithDb(db, 'haptic_feedback'), 'false');
    assert.equal(await getPreferenceWithDb(db, 'angle_mode'), 'RAD');

    await clearAllPreferencesWithDb(db);
    assert.equal(await getPreferenceWithDb(db, 'auto_save_history'), null);
    dbSync.close();
  });
});
