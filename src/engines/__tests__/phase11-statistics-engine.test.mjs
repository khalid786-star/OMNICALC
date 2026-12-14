import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  calculateBasicProbability,
  calculateBinomialProbability,
  calculateCombinatorics,
  calculateConditionalProbability,
  calculateIndependentProbability,
  calculateNormalDistribution,
  calculateZScore,
  computeDescriptiveStats,
  computeGroupedDataMean,
  interpretZScore,
} from '../statistics-engine.ts';

describe('Phase 11: Statistics Calculator Engine', () => {
  it('computes mean, median, multiple modes, range, variance, SD, quartiles, IQR, sorting, and frequency table', () => {
    const res = computeDescriptiveStats('10, 2, 4, 8, 4, 8, 6');
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.count, 7);
      assert.equal(res.sum, 42);
      assert.equal(res.mean, 6);
      assert.equal(res.median, 6);
      assert.deepEqual(res.modes, [4, 8]);
      assert.equal(res.min, 2);
      assert.equal(res.max, 10);
      assert.equal(res.range, 8);
      assert.deepEqual(res.sortedAsc, [2, 4, 4, 6, 8, 8, 10]);
      assert.deepEqual(res.sortedDesc, [10, 8, 8, 6, 4, 4, 2]);
      // Sorted: [2,4,4,6,8,8,10] -> Q1 = median([2,4,4]) = 4, Q2 = 6, Q3 = median([8,8,10]) = 8, IQR = 4
      assert.equal(res.q1, 4);
      assert.equal(res.q2, 6);
      assert.equal(res.q3, 8);
      assert.equal(res.iqr, 4);
      // Deviations from 6: [-4,-2,-2,0,2,2,4], sum of squares = 16+4+4+0+4+4+16 = 48
      assert.ok(Math.abs(res.populationVariance - 48 / 7) < 1e-10);
      assert.equal(res.sampleVariance, 48 / 6);
      assert.ok(Math.abs(res.populationStdDev - Math.sqrt(48 / 7)) < 1e-10);
      assert.ok(Math.abs((res.sampleStdDev ?? 0) - Math.sqrt(8)) < 1e-10);
      assert.equal(res.frequencyTable.length, 5);
    }

    const single = computeDescriptiveStats('42');
    assert.equal(single.ok, true);
    if (single.ok) {
      assert.equal(single.sampleVariance, null);
      assert.equal(single.sampleStdDev, null);
      assert.deepEqual(single.modes, []);
    }

    assert.equal(computeDescriptiveStats('').ok, false);
    assert.equal(computeDescriptiveStats('10, abc, 20').ok, false);
  });

  it('computes grouped data mean from class intervals and guards invalid intervals', () => {
    const res = computeGroupedDataMean([
      { lower: '0', upper: '10', frequency: '5' },
      { lower: '10', upper: '20', frequency: '10' },
      { lower: '20', upper: '30', frequency: '5' },
    ]);
    assert.equal(res.ok, true);
    if (res.ok) {
      // Midpoints 5, 15, 25 -> (25 + 150 + 125) / 20 = 15
      assert.equal(res.resultValue, 15);
    }

    assert.equal(
      computeGroupedDataMean([{ lower: '20', upper: '10', frequency: '5' }]).ok,
      false,
    );
    assert.equal(
      computeGroupedDataMean([{ lower: '0', upper: '10', frequency: '0' }]).ok,
      false,
    );
  });

  it('computes basic probability, complement, permutations, combinations, factorial, independent & conditional probability', () => {
    const basic = calculateBasicProbability('3', '12');
    assert.equal(basic.ok, true);
    if (basic.ok) assert.equal(basic.resultValue, 0.25);
    assert.equal(calculateBasicProbability('15', '12').ok, false);

    const nCr = calculateCombinatorics('nCr', '10', '3');
    assert.equal(nCr.ok, true);
    if (nCr.ok) assert.equal(nCr.formattedResult, '120');

    const nPr = calculateCombinatorics('nPr', '10', '3');
    assert.equal(nPr.ok, true);
    if (nPr.ok) assert.equal(nPr.formattedResult, '720');

    const factLarge = calculateCombinatorics('factorial', '50');
    assert.equal(factLarge.ok, true);
    if (factLarge.ok) {
      assert.ok(factLarge.formattedResult.includes('e+64'));
    }

    assert.equal(calculateCombinatorics('nCr', '3', '5').ok, false);

    const indep = calculateIndependentProbability('0.5', '0.4');
    assert.equal(indep.ok, true);
    if (indep.ok) assert.ok(Math.abs(indep.resultValue - 0.2) < 1e-12);

    const cond = calculateConditionalProbability('0.18', '0.45');
    assert.equal(cond.ok, true);
    if (cond.ok) assert.ok(Math.abs(cond.resultValue - 0.4) < 1e-12);
    assert.equal(calculateConditionalProbability('0.6', '0.4').ok, false);
  });

  it('computes Binomial distribution, Normal PDF/CDF, and Z-score interpretation accurately', () => {
    const binom = calculateBinomialProbability('10', '4', '0.5');
    assert.equal(binom.ok, true);
    if (binom.ok) {
      // C(10,4) * 0.5^10 = 210 / 1024 = 0.205078125
      assert.ok(Math.abs(binom.resultValue - 210 / 1024) < 1e-9);
    }
    assert.equal(calculateBinomialProbability('5', '6', '0.5').ok, false);

    const norm = calculateNormalDistribution('75', '75', '10');
    assert.equal(norm.ok, true);
    if (norm.ok) {
      // Φ(0) = 0.5
      assert.ok(Math.abs(norm.resultValue - 0.5) < 1e-6);
    }

    const norm1Sd = calculateNormalDistribution('85', '75', '10');
    assert.equal(norm1Sd.ok, true);
    if (norm1Sd.ok) {
      // Φ(1) ≈ 0.8413447
      assert.ok(Math.abs(norm1Sd.resultValue - 0.8413447) < 1e-5);
    }

    const z = calculateZScore('95', '75', '10');
    assert.equal(z.ok, true);
    if (z.ok) {
      assert.equal(z.resultValue, 2);
      assert.ok(interpretZScore(2).includes('2σ'));
    }

    assert.equal(calculateNormalDistribution('85', '75', '0').ok, false);
  });
});
