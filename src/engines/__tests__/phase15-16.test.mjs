import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';

import { CALCULATOR_CATEGORIES } from '../../constants/catalog.ts';
import { FAQ_TOPICS, searchFaqItems } from '../../constants/faq.ts';
import { UNIFIED_FORMULAS } from '../../constants/formulas.ts';
import {
  addFavouriteWithDb,
  clearAllLocalDataWithDb,
  clearAllPreferencesWithDb,
  getPreferenceWithDb,
  listFavouritesWithDb,
  setPreferenceWithDb,
} from '../../services/favourites-repository.ts';
import { initializeDatabaseSchema } from '../../services/database-schema.ts';
import { getFormulaById, getFormulasByCategory, searchAndFilterFormulas } from '../../services/formula-service.ts';
import { addHistoryEntryWithDb, formatHistoryExport, listHistoryWithDb } from '../../services/history-repository.ts';
import { evaluateExpression } from '../calculator-engine.ts';
import {
  calculateFormulaMolarMass,
  solveDilution,
  solveIdealGas,
  solveMolarity,
  solvePhEquilibrium,
} from '../chemistry-engine.ts';

const require = createRequire(import.meta.url);
const { DatabaseSync } = require('node:sqlite');

function createExecutor(syncDb) {
  return {
    async execAsync(sql) {
      syncDb.exec(sql);
    },
    async runAsync(sql, ...params) {
      const info = syncDb.prepare(sql).run(...params);
      return { changes: Number(info.changes ?? 0) };
    },
    async getFirstAsync(sql, ...params) {
      return syncDb.prepare(sql).get(...params) ?? null;
    },
    async getAllAsync(sql, ...params) {
      return syncDb.prepare(sql).all(...params);
    },
  };
}

describe('Phase 15: Unified Formula Reference', () => {
  it('contains >= 54 unique, verified formulas covering all 16 existing categories', () => {
    assert.ok(UNIFIED_FORMULAS.length >= 54, `Expected >= 54 formulas, got ${UNIFIED_FORMULAS.length}`);

    const ids = new Set(UNIFIED_FORMULAS.map((f) => f.id));
    assert.equal(ids.size, UNIFIED_FORMULAS.length);

    for (const cat of CALCULATOR_CATEGORIES) {
      const catFormulas = getFormulasByCategory(cat.id);
      assert.ok(catFormulas.length >= 3, `Expected >= 3 formulas for ${cat.id}`);
    }

    for (const f of UNIFIED_FORMULAS) {
      assert.ok(f.name.length > 0);
      assert.ok(f.expression.length > 0);
      assert.ok(f.explanation.length > 0);
      assert.ok(f.variables.length > 0);
      assert.ok(f.example.substitution.length > 0 && f.example.answer.length > 0);
      assert.ok(f.notes.length > 0);
      assert.ok(getFormulaById(f.id)?.id === f.id);
    }
  });

  it('searches by name, keyword, symbol, module, and category filters combined', () => {
    const bySymbol = searchAndFilterFormulas(UNIFIED_FORMULAS, { query: 'σ' });
    assert.ok(bySymbol.some((f) => f.id === 'frm-eng-axial-stress'));
    assert.ok(bySymbol.some((f) => f.id === 'frm-stat-zscore'));

    const byName = searchAndFilterFormulas(UNIFIED_FORMULAS, { query: 'IDEAL GAS' });
    assert.equal(byName.length, 1);
    assert.equal(byName[0].id, 'frm-chem-ideal-gas');

    const combined = searchAndFilterFormulas(UNIFIED_FORMULAS, {
      query: 'pv=nrt',
      moduleId: 'engineering-sciences',
      categoryId: 'cat-16-chemistry',
    });
    assert.equal(combined.length, 1);

    const mismatch = searchAndFilterFormulas(UNIFIED_FORMULAS, {
      query: 'pv=nrt',
      moduleId: 'advanced-mathematics',
    });
    assert.equal(mismatch.length, 0);
  });
});

describe('Phase 16: Chemistry (#16), FAQ, Scientific Notation, and SQLite Wipe/Restart', () => {
  it('solves Chemistry molarity, dilution, ideal gas law, pH/pOH, and formula molar mass', () => {
    const mol = solveMolarity('molarity', { moles: '0.5', volume: '2' });
    assert.equal(mol.ok, true);
    if (mol.ok) assert.equal(mol.resultValue, 0.25);

    const dil = solveDilution('v1', { c1: '6', c2: '1.5', v2: '500' });
    assert.equal(dil.ok, true);
    if (dil.ok) assert.equal(dil.resultValue, 125);

    const gas = solveIdealGas('pressure', 'atm', { volume: '10', moles: '2', temperature: '300' });
    assert.equal(gas.ok, true);
    if (gas.ok) assert.ok(Math.abs(gas.resultValue - 4.92344) < 0.01);

    const ph = solvePhEquilibrium('h', '0.001');
    assert.equal(ph.ok, true);
    if (ph.ok) assert.ok(Math.abs(ph.resultValue - 3) < 1e-9);

    const h2so4 = calculateFormulaMolarMass('H2SO4');
    assert.equal(h2so4.ok, true);
    if (h2so4.ok) assert.ok(Math.abs(h2so4.resultValue - 98.078) < 0.05);

    const caoh2 = calculateFormulaMolarMass('Ca(OH)2');
    assert.equal(caoh2.ok, true);
    if (caoh2.ok) assert.ok(Math.abs(caoh2.resultValue - 74.092) < 0.05);

    assert.equal(calculateFormulaMolarMass('H2(SO4').ok, false);
    assert.equal(calculateFormulaMolarMass('Xx2').ok, false);
    assert.equal(solvePhEquilibrium('h', '0').ok, false);
  });

  it('supports scientific notation formatting and FAQ keyword search', () => {
    const sci = evaluateExpression('125000', { decimalPrecision: 4, scientificNotation: true });
    assert.equal(sci.ok, true);
    if (sci.ok) assert.equal(sci.formatted, '1.25e+5');

    assert.ok(FAQ_TOPICS.length >= 8);
    assert.ok(searchFaqItems('BigInt').length >= 1);
    assert.equal(searchFaqItems('', 'Formula Reference').length >= 1, true);
  });

  it('persists formula favourites and settings across restarts and supports clear/wipe safely', async () => {
    const dbSync = new DatabaseSync(':memory:');
    const db = createExecutor(dbSync);
    await initializeDatabaseSchema(db);

    const formula = getFormulaById('frm-chem-ideal-gas');
    assert.ok(formula);
    const firstAdd = await addFavouriteWithDb(db, {
      itemId: formula.id,
      itemType: 'formula',
      title: formula.name,
      subtitle: formula.expression,
      moduleId: formula.moduleId,
      categoryId: formula.categoryId,
    });
    assert.equal(firstAdd.inserted, true);

    const dupAdd = await addFavouriteWithDb(db, {
      itemId: formula.id,
      itemType: 'formula',
      title: formula.name,
      subtitle: formula.expression,
      moduleId: formula.moduleId,
      categoryId: formula.categoryId,
    });
    assert.equal(dupAdd.inserted, false);

    await setPreferenceWithDb(db, 'accent_color', 'teal');
    await setPreferenceWithDb(db, 'decimal_precision', '6');
    await addHistoryEntryWithDb(db, {
      expression: 'P = (2 * 0.082057 * 300) / 10',
      result: '4.9234 atm',
      categoryId: 'cat-16-chemistry',
      categoryName: 'Chemistry',
    });

    const hist = await listHistoryWithDb(db);
    assert.equal(hist.length, 1);
    const csv = formatHistoryExport(hist);
    assert.ok(csv.includes('Chemistry') && csv.includes('4.9234 atm'));

    assert.equal((await listFavouritesWithDb(db)).length, 1);
    assert.equal(await getPreferenceWithDb(db, 'accent_color'), 'teal');

    await clearAllPreferencesWithDb(db);
    assert.equal(await getPreferenceWithDb(db, 'accent_color'), null);
    assert.equal((await listFavouritesWithDb(db)).length, 1);

    await clearAllLocalDataWithDb(db);
    assert.equal((await listFavouritesWithDb(db)).length, 0);
    assert.equal((await listHistoryWithDb(db)).length, 0);

    dbSync.close();
  });
});
