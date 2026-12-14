import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  evaluateExpression,
  formatCalculatedNumber,
  toggleLastNumberSign,
} from '../../engines/calculator-engine.ts';
import {
  addThousandsSeparators,
  formatNumberDisplay,
} from '../../engines/number-format.ts';
import { convertUnitValue } from '../../engines/unit-converter-engine.ts';
import {
  binaryArithmetic,
  convertNumberBase,
} from '../../engines/number-system-engine.ts';
import {
  calculateAge,
  calculateAverageStats,
  calculateFactorsAndMultiples,
  calculateHcfLcm,
  calculatePercentage,
  calculateRatioProportion,
  checkPrimeNumber,
  generateRandomNumbers,
} from '../../engines/special-calculators-engine.ts';

describe('Phase 3: Expression Calculator Engine', () => {
  it('evaluates basic arithmetic and respects operator precedence', () => {
    const res1 = evaluateExpression('2 + 3 × 4');
    assert.equal(res1.ok, true);
    if (res1.ok) assert.equal(res1.formatted, '14');

    const res2 = evaluateExpression('2^3^2');
    assert.equal(res2.ok, true);
    if (res2.ok) assert.equal(res2.formatted, '512');

    const res3 = evaluateExpression('-3^2');
    assert.equal(res3.ok, true);
    if (res3.ok) assert.equal(res3.formatted, '-9');

    const res4 = evaluateExpression('(-3)^2');
    assert.equal(res4.ok, true);
    if (res4.ok) assert.equal(res4.formatted, '9');
  });

  it('handles brackets, negative numbers, decimals, and sign toggling', () => {
    const res1 = evaluateExpression('((2 + 3) × (4 - 1)) ÷ 3');
    assert.equal(res1.ok, true);
    if (res1.ok) assert.equal(res1.formatted, '5');

    const res2 = evaluateExpression('0.1 + 0.2', { decimalPrecision: 8 });
    assert.equal(res2.ok, true);
    if (res2.ok) assert.equal(res2.formatted, '0.3');

    const res3 = evaluateExpression('200 × 15%');
    assert.equal(res3.ok, true);
    if (res3.ok) assert.equal(res3.formatted, '30');

    assert.equal(formatCalculatedNumber(3.14159265, 2), '3.14');
    assert.equal(toggleLastNumberSign('12 + 5'), '12 + (-5)');
    assert.equal(toggleLastNumberSign('12 + (-5)'), '12 + 5');
    assert.equal(toggleLastNumberSign('42'), '-42');
    assert.equal(toggleLastNumberSign('-42'), '42');
  });

  it('evaluates trig and inverse trig in DEG and RAD modes', () => {
    const sin30 = evaluateExpression('sin(30)', { angleMode: 'DEG' });
    assert.equal(sin30.ok, true);
    if (sin30.ok) assert.equal(sin30.formatted, '0.5');

    const cos90 = evaluateExpression('cos(90)', { angleMode: 'DEG' });
    assert.equal(cos90.ok, true);
    if (cos90.ok) assert.equal(cos90.formatted, '0');

    const sinRad = evaluateExpression('sin(π ÷ 6)', { angleMode: 'RAD' });
    assert.equal(sinRad.ok, true);
    if (sinRad.ok) assert.equal(sinRad.formatted, '0.5');

    const asinHalf = evaluateExpression('sin⁻¹(0.5)', { angleMode: 'DEG' });
    assert.equal(asinHalf.ok, true);
    if (asinHalf.ok) assert.equal(asinHalf.formatted, '30');

    const acosZero = evaluateExpression('cos⁻¹(0)', { angleMode: 'DEG' });
    assert.equal(acosZero.ok, true);
    if (acosZero.ok) assert.equal(acosZero.formatted, '90');

    const atanOne = evaluateExpression('tan⁻¹(1)', { angleMode: 'DEG' });
    assert.equal(atanOne.ok, true);
    if (atanOne.ok) assert.equal(atanOne.formatted, '45');
  });

  it('evaluates logarithms, roots, factorial, abs, mod, constants, and implicit mult', () => {
    const logRes = evaluateExpression('log(100) + ln(e)');
    assert.equal(logRes.ok, true);
    if (logRes.ok) assert.equal(logRes.formatted, '3');

    const sqrtRes = evaluateExpression('2√(9) + abs(-4)');
    assert.equal(sqrtRes.ok, true);
    if (sqrtRes.ok) assert.equal(sqrtRes.formatted, '10');

    const factRes = evaluateExpression('5! + 0!');
    assert.equal(factRes.ok, true);
    if (factRes.ok) assert.equal(factRes.formatted, '121');

    const modRes = evaluateExpression('17 mod 5');
    assert.equal(modRes.ok, true);
    if (modRes.ok) assert.equal(modRes.formatted, '2');

    const implicitRes = evaluateExpression('2(3 + 4)');
    assert.equal(implicitRes.ok, true);
    if (implicitRes.ok) assert.equal(implicitRes.formatted, '14');
  });

  it('rejects division by zero, domain violations, and invalid syntax safely', () => {
    assert.equal(evaluateExpression('10 ÷ 0').ok, false);
    assert.equal(evaluateExpression('5 / (3 - 3)').ok, false);
    assert.equal(evaluateExpression('10 mod 0').ok, false);
    assert.equal(evaluateExpression('tan(90)', { angleMode: 'DEG' }).ok, false);
    assert.equal(evaluateExpression('sin⁻¹(2)').ok, false);
    assert.equal(evaluateExpression('log(0)').ok, false);
    assert.equal(evaluateExpression('ln(-1)').ok, false);
    assert.equal(evaluateExpression('√(-9)').ok, false);
    assert.equal(evaluateExpression('(-1)!').ok, false);
    assert.equal(evaluateExpression('2.5!').ok, false);
    assert.equal(evaluateExpression('').ok, false);
    assert.equal(evaluateExpression('2 + * 3').ok, false);
    assert.equal(evaluateExpression('sin(30').ok, false);
    assert.equal(evaluateExpression('()').ok, false);
  });
});

describe('Phase 4: Number System Engine', () => {
  it('converts accurately between Decimal, Binary, Octal, and Hexadecimal in all directions', () => {
    const decToBin = convertNumberBase('42', 10, 2);
    assert.equal(decToBin.ok, true);
    if (decToBin.ok) {
      assert.equal(decToBin.outputFormatted, '101010');
      assert.equal(decToBin.allBases[8], '52');
      assert.equal(decToBin.allBases[16], '2A');
      assert.ok(decToBin.steps.length > 0);
    }

    const binToHex = convertNumberBase('11111111', 2, 16);
    assert.equal(binToHex.ok, true);
    if (binToHex.ok) assert.equal(binToHex.outputFormatted, 'FF');

    const octToDec = convertNumberBase('755', 8, 10);
    assert.equal(octToDec.ok, true);
    if (octToDec.ok) assert.equal(octToDec.outputFormatted, '493');

    const hexToOct = convertNumberBase('1A3', 16, 8);
    assert.equal(hexToOct.ok, true);
    if (hexToOct.ok) assert.equal(hexToOct.outputFormatted, '643');
  });

  it('handles negative numbers and invalid digits safely', () => {
    const negDec = convertNumberBase('-42', 10, 16);
    assert.equal(negDec.ok, true);
    if (negDec.ok) {
      assert.equal(negDec.outputFormatted, '-2A');
      assert.equal(negDec.allBases[2], '-101010');
    }

    const negBin = convertNumberBase('-101010', 2, 10);
    assert.equal(negBin.ok, true);
    if (negBin.ok) assert.equal(negBin.outputFormatted, '-42');

    assert.equal(convertNumberBase('102', 2, 10).ok, false);
    assert.equal(convertNumberBase('89', 8, 10).ok, false);
    assert.equal(convertNumberBase('12A', 10, 16).ok, false);
    assert.equal(convertNumberBase('1G', 16, 10).ok, false);
    assert.equal(convertNumberBase('', 10, 2).ok, false);
  });

  it('performs binary arithmetic (+, -, ×, ÷) and blocks division by zero', () => {
    const add = binaryArithmetic('1010', '+', '0101');
    assert.equal(add.ok, true);
    if (add.ok) {
      assert.equal(add.resultBinary, '1111');
      assert.equal(add.resultDecimal, '15');
    }

    const sub = binaryArithmetic('0101', '-', '1010');
    assert.equal(sub.ok, true);
    if (sub.ok) {
      assert.equal(sub.resultBinary, '-101');
      assert.equal(sub.resultDecimal, '-5');
    }

    const mul = binaryArithmetic('101', '×', '11');
    assert.equal(mul.ok, true);
    if (mul.ok) assert.equal(mul.resultBinary, '1111');

    const div = binaryArithmetic('1011', '÷', '10');
    assert.equal(div.ok, true);
    if (div.ok) {
      assert.equal(div.resultBinary, '101');
      assert.equal(div.remainderBinary, '1');
    }

    assert.equal(binaryArithmetic('1010', '÷', '0').ok, false);
    assert.equal(binaryArithmetic('102', '+', '1').ok, false);
  });
});

describe('Phase 4: Special Calculators Engine', () => {
  it('calculates percentage modes and guards zero denominators', () => {
    const p1 = calculatePercentage('percentOf', '15', '240');
    assert.equal(p1.ok, true);
    if (p1.ok) assert.equal(p1.data.formattedValue, '36');

    const p2 = calculatePercentage('whatPercent', '25', '125');
    assert.equal(p2.ok, true);
    if (p2.ok) assert.equal(p2.data.formattedValue, '20%');

    const p3 = calculatePercentage('percentChange', '100', '125');
    assert.equal(p3.ok, true);
    if (p3.ok) assert.equal(p3.data.formattedValue, '+25%');

    assert.equal(calculatePercentage('whatPercent', '10', '0').ok, false);
    assert.equal(calculatePercentage('percentChange', '0', '10').ok, false);
  });

  it('calculates ratios, proportions, averages, HCF, and LCM', () => {
    const r1 = calculateRatioProportion('simplify', '12', '18');
    assert.equal(r1.ok, true);
    if (r1.ok) assert.equal(r1.data.formattedValue, '2 : 3');

    const r2 = calculateRatioProportion('proportion', '2', '5', '6');
    assert.equal(r2.ok, true);
    if (r2.ok) assert.equal(r2.data.formattedValue, 'x = 15');

    const avg = calculateAverageStats('10, 20, 35, 45, 50');
    assert.equal(avg.ok, true);
    if (avg.ok) {
      assert.equal(avg.data.count, 5);
      assert.equal(avg.data.sum, '160');
      assert.equal(avg.data.mean, '32');
      assert.equal(avg.data.median, '35');
      assert.equal(avg.data.range, '40');
    }

    const hcfLcm = calculateHcfLcm('24, 36, 60');
    assert.equal(hcfLcm.ok, true);
    if (hcfLcm.ok) {
      assert.equal(hcfLcm.data.hcf, '12');
      assert.equal(hcfLcm.data.lcm, '360');
    }
    assert.equal(calculateHcfLcm('12').ok, false);
  });

  it('checks prime numbers, factors/multiples, random numbers, and age', () => {
    const prime97 = checkPrimeNumber('97');
    assert.equal(prime97.ok, true);
    if (prime97.ok) assert.equal(prime97.data.isPrime, true);

    const comp36 = checkPrimeNumber('36');
    assert.equal(comp36.ok, true);
    if (comp36.ok) {
      assert.equal(comp36.data.isPrime, false);
      assert.deepEqual(comp36.data.primeFactors, ['2', '2', '3', '3']);
    }

    const one = checkPrimeNumber('1');
    assert.equal(one.ok, true);
    if (one.ok) assert.equal(one.data.classification, 'Neither Prime nor Composite');

    const fm = calculateFactorsAndMultiples('12', 4);
    assert.equal(fm.ok, true);
    if (fm.ok) {
      assert.deepEqual(fm.data.factors, [1, 2, 3, 4, 6, 12]);
      assert.deepEqual(fm.data.multiples, [12, 24, 36, 48]);
    }
    assert.equal(calculateFactorsAndMultiples('0').ok, false);

    const rnd = generateRandomNumbers('10', '15', '4', true);
    assert.equal(rnd.ok, true);
    if (rnd.ok) {
      assert.equal(rnd.data.values.length, 4);
      assert.equal(new Set(rnd.data.values).size, 4);
      assert.ok(rnd.data.values.every((v) => v >= 10 && v <= 15));
    }
    assert.equal(generateRandomNumbers('20', '10', '1').ok, false);
    assert.equal(generateRandomNumbers('1', '3', '5', true).ok, false);

    const age = calculateAge('2000-05-15', '2026-12-05');
    assert.equal(age.ok, true);
    if (age.ok) {
      assert.equal(age.data.years, 26);
      assert.equal(age.data.months, 6);
      assert.equal(age.data.days, 20);
    }
    assert.equal(calculateAge('2023-02-30', '2026-12-05').ok, false);
    assert.equal(calculateAge('2027-01-01', '2026-12-05').ok, false);
  });
});

describe('Large Number Precision & Centralized Formatting', () => {
  it('computes exact arithmetic without binary float drift or premature scientific notation', () => {
    const decimalDrift = evaluateExpression('0.1 + 0.2');
    assert.equal(decimalDrift.ok, true);
    if (decimalDrift.ok) {
      assert.equal(decimalDrift.formatted, '0.3');
      assert.equal(decimalDrift.displayFormatted, '0.3');
      assert.equal(decimalDrift.isExact, true);
    }

    const hugeInt = evaluateExpression('999999999999999999 + 1');
    assert.equal(hugeInt.ok, true);
    if (hugeInt.ok) {
      assert.equal(hugeInt.formatted, '1000000000000000000');
      assert.equal(hugeInt.displayFormatted, '1,000,000,000,000,000,000');
      assert.equal(hugeInt.isExact, true);
    }

    const pow100 = evaluateExpression('2^100');
    assert.equal(pow100.ok, true);
    if (pow100.ok) {
      assert.equal(pow100.formatted, '1267650600228229401496703205376');
      assert.equal(pow100.isExact, true);
    }

    const fact50 = evaluateExpression('50!');
    assert.equal(fact50.ok, true);
    if (fact50.ok) {
      assert.equal(
        fact50.formatted,
        '30414093201713378043612608166064768844377641568960512000000000000'
      );
      assert.equal(fact50.isExact, true);
    }
  });

  it('formats grouping, trailing zero trimming, negative numbers, and optional scientific notation', () => {
    assert.equal(formatNumberDisplay('1000000000000000000'), '1,000,000,000,000,000,000');
    assert.equal(formatNumberDisplay('1250.5000'), '1,250.5');
    assert.equal(formatNumberDisplay(-123456.78, { decimalPrecision: 4 }), '-123,456.78');
    assert.equal(addThousandsSeparators('-9876543.210'), '-9,876,543.210');

    const sciRes = evaluateExpression('2^100', {
      decimalPrecision: 6,
      scientificNotation: true,
    });
    assert.equal(sciRes.ok, true);
    if (sciRes.ok) {
      assert.ok(sciRes.displayFormatted.includes('e+30'));
    }

    const noGroup = evaluateExpression('1000000 + 2500', { thousandsGrouping: false });
    assert.equal(noGroup.ok, true);
    if (noGroup.ok) {
      assert.equal(noGroup.displayFormatted, '1002500');
    }

    const divZero = evaluateExpression('999999999999999999 / 0');
    assert.equal(divZero.ok, false);

    const tooLargeExp = evaluateExpression('10^5000');
    assert.equal(tooLargeExp.ok, false);
  });

  it('supports hyperbolic functions, nth roots, and Angle unit conversions', () => {
    const sh = evaluateExpression('sinh(0)');
    assert.equal(sh.ok, true);
    if (sh.ok) assert.equal(sh.formatted, '0');

    const ch = evaluateExpression('cosh(0)');
    assert.equal(ch.ok, true);
    if (ch.ok) assert.equal(ch.formatted, '1');

    const cubeRoot = evaluateExpression('root(3, 27)');
    assert.equal(cubeRoot.ok, true);
    if (cubeRoot.ok) assert.equal(cubeRoot.formatted, '3');

    const negCubeRoot = evaluateExpression('root(3, -8)');
    assert.equal(negCubeRoot.ok, true);
    if (negCubeRoot.ok) assert.equal(negCubeRoot.formatted, '-2');

    const evenNegRoot = evaluateExpression('root(2, -9)');
    assert.equal(evenNegRoot.ok, false);

    const degToGrad = convertUnitValue('angle', '90', 'deg', 'grad', 6);
    assert.equal(degToGrad.ok, true);
    if (degToGrad.ok) assert.equal(degToGrad.formattedOutput, '100');
  });
});
