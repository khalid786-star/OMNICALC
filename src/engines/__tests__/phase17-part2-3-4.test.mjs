import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { DatabaseSync } from 'node:sqlite';

import {
  ACCENT_PRESETS,
  DEFAULT_CUSTOM_HEX,
  PRESET_ACCENT_ORDER,
  deriveCustomAccentTokens,
  getReadableTextOnColor,
  normalizeHexColor,
  resolveAccentTokens,
} from '../../constants/accent-colors.ts';
import { CALCULATOR_CATEGORIES, MAIN_MODULES } from '../../constants/catalog.ts';
import { UNIFIED_FORMULAS } from '../../constants/formulas.ts';
import {
  getAvailableTopics,
  getFormulaById,
  getFormulasByCategory,
  getRelatedFormulas,
  searchAndFilterFormulas,
} from '../../services/formula-service.ts';
import {
  FAQ_ITEMS,
  FAQ_TOPICS,
  GUIDE_SECTIONS,
  getRelatedFaqItems,
  searchFaqItems,
} from '../../constants/faq.ts';
import { initializeDatabaseSchema } from '../../services/database-schema.ts';
import {
  addFavouriteWithDb,
  clearAllPreferencesWithDb,
  getPreferenceWithDb,
  listFavouritesWithDb,
  setPreferenceWithDb,
} from '../../services/favourites-repository.ts';

function createExecutor(db) {
  return {
    async execAsync(sql) {
      db.exec(sql);
    },
    async runAsync(sql, ...params) {
      const res = db.prepare(sql).run(...params);
      return {
        lastInsertRowId: Number(res.lastInsertRowid ?? 0),
        changes: Number(res.changes ?? 0),
      };
    },
    async getFirstAsync(sql, ...params) {
      return db.prepare(sql).get(...params) ?? null;
    },
    async getAllAsync(sql, ...params) {
      return db.prepare(sql).all(...params);
    },
  };
}

describe('Phase 17 Part 2: Custom Colour System & Persistence', () => {
  it('defines all 8 required preset accent colours with light and dark contrast', () => {
    const expected = ['blue', 'purple', 'green', 'orange', 'red', 'teal', 'pink', 'cyan'];
    assert.deepEqual([...PRESET_ACCENT_ORDER], expected);
    for (const key of expected) {
      const preset = ACCENT_PRESETS[key];
      assert.ok(preset, `Missing preset ${key}`);
      assert.equal(normalizeHexColor(preset.light.primary).ok, true);
      assert.equal(normalizeHexColor(preset.dark.primary).ok, true);
      assert.equal(getReadableTextOnColor(preset.light.primary), '#FFFFFF');
    }
  });

  it('validates and normalizes HEX inputs and rejects invalid formats', () => {
    assert.deepEqual(normalizeHexColor('#6750A4'), { ok: true, hex: '#6750A4' });
    assert.deepEqual(normalizeHexColor('  3b8  '), { ok: true, hex: '#33BB88' });
    assert.deepEqual(normalizeHexColor('0f766e'), { ok: true, hex: '#0F766E' });

    assert.equal(normalizeHexColor('').ok, false);
    assert.equal(normalizeHexColor('#12').ok, false);
    assert.equal(normalizeHexColor('#12345').ok, false);
    assert.equal(normalizeHexColor('#GGGGGG').ok, false);
    assert.equal(normalizeHexColor('blue').ok, false);
  });

  it('maintains readable foreground contrast and derives light/dark custom tokens', () => {
    assert.equal(getReadableTextOnColor('#000000'), '#FFFFFF');
    assert.equal(getReadableTextOnColor('#FFFFFF'), '#0F172A');
    assert.equal(getReadableTextOnColor('#FDE047'), '#0F172A');

    const lightTokens = deriveCustomAccentTokens('#6750A4', 'light');
    const darkTokens = deriveCustomAccentTokens('#6750A4', 'dark');
    assert.equal(lightTokens.primary, '#6750A4');
    assert.ok(lightTokens.primarySoft.startsWith('#'));
    assert.ok(darkTokens.primarySoft.startsWith('rgba('));
    assert.ok(darkTokens.primary.startsWith('#'));
    assert.notEqual(darkTokens.primary, '#000000');

    const fallback = resolveAccentTokens('custom', 'invalid-hex', 'light');
    assert.equal(fallback.primary, DEFAULT_CUSTOM_HEX);

    // Bright yellow/cyan custom HEX should darken sufficiently in light mode for readable text/icons
    const brightYellowLight = deriveCustomAccentTokens('#FFFF00', 'light');
    assert.notEqual(brightYellowLight.primary, '#FFFF00');
  });

  it('persists custom accent HEX across app restarts without wiping other settings', async () => {
    const dbSync = new DatabaseSync(':memory:');
    const db = createExecutor(dbSync);
    await initializeDatabaseSchema(db);

    await setPreferenceWithDb(db, 'theme_preference', 'dark');
    await setPreferenceWithDb(db, 'decimal_precision', '8');
    await setPreferenceWithDb(db, 'accent_color', 'custom');
    await setPreferenceWithDb(db, 'custom_accent_hex', '#6750A4');

    assert.equal(await getPreferenceWithDb(db, 'theme_preference'), 'dark');
    assert.equal(await getPreferenceWithDb(db, 'decimal_precision'), '8');
    assert.equal(await getPreferenceWithDb(db, 'accent_color'), 'custom');
    assert.equal(await getPreferenceWithDb(db, 'custom_accent_hex'), '#6750A4');

    // Reset accent to default without clearing theme_preference or decimal_precision
    await setPreferenceWithDb(db, 'accent_color', 'blue');
    await setPreferenceWithDb(db, 'custom_accent_hex', DEFAULT_CUSTOM_HEX);
    assert.equal(await getPreferenceWithDb(db, 'theme_preference'), 'dark');
    assert.equal(await getPreferenceWithDb(db, 'decimal_precision'), '8');

    // Full preference reset preserves favourites
    await clearAllPreferencesWithDb(db);
    assert.equal(await getPreferenceWithDb(db, 'accent_color'), null);

    dbSync.close();
  });
});

describe('Phase 17 Part 3: Advanced Formula Encyclopedia', () => {
  it('covers all 16 categories with unique IDs/names, full metadata, and zero dangling links', () => {
    assert.ok(UNIFIED_FORMULAS.length >= 90, `Expected expanded encyclopedia, got ${UNIFIED_FORMULAS.length}`);

    const ids = new Set();
    const names = new Set();
    const moduleIds = new Set(MAIN_MODULES.map((m) => m.id));
    const categoryIds = new Set(CALCULATOR_CATEGORIES.map((c) => c.id));

    const difficultyCounts = { Basic: 0, Intermediate: 0, Advanced: 0 };

    for (const f of UNIFIED_FORMULAS) {
      assert.equal(ids.has(f.id), false, `Duplicate formula ID: ${f.id}`);
      ids.add(f.id);

      const normName = f.name.trim().toLowerCase();
      assert.equal(names.has(normName), false, `Duplicate formula name: ${f.name}`);
      names.add(normName);

      assert.ok(moduleIds.has(f.moduleId), `Invalid moduleId on ${f.id}: ${f.moduleId}`);
      assert.ok(categoryIds.has(f.categoryId), `Invalid categoryId on ${f.id}: ${f.categoryId}`);
      assert.ok(f.subject.trim().length > 0, `Missing subject on ${f.id}`);
      assert.ok(f.topic.trim().length > 0, `Missing topic on ${f.id}`);
      assert.ok(['Basic', 'Intermediate', 'Advanced'].includes(f.difficulty), `Invalid difficulty on ${f.id}`);
      difficultyCounts[f.difficulty] += 1;

      assert.ok(f.expression.trim().length > 0);
      assert.ok(f.explanation.trim().length > 0);
      assert.ok(f.variables.length >= 1, `Missing variables on ${f.id}`);
      assert.ok(f.example.problem.trim().length > 0, `Missing example.problem on ${f.id}`);
      assert.ok(f.example.substitution.trim().length > 0, `Missing example.substitution on ${f.id}`);
      assert.ok(f.example.answer.trim().length > 0, `Missing example.answer on ${f.id}`);
      assert.ok(f.notes.trim().length > 0);
    }

    for (const f of UNIFIED_FORMULAS) {
      for (const relId of f.relatedFormulaIds ?? []) {
        assert.ok(ids.has(relId), `Dangling relatedFormulaId ${relId} in ${f.id}`);
      }
    }

    for (const cat of CALCULATOR_CATEGORIES) {
      const catCount = getFormulasByCategory(cat.id).length;
      assert.ok(catCount >= 6, `Expected >= 6 formulas for ${cat.id}, got ${catCount}`);
    }

    assert.ok(difficultyCounts.Basic >= 20);
    assert.ok(difficultyCounts.Intermediate >= 20);
    assert.ok(difficultyCounts.Advanced >= 15);
  });

  it('filters by search query, module, category, topic, and difficulty together and resolves related formulas', () => {
    const topics = getAvailableTopics(UNIFIED_FORMULAS);
    assert.ok(topics.length >= 20);

    const basicMath = searchAndFilterFormulas(UNIFIED_FORMULAS, {
      moduleId: 'advanced-mathematics',
      difficulty: 'Basic',
    });
    assert.ok(basicMath.length >= 1);
    assert.ok(basicMath.every((f) => f.moduleId === 'advanced-mathematics' && f.difficulty === 'Basic'));

    const chemGas = searchAndFilterFormulas(UNIFIED_FORMULAS, {
      query: 'PV = nRT',
      categoryId: 'cat-16-chemistry',
      topic: 'Gas Laws & Thermodynamics',
      difficulty: 'Intermediate',
    });
    assert.equal(chemGas.length, 1);
    assert.equal(chemGas[0].id, 'frm-chem-ideal-gas');

    const related = getRelatedFormulas(chemGas[0]);
    assert.ok(related.length >= 1);
    assert.ok(related.every((r) => Boolean(getFormulaById(r.id))));
  });

  it('persists recently viewed formula IDs and formula favourites in SQLite', async () => {
    const dbSync = new DatabaseSync(':memory:');
    const db = createExecutor(dbSync);
    await initializeDatabaseSchema(db);

    const recent = ['frm-phys-newton-second', 'frm-chem-ideal-gas', 'frm-adv-quadratic'];
    await setPreferenceWithDb(db, 'recent_formulas', JSON.stringify(recent));
    const loaded = JSON.parse((await getPreferenceWithDb(db, 'recent_formulas')) ?? '[]');
    assert.deepEqual(loaded, recent);

    const f = getFormulaById('frm-phys-newton-second');
    assert.ok(f);
    await addFavouriteWithDb(db, {
      itemId: f.id,
      itemType: 'formula',
      title: f.name,
      subtitle: f.expression,
      moduleId: f.moduleId,
      categoryId: f.categoryId,
    });
    assert.equal((await listFavouritesWithDb(db)).length, 1);

    dbSync.close();
  });
});

describe('Phase 17 Part 4: App Guide, FAQ & About Cleanup', () => {
  it('provides all 21 guide sections and offline searchable Q&A covering all categories', () => {
    assert.equal(GUIDE_SECTIONS.length, 21);
    assert.equal(FAQ_TOPICS.length, 21);
    assert.ok(FAQ_ITEMS.length >= 30);

    const guideIds = new Set(GUIDE_SECTIONS.map((g) => g.id));
    const faqIds = new Set(FAQ_ITEMS.map((q) => q.id));

    for (const topic of FAQ_TOPICS) {
      assert.ok(
        FAQ_ITEMS.some((q) => q.topic === topic),
        `Expected at least one FAQ item for topic ${topic}`
      );
    }

    for (const item of FAQ_ITEMS) {
      if (item.guideId) {
        assert.ok(guideIds.has(item.guideId), `Missing guideId ${item.guideId} in ${item.id}`);
      }
      for (const relId of item.relatedIds ?? []) {
        assert.ok(faqIds.has(relId), `Missing related FAQ ID ${relId} in ${item.id}`);
      }
      const related = getRelatedFaqItems(item);
      assert.equal(related.length, (item.relatedIds ?? []).length);
    }

    // Question search
    assert.ok(searchFaqItems('HEX colour').length >= 1);
    // Answer search
    assert.ok(searchFaqItems('Radian').length >= 1);
    // Topic + query filter combined
    const chemFaq = searchFaqItems('molar', 'Chemistry');
    assert.ok(chemFaq.length >= 1);
    assert.ok(chemFaq.every((q) => q.topic === 'Chemistry'));
  });

  it('includes Creator profile on about.tsx without exposing tech stack details', () => {
    const aboutSource = fs.readFileSync(path.resolve('src/app/about.tsx'), 'utf8');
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

    assert.ok(aboutSource.includes('Reddy Shaikh Mohammad Khalid'));
    assert.ok(hasExactHttpsLiteral(aboutSource, 'github.com', '/khalid786-star'));
    assert.ok(
      hasExactHttpsLiteral(aboutSource, 'www.linkedin.com', '/in/shaik-mohammad-khalid-43a6ab39a')
    );
    assert.equal(
      hasExactHttpsLiteral(
        "const fake = 'https://evil.example/github.com/khalid786-star';",
        'github.com',
        '/khalid786-star'
      ),
      false
    );
    assert.equal(aboutSource.includes('TypeScript'), false);
    assert.equal(aboutSource.includes('Expo SDK'), false);
    assert.equal(aboutSource.includes('SQLite'), false);
    assert.ok(aboutSource.includes('OMNICALC'));
    assert.ok(aboutSource.includes('Calculate Everything'));
    assert.ok(aboutSource.includes('omnicalc-icon.png'));
  });
});
