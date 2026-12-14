import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  calculateAttendance,
  calculateDiplomaMarks,
  calculateInternalExternalMarks,
  calculateStudyPerformance,
  calculateWeightedGpa,
  convertCgpaToPercentage,
} from '../diploma-engine.ts';
import {
  calculateBmi,
  calculateBmr,
  calculateBodyFatNavy,
  calculateDailyCalories,
  calculateIdealWeight,
  calculatePace,
  calculateWaistToHeightRatio,
  calculateWaterIntake,
} from '../health-engine.ts';

describe('Phase 8: Diploma Calculator Engine', () => {
  it('calculates subject marks, totals, percentages, and blocks impossible marks', () => {
    const res = calculateDiplomaMarks([
      { name: 'Math', obtained: '85', maximum: '100' },
      { name: 'Physics', obtained: '35', maximum: '50' },
    ]);
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.totalObtained, 120);
      assert.equal(res.totalMaximum, 150);
      assert.equal(res.formattedOverall, '80%');
      assert.equal(res.subjects[1].percentage, 70);
    }

    assert.equal(
      calculateDiplomaMarks([{ name: 'Math', obtained: '105', maximum: '100' }]).ok,
      false
    );
    assert.equal(
      calculateDiplomaMarks([{ name: 'Math', obtained: '50', maximum: '0' }]).ok,
      false
    );
  });

  it('calculates attendance percentage, needed classes, and skippable classes', () => {
    const below = calculateAttendance('60', '100', '75');
    assert.equal(below.ok, true);
    if (below.ok) {
      assert.equal(below.formattedResult, '60%');
      assert.ok(below.extras?.some((e) => e.value.includes('60 consecutive')));
    }

    const above = calculateAttendance('80', '100', '75');
    assert.equal(above.ok, true);
    if (above.ok) {
      assert.equal(above.formattedResult, '80%');
      assert.ok(above.extras?.some((e) => e.value.includes('6 classes')));
    }

    assert.equal(calculateAttendance('110', '100', '75').ok, false);
    assert.equal(calculateAttendance('10', '0', '75').ok, false);
  });

  it('calculates weighted SGPA, CGPA, and configurable CGPA percentage conversion', () => {
    const sgpa = calculateWeightedGpa('sgpa', [
      { label: 'C1', credits: '4', gradePoint: '9' },
      { label: 'C2', credits: '2', gradePoint: '6' },
    ]);
    assert.equal(sgpa.ok, true);
    if (sgpa.ok) assert.equal(sgpa.formattedResult, 'SGPA = 8');

    const cgpa = calculateWeightedGpa('cgpa', [
      { label: 'Sem 1', credits: '20', gradePoint: '8.5' },
      { label: 'Sem 2', credits: '20', gradePoint: '9.5' },
    ]);
    assert.equal(cgpa.ok, true);
    if (cgpa.ok) assert.equal(cgpa.formattedResult, 'CGPA = 9');

    const pct = convertCgpaToPercentage('8.4', '9.5', '0');
    assert.equal(pct.ok, true);
    if (pct.ok) assert.equal(pct.formattedResult, '79.8%');

    assert.equal(convertCgpaToPercentage('10.5', '9.5', '0').ok, false);
  });

  it('computes internal/external marks with optional passing rules and study performance', () => {
    const noRules = calculateInternalExternalMarks([
      {
        name: 'Sub 1',
        internalObtained: '18',
        internalMax: '20',
        externalObtained: '62',
        externalMax: '80',
      },
    ]);
    assert.equal(noRules.ok, true);
    if (noRules.ok) {
      assert.equal(noRules.totalCombinedObtained, 80);
      assert.equal(noRules.overallStatus, undefined);
    }

    const withRules = calculateInternalExternalMarks(
      [
        {
          name: 'Sub 1',
          internalObtained: '18',
          internalMax: '20',
          externalObtained: '25',
          externalMax: '80',
        },
      ],
      { minInternalPercent: '40', minExternalPercent: '35', minCombinedPercent: '40' }
    );
    assert.equal(withRules.ok, true);
    if (withRules.ok) {
      assert.equal(withRules.overallStatus, 'FAIL');
    }

    const perf = calculateStudyPerformance(
      [
        { name: 'Math', obtained: '90', maximum: '100' },
        { name: 'Chem', obtained: '70', maximum: '100' },
      ],
      '85',
      '100'
    );
    assert.equal(perf.ok, true);
    if (perf.ok) {
      assert.ok(perf.extras?.some((e) => e.label.includes('Target') && e.value === '95 / 100'));
    }
  });
});

describe('Phase 9: Health Calculator Engine', () => {
  it('calculates BMI in metric & imperial and rejects zero/negative measurements', () => {
    const bmiMetric = calculateBmi('metric', '70', '175');
    assert.equal(bmiMetric.ok, true);
    if (bmiMetric.ok) assert.equal(bmiMetric.formattedResult, '22.9');

    const bmiImp = calculateBmi('imperial', '154', '5', '9');
    assert.equal(bmiImp.ok, true);
    if (bmiImp.ok) assert.equal(bmiImp.formattedResult, '22.7');

    assert.equal(calculateBmi('metric', '0', '175').ok, false);
    assert.equal(calculateBmi('metric', '70', '-175').ok, false);
  });

  it('calculates Mifflin-St Jeor BMR, daily calories, and ideal weight', () => {
    const bmrMale = calculateBmr('male', 'metric', '25', '70', '175');
    assert.equal(bmrMale.ok, true);
    if (bmrMale.ok) assert.equal(bmrMale.formattedResult, '1674');

    const bmrFemale = calculateBmr('female', 'metric', '25', '60', '165');
    assert.equal(bmrFemale.ok, true);
    if (bmrFemale.ok) assert.equal(bmrFemale.formattedResult, '1345');

    const tdee = calculateDailyCalories('male', 'metric', '25', '70', '175', 'moderate');
    assert.equal(tdee.ok, true);
    if (tdee.ok) assert.equal(tdee.formattedResult, '2594');

    const ideal = calculateIdealWeight('male', 'metric', '177.8'); // 70 in -> 50 + 2.3*10 = 73 kg
    assert.equal(ideal.ok, true);
    if (ideal.ok) assert.equal(ideal.formattedResult, '73');
  });

  it('calculates US Navy body fat, water intake, pace, and waist-to-height ratio', () => {
    const bfMale = calculateBodyFatNavy('male', 'metric', '178', '38', '85');
    assert.equal(bfMale.ok, true);
    if (bfMale.ok) {
      assert.ok(bfMale.resultValue > 10 && bfMale.resultValue < 25);
    }

    const bfFemale = calculateBodyFatNavy('female', 'metric', '165', '33', '72', '96');
    assert.equal(bfFemale.ok, true);
    if (bfFemale.ok) {
      assert.ok(bfFemale.resultValue > 15 && bfFemale.resultValue < 35);
    }

    assert.equal(calculateBodyFatNavy('male', 'metric', '178', '40', '38').ok, false);

    const water = calculateWaterIntake('metric', '70', '33', '30');
    assert.equal(water.ok, true);
    if (water.ok) assert.equal(water.formattedResult, '2.66 L/day');

    const pace = calculatePace('pace', 'metric', { distance: '5', durationMinutes: '25' });
    assert.equal(pace.ok, true);
    if (pace.ok) assert.equal(pace.formattedResult, '5:00 min/km');

    const whtr = calculateWaistToHeightRatio('metric', '80', '175');
    assert.equal(whtr.ok, true);
    if (whtr.ok) assert.equal(whtr.formattedResult, '0.46');
  });
});
