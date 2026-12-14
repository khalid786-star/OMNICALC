import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  binaryArithmetic,
  convertNumberBase,
} from '../number-system-engine.ts';
import {
  calculateAge,
  calculateAverageStats,
  calculateCommonFactorsAndMultiples,
  calculateHcfLcm,
  calculatePercentage,
  calculateRatioProportion,
  calculateWeightedAverage,
  generateRandomNumbers,
  listPrimesInRange,
} from '../special-calculators-engine.ts';

describe('Phase 13: Number System Calculator (Completion & Verification)', () => {
  it('converts huge integers beyond MAX_SAFE_INTEGER using BigInt without precision loss', () => {
    const hugeDec = '123456789012345678901234567890';
    const toHex = convertNumberBase(hugeDec, 10, 16);
    assert.equal(toHex.ok, true);
    if (toHex.ok) {
      assert.equal(toHex.decimalValue, hugeDec);
      const backToDec = convertNumberBase(toHex.outputFormatted, 16, 10);
      assert.equal(backToDec.ok, true);
      if (backToDec.ok) assert.equal(backToDec.outputFormatted, hugeDec);
      assert.ok(toHex.limitationNote?.includes('BigInt'));
    }
  });

  it('converts exact and non-terminating fractional numbers across bases with configurable precision', () => {
    const decFrac = convertNumberBase('10.625', 10, 2, { fractionalPrecision: 8 });
    assert.equal(decFrac.ok, true);
    if (decFrac.ok) {
      assert.equal(decFrac.hasFraction, true);
      assert.equal(decFrac.isExact, true);
      assert.equal(decFrac.allBases[2], '1010.101');
      assert.equal(decFrac.allBases[8], '12.5');
      assert.equal(decFrac.allBases[16], 'A.A');
    }

    const negBinFrac = convertNumberBase('-101.101', 2, 10);
    assert.equal(negBinFrac.ok, true);
    if (negBinFrac.ok) {
      assert.equal(negBinFrac.outputFormatted, '-5.625');
      assert.equal(negBinFrac.allBases[16], '-5.A');
    }

    const leadingDot = convertNumberBase('.5', 10, 2);
    assert.equal(leadingDot.ok, true);
    if (leadingDot.ok) assert.equal(leadingDot.outputFormatted, '0.1');

    // Non-terminating repeating binary fraction for 0.1₁₀
    const p4 = convertNumberBase('0.1', 10, 2, { fractionalPrecision: 4 });
    assert.equal(p4.ok, true);
    if (p4.ok) {
      assert.equal(p4.outputFormatted, '0.0001');
      assert.equal(p4.isExact, false);
      assert.ok(p4.limitationNote?.includes('4 digits'));
    }

    const p12 = convertNumberBase('0.1', 10, 2, { fractionalPrecision: 12 });
    assert.equal(p12.ok, true);
    if (p12.ok) {
      assert.equal(p12.outputFormatted, '0.000110011001');
      assert.equal(p12.isExact, false);
    }

    // Invalid fractional formats & invalid digits
    assert.equal(convertNumberBase('10.', 10, 2).ok, false);
    assert.equal(convertNumberBase('.', 10, 2).ok, false);
    assert.equal(convertNumberBase('1.2.3', 10, 2).ok, false);
    assert.equal(convertNumberBase('10.12', 2, 10).ok, false);
  });

  it('handles large binary arithmetic and rejects fractional operands in binary math', () => {
    const largeMul = binaryArithmetic('11111111111111111111', '×', '10');
    assert.equal(largeMul.ok, true);
    if (largeMul.ok) {
      assert.equal(largeMul.resultBinary, '111111111111111111110');
    }

    assert.equal(binaryArithmetic('101.1', '+', '10').ok, false);
    assert.equal(binaryArithmetic('1010', '÷', '-0').ok, false);
  });
});

describe('Phase 14: Special Calculators (Completion & Verification)', () => {
  it('supports Original Value and Percentage Difference alongside core percentage modes', () => {
    const partOrig = calculatePercentage('originalValue', '25', '50', 6, 'partOfTotal');
    assert.equal(partOrig.ok, true);
    if (partOrig.ok) assert.equal(partOrig.data.formattedValue, '200');

    const incOrig = calculatePercentage('originalValue', '20', '120', 6, 'afterIncrease');
    assert.equal(incOrig.ok, true);
    if (incOrig.ok) assert.equal(incOrig.data.formattedValue, '100');

    const decOrig = calculatePercentage('originalValue', '20', '80', 6, 'afterDecrease');
    assert.equal(decOrig.ok, true);
    if (decOrig.ok) assert.equal(decOrig.data.formattedValue, '100');

    assert.equal(calculatePercentage('originalValue', '100', '50', 6, 'afterDecrease').ok, false);

    const pctDiff = calculatePercentage('percentDifference', '100', '150');
    assert.equal(pctDiff.ok, true);
    if (pctDiff.ok) assert.equal(pctDiff.data.formattedValue, '40%');

    assert.equal(calculatePercentage('percentDifference', '0', '0').ok, false);
    assert.equal(calculatePercentage('percentDifference', '-10', '20').ok, false);
  });

  it('supports ratio comparison and quantity division in ratio', () => {
    const cmpEq = calculateRatioProportion('compare', '2', '3', '4', 6, '6');
    assert.equal(cmpEq.ok, true);
    if (cmpEq.ok) assert.ok(cmpEq.data.formattedValue.includes('Equivalent'));

    const cmpGt = calculateRatioProportion('compare', '3', '4', '2', 6, '5');
    assert.equal(cmpGt.ok, true);
    if (cmpGt.ok) assert.ok(cmpGt.data.formattedValue.includes('>'));

    assert.equal(calculateRatioProportion('compare', '3', '0', '2', 6, '5').ok, false);

    const div = calculateRatioProportion('divide', '500', '2:3');
    assert.equal(div.ok, true);
    if (div.ok) assert.equal(div.data.formattedValue, '200 : 300');

    const divMulti = calculateRatioProportion('divide', '1000', '1, 2, 2');
    assert.equal(divMulti.ok, true);
    if (divMulti.ok) assert.equal(divMulti.data.formattedValue, '200 : 400 : 400');

    assert.equal(calculateRatioProportion('divide', '100', '-1:2').ok, false);
  });

  it('supports weighted averages, prime ranges, common factors/multiples, RNG, and Date-Time-backed Age', () => {
    const wAvg = calculateWeightedAverage('80, 90, 70', '2, 3, 1', 4);
    assert.equal(wAvg.ok, true);
    if (wAvg.ok) {
      // (160 + 270 + 70) / 6 = 500 / 6 = 83.3333
      assert.equal(wAvg.data.weightedMean, '83.3333');
    }
    assert.equal(calculateWeightedAverage('10, 20', '1').ok, false);
    assert.equal(calculateWeightedAverage('10, 20', '0, 0').ok, false);

    const avgNeg = calculateAverageStats('-10, 0, 10');
    assert.equal(avgNeg.ok, true);
    if (avgNeg.ok) assert.equal(avgNeg.data.mean, '0');

    const hcf = calculateHcfLcm('-24, 36, -60');
    assert.equal(hcf.ok, true);
    if (hcf.ok) {
      assert.equal(hcf.data.hcf, '12');
      assert.equal(hcf.data.lcm, '360');
      assert.ok((hcf.data.steps?.length ?? 0) > 0);
    }

    const primes = listPrimesInRange('-5', '20');
    assert.equal(primes.ok, true);
    if (primes.ok) {
      assert.deepEqual(primes.data.primes, [2, 3, 5, 7, 11, 13, 17, 19]);
    }
    assert.equal(listPrimesInRange('20', '10').ok, false);

    const common = calculateCommonFactorsAndMultiples('24, 36, 60', 3);
    assert.equal(common.ok, true);
    if (common.ok) {
      assert.deepEqual(common.data.commonFactors, [1, 2, 3, 4, 6, 12]);
      assert.deepEqual(common.data.commonMultiples, ['360', '720', '1080']);
    }
    assert.equal(calculateCommonFactorsAndMultiples('12').ok, false);

    const rnd = generateRandomNumbers('-5', '5', '5', false);
    assert.equal(rnd.ok, true);
    if (rnd.ok) {
      assert.equal(rnd.data.values.length, 5);
      assert.ok(rnd.data.values.every((v) => v >= -5 && v <= 5));
    }

    const leapAge = calculateAge('2000-02-29', '2026-03-01');
    assert.equal(leapAge.ok, true);
    if (leapAge.ok) {
      assert.equal(leapAge.data.years, 26);
      assert.ok(leapAge.data.steps?.some((s) => s.includes('Leap Year')));
    }
    assert.equal(calculateAge('2023-02-29', '2026-03-01').ok, false);
  });
});
