import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

import {
  DEFAULT_MISSING_DERIVATION_LABEL,
  DIPLOMA_BRANCH_SUBJECTS,
  EDUCATION_LEVEL_CATEGORIES,
  PRIMARY_FORMULA_SECTIONS,
  UNIFIED_FORMULAS,
  getFormulaDerivation,
  getFormulaSource,
  inferEducationLevelsForFormula,
  inferSectionsForFormula,
  isCalculatorImplementedForFormula,
} from '../../constants/formulas.ts';
import {
  getAvailableSubjects,
  getFormulaById,
  searchAndFilterFormulas,
} from '../../services/formula-service.ts';
import {
  ALL_SOUND_EVENTS,
  ESSENTIAL_PRELOAD_EVENTS,
  FEEDBACK_SOUND_EVENTS,
  KEYPAD_SOUND_EVENTS,
  LAUNCH_SOUND_EVENTS,
  getDefaultHapticForSound,
  getSoundCategory,
} from '../../services/sound-events.ts';

describe('Expanded Formula Reference Encyclopedia (Daily Life -> B.Tech/Professional)', () => {
  it('maintains unique formula IDs, valid cross-references, and covers all 10 primary sections & 6 educational levels', () => {
    assert.ok(
      UNIFIED_FORMULAS.length >= 170,
      `Expected >= 170 verified formulas after expansion, got ${UNIFIED_FORMULAS.length}`
    );

    const seenIds = new Set();
    for (const formula of UNIFIED_FORMULAS) {
      assert.ok(!seenIds.has(formula.id), `Duplicate formula id: ${formula.id}`);
      seenIds.add(formula.id);
      assert.ok(formula.name.length > 0);
      assert.ok(formula.expression.length > 0);
      assert.ok(formula.variables.length >= 1, `Missing variables on ${formula.id}`);
      assert.ok(formula.example.answer.length > 0, `Missing example answer on ${formula.id}`);
      for (const relId of formula.relatedFormulaIds) {
        assert.ok(getFormulaById(relId), `Dangling relatedFormulaId ${relId} in ${formula.id}`);
      }
    }

    for (const section of PRIMARY_FORMULA_SECTIONS) {
      const matches = searchAndFilterFormulas(UNIFIED_FORMULAS, { section });
      assert.ok(matches.length >= 10, `Expected >= 10 formulas in section ${section}`);
    }

    for (const level of EDUCATION_LEVEL_CATEGORIES) {
      const matches = searchAndFilterFormulas(UNIFIED_FORMULAS, { educationLevel: level });
      assert.ok(matches.length >= 30, `Expected >= 30 formulas at level ${level}`);
    }
  });

  it('includes missing Daily Life, School, Intermediate, Chemistry, Diploma, B.Tech, CS, and Statistics records with safe defaults', () => {
    const requiredIds = [
      'frm-daily-profit-loss',
      'frm-daily-discount-pct',
      'frm-daily-fuel-mileage-cost',
      'frm-daily-electricity-bill',
      'frm-school-alg-identities-sq',
      'frm-school-alg-identities-cube',
      'frm-school-cone-vol-sa',
      'frm-inter-sets-relations',
      'frm-inter-complex-numbers',
      'frm-inter-binomial-theorem',
      'frm-inter-limits-continuity',
      'frm-inter-diff-rules',
      'frm-inter-integration-ode',
      'frm-inter-vectors-3d',
      'frm-phys-accel-avg',
      'frm-phys-coulombs-law',
      'frm-phys-pressure-force',
      'frm-chem-molality-normality',
      'frm-chem-nernst-faraday',
      'frm-chem-kinetics-first',
      'frm-dip-bee-ac-power',
      'frm-dip-elec-bjt-diode',
      'frm-dip-mech-shaft-beam',
      'frm-dip-civil-beam-concrete',
      'frm-dip-ed-scale-rf',
      'frm-btech-eigenvalues',
      'frm-btech-thermo-carnot-first',
      'frm-btech-bernoulli',
      'frm-btech-ai-ml-loss',
      'frm-cs-binary-decimal-conv',
      'frm-cs-time-complexity',
      'frm-cs-shannon-entropy',
      'frm-cs-classification-metrics',
      'frm-stat-pop-vs-sample',
      'frm-stat-cov-corr-reg',
      'frm-stat-hypothesis-z-t-anova',
      'frm-hlth-bsa-hrzone',
      'frm-fin-roi',
    ];

    for (const id of requiredIds) {
      const entry = getFormulaById(id);
      assert.ok(entry, `Expected formula ${id} to exist`);
      assert.ok(inferSectionsForFormula(entry).length >= 1);
      assert.ok(inferEducationLevelsForFormula(entry).length >= 1);
      assert.ok(getFormulaSource(entry).length > 0);
    }

    // Check honest fallback when derivation is omitted & honest reference-only status
    const carnot = getFormulaById('frm-btech-thermo-carnot-first');
    assert.ok(carnot);
    assert.equal(getFormulaDerivation(carnot), DEFAULT_MISSING_DERIVATION_LABEL);
    assert.equal(isCalculatorImplementedForFormula(carnot), false);

    // Check Diploma branch subject taxonomy coverage
    assert.equal(DIPLOMA_BRANCH_SUBJECTS.length, 10);
    const subjects = getAvailableSubjects(UNIFIED_FORMULAS, 'all', 'all');
    assert.ok(subjects.length >= 20);

    // Search accuracy checks
    const iecResults = searchAndFilterFormulas(UNIFIED_FORMULAS, { query: 'KiB' });
    assert.ok(iecResults.some((f) => f.id === 'frm-unit-binary-data-iec'));
    const f1Results = searchAndFilterFormulas(UNIFIED_FORMULAS, { query: 'Recall' });
    assert.ok(f1Results.some((f) => f.id === 'frm-cs-classification-metrics'));
  });
});

describe('Electric Touch, Haptic & Offline Audio Experience', () => {
  it('bundles valid offline RIFF/WAVE audio files for every mapped SoundEventName', () => {
    const soundServiceSrc = fs.readFileSync(path.resolve('src/services/sound-service.ts'), 'utf8');
    const requireRegex = /(\w+):\s*require\('\.\.\/\.\.\/(assets\/audio\/[^']+\.wav)'\)/g;
    const mappedFiles = new Map();
    let match;
    while ((match = requireRegex.exec(soundServiceSrc)) !== null) {
      mappedFiles.set(match[1], match[2]);
    }

    for (const event of ALL_SOUND_EVENTS) {
      const relPath = mappedFiles.get(event);
      assert.ok(relPath, `Missing asset mapping for sound event "${event}"`);
      const fullPath = path.resolve(relPath);
      assert.ok(fs.existsSync(fullPath), `Missing audio asset file: ${relPath}`);
      const buf = fs.readFileSync(fullPath);
      assert.ok(buf.length > 44, `Audio asset too small / empty: ${relPath}`);
      assert.equal(buf.toString('ascii', 0, 4), 'RIFF', `Invalid RIFF header in ${relPath}`);
      assert.equal(buf.toString('ascii', 8, 12), 'WAVE', `Invalid WAVE header in ${relPath}`);

      // Verify PCM 16-bit amplitude is clearly audible (-9 dBFS or louder, without harsh hard clipping)
      let peak = 0;
      for (let offset = 44; offset + 1 < buf.length; offset += 2) {
        const sample = Math.abs(buf.readInt16LE(offset)) / 32768;
        if (sample > peak) peak = sample;
      }
      assert.ok(peak >= 0.35, `Audio asset too quiet (peak=${peak.toFixed(3)}): ${relPath}`);
      assert.ok(peak <= 0.99, `Audio asset risks hard clipping (peak=${peak.toFixed(3)}): ${relPath}`);

      assert.ok(getDefaultHapticForSound(event));
    }

    assert.ok(ESSENTIAL_PRELOAD_EVENTS.length >= 15);
    assert.equal(LAUNCH_SOUND_EVENTS.size, 3);
    assert.equal(KEYPAD_SOUND_EVENTS.size, 9);
    assert.equal(FEEDBACK_SOUND_EVENTS.size, 4);
    assert.equal(getSoundCategory('numberTap'), 'keypad');
    assert.equal(getSoundCategory('equals'), 'feedback');
    assert.equal(getSoundCategory('moduleTap'), 'navigation');
    assert.equal(getSoundCategory('appLaunch'), 'launch');
  });

  it('wires expo-audio, expo-haptics, cold launch sync, Settings controls, and keypad feedback', () => {
    const soundServiceSrc = fs.readFileSync(path.resolve('src/services/sound-service.ts'), 'utf8');
    const hapticServiceSrc = fs.readFileSync(path.resolve('src/services/haptic-service.ts'), 'utf8');
    const appContextSrc = fs.readFileSync(path.resolve('src/context/app-context.tsx'), 'utf8');
    const splashSrc = fs.readFileSync(
      path.resolve('src/components/ui/launch-splash-overlay.tsx'),
      'utf8'
    );
    const hapticsSettingsSrc = fs.readFileSync(path.resolve('src/app/settings/haptics.tsx'), 'utf8');
    const exprCalcSrc = fs.readFileSync(
      path.resolve('src/components/calculators/expression-calculator-view.tsx'),
      'utf8'
    );
    const omniIconSrc = fs.readFileSync(path.resolve('src/components/ui/omni-icon.tsx'), 'utf8');

    assert.ok(soundServiceSrc.includes('createAudioPlayer'));
    assert.ok(soundServiceSrc.includes('playsInSilentMode: false'));
    assert.ok(soundServiceSrc.includes('releaseLaunchSounds'));
    assert.ok(soundServiceSrc.includes('releaseAllSounds'));
    assert.ok(soundServiceSrc.includes('keypadSoundEnabled'));
    assert.ok(soundServiceSrc.includes('MAX_POOLED_PLAYERS'));

    assert.ok(appContextSrc.includes('soundVolume: 0.85'));
    assert.ok(appContextSrc.includes('getAllPreferences'));
    assert.ok(appContextSrc.includes('feedbackSettingsRef'));
    assert.ok(appContextSrc.includes('keypadSoundEnabled'));
    assert.ok(appContextSrc.includes('navigationSoundEnabled'));
    assert.ok(appContextSrc.includes('feedbackSoundEnabled'));

    assert.ok(hapticServiceSrc.includes('expo-haptics'));
    assert.ok(hapticServiceSrc.includes('performAndroidHapticsAsync'));

    assert.ok(splashSrc.includes('hasPlayedColdLaunchSequence'));
    assert.ok(splashSrc.includes('hasStartedRef'));
    assert.ok(splashSrc.includes('safetyTimer'));
    assert.ok(splashSrc.includes("'appLaunch'"));
    assert.ok(splashSrc.includes("'logoActivation'"));
    assert.ok(splashSrc.includes("'homeReady'"));

    assert.ok(hapticsSettingsSrc.includes('Sound Effects'));
    assert.ok(hapticsSettingsSrc.includes('Startup Launch Sound'));
    assert.ok(hapticsSettingsSrc.includes('Master Sound Volume'));
    assert.ok(hapticsSettingsSrc.includes('Calculator & Keypad Sounds'));
    assert.ok(hapticsSettingsSrc.includes('Module & Navigation Sounds'));
    assert.ok(hapticsSettingsSrc.includes('Result & Feedback Sounds'));
    assert.ok(hapticsSettingsSrc.includes('Restore Default Sound Settings'));

    assert.ok(exprCalcSrc.includes("triggerFeedback('equals', 'medium')"));
    assert.ok(exprCalcSrc.includes("triggerFeedback('warning', 'warning')"));
    assert.ok(exprCalcSrc.includes('getKeypadButtonSound'));

    assert.ok(omniIconSrc.includes('filledEllipseRingPath'));
    assert.ok(!omniIconSrc.includes('fill="none"'));
  });
});
