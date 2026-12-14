import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  checkDivisibility,
  evaluateLogRule,
  evaluatePolynomial,
  factoriseQuadratic,
  solveArithmeticProgression,
  solveExponent,
  solveGeometricProgression,
  solveLinearEquation,
  solveLogarithm,
  solveMatrixOperation,
  solveNthRoot,
  solveQuadraticEquation,
} from '../advanced-math-engine.ts';
import {
  solve2DShape,
  solve3DShape,
  solveTriangle,
} from '../geometry-engine.ts';

describe('Phase 7: Advanced Mathematics Engine', () => {
  it('solves linear, quadratic, polynomial evaluation, and factorisation cases', () => {
    const lin = solveLinearEquation('2', '4', '10');
    assert.equal(lin.ok, true);
    if (lin.ok) assert.equal(lin.formattedResult, 'x = 3');
    assert.equal(solveLinearEquation('0', '2', '5').ok, false);

    const qReal = solveQuadraticEquation('1', '-5', '6');
    assert.equal(qReal.ok, true);
    if (qReal.ok) assert.equal(qReal.formattedResult, 'x₁ = 3, x₂ = 2');

    const qRep = solveQuadraticEquation('1', '-4', '4');
    assert.equal(qRep.ok, true);
    if (qRep.ok) assert.equal(qRep.formattedResult, 'x = 2 (repeated)');

    const qComp = solveQuadraticEquation('1', '0', '4');
    assert.equal(qComp.ok, true);
    if (qComp.ok) assert.equal(qComp.formattedResult, 'x = 0 ± 2i');

    const poly = evaluatePolynomial('2, -3, 0, 5', '2');
    assert.equal(poly.ok, true);
    if (poly.ok) assert.equal(poly.formattedResult, '9');

    const fact1 = factoriseQuadratic('1', '-5', '6');
    assert.equal(fact1.ok, true);
    if (fact1.ok) assert.equal(fact1.formattedResult, '(x - 3)(x - 2)');

    const fact2 = factoriseQuadratic('2', '5', '2');
    assert.equal(fact2.ok, true);
    if (fact2.ok) assert.equal(fact2.formattedResult, '(2x + 1)(x + 2)');
  });

  it('solves exponents, roots, logarithms, and log rules with domain validation', () => {
    const exp = solveExponent('2', '10');
    assert.equal(exp.ok, true);
    if (exp.ok) assert.equal(exp.formattedResult, '1024');
    assert.equal(solveExponent('0', '-2').ok, false);

    const cubeNeg = solveNthRoot('-27', '3');
    assert.equal(cubeNeg.ok, true);
    if (cubeNeg.ok) assert.equal(cubeNeg.formattedResult, '-3');
    assert.equal(solveNthRoot('-16', '2').ok, false);

    const logB = solveLogarithm('custom', '32', '2');
    assert.equal(logB.ok, true);
    if (logB.ok) assert.equal(logB.formattedResult, '5');
    assert.equal(solveLogarithm('custom', '10', '1').ok, false);
    assert.equal(solveLogarithm('ln', '0').ok, false);

    const prodRule = evaluateLogRule('product', '2', '8', '4');
    assert.equal(prodRule.ok, true);
    if (prodRule.ok) assert.equal(prodRule.formattedResult, '5');
  });

  it('solves AP, GP, divisibility, and 2x2 / 3x3 matrix operations', () => {
    const ap = solveArithmeticProgression('3', '5', '10');
    assert.equal(ap.ok, true);
    if (ap.ok) {
      assert.equal(ap.formattedResult, 'a_10 = 48');
      assert.ok(ap.extras?.some((e) => e.value === '255'));
    }

    const gp = solveGeometricProgression('2', '3', '4');
    assert.equal(gp.ok, true);
    if (gp.ok) {
      assert.equal(gp.formattedResult, 'a_4 = 54');
      assert.ok(gp.extras?.some((e) => e.value === '80'));
    }

    const gpInf = solveGeometricProgression('10', '0.5', '3');
    assert.equal(gpInf.ok, true);
    if (gpInf.ok) {
      assert.ok(gpInf.extras?.some((e) => e.label.includes('Infinite') && e.value === '20'));
    }

    const div = checkDivisibility('144', '12');
    assert.equal(div.ok, true);
    if (div.ok) assert.equal(div.formattedResult, 'Divisible (r = 0)');
    assert.equal(checkDivisibility('10', '0').ok, false);

    const matA = [
      ['1', '2', '0'],
      ['3', '4', '0'],
      ['0', '0', '1'],
    ];
    const matB = [
      ['5', '6', '0'],
      ['7', '8', '0'],
      ['0', '0', '1'],
    ];

    const add2 = solveMatrixOperation(2, 'add', matA, matB);
    assert.equal(add2.ok, true);
    if (add2.ok) assert.deepEqual(add2.matrixResult, [['6', '8'], ['10', '12']]);

    const mul2 = solveMatrixOperation(2, 'multiply', matA, matB);
    assert.equal(mul2.ok, true);
    if (mul2.ok) assert.deepEqual(mul2.matrixResult, [['19', '22'], ['43', '50']]);

    const det2 = solveMatrixOperation(2, 'determinant', matA, matB);
    assert.equal(det2.ok, true);
    if (det2.ok) assert.equal(det2.scalarResult, '-2');

    const inv2 = solveMatrixOperation(2, 'inverse', matA, matB);
    assert.equal(inv2.ok, true);
    if (inv2.ok) assert.deepEqual(inv2.matrixResult, [['-2', '1'], ['1.5', '-0.5']]);

    const singular = [
      ['1', '2', '3'],
      ['2', '4', '6'],
      ['3', '6', '9'],
    ];
    assert.equal(solveMatrixOperation(3, 'inverse', singular, singular).ok, false);

    const det3 = solveMatrixOperation(3, 'determinant', [
      ['2', '1', '0'],
      ['0', '3', '1'],
      ['1', '0', '2'],
    ], matB);
    assert.equal(det3.ok, true);
    if (det3.ok) assert.equal(det3.scalarResult, '13');
  });
});

describe('Phase 7: Geometry Engine', () => {
  it('computes 2D shape areas and perimeters for all 7 shapes', () => {
    const sq = solve2DShape('square', { a: '6' });
    assert.equal(sq.ok, true);
    if (sq.ok) {
      assert.equal(sq.resultValue, 36);
      assert.ok(sq.extras?.some((e) => e.label === 'Perimeter' && e.value === '24 units'));
    }

    const rect = solve2DShape('rectangle', { a: '8', b: '5' });
    assert.equal(rect.ok, true);
    if (rect.ok) assert.equal(rect.resultValue, 40);

    const tri = solve2DShape('triangle', { b: '10', h: '6', a: '8', c: '8' });
    assert.equal(tri.ok, true);
    if (tri.ok) {
      assert.equal(tri.resultValue, 30);
      assert.ok(tri.extras?.some((e) => e.label.includes('Perimeter') && e.value === '26 units'));
    }

    const circ = solve2DShape('circle', { a: '5' }, 4);
    assert.equal(circ.ok, true);
    if (circ.ok) assert.ok(Math.abs(circ.resultValue - 25 * Math.PI) < 1e-9);

    const semi = solve2DShape('semicircle', { a: '4' }, 4);
    assert.equal(semi.ok, true);
    if (semi.ok) assert.ok(Math.abs(semi.resultValue - 8 * Math.PI) < 1e-9);

    const para = solve2DShape('parallelogram', { b: '10', h: '4', a: '5' });
    assert.equal(para.ok, true);
    if (para.ok) assert.equal(para.resultValue, 40);
    assert.equal(solve2DShape('parallelogram', { b: '10', h: '8', a: '5' }).ok, false);

    const trap = solve2DShape('trapezium', { a: '6', b: '10', h: '4', c: '5', d: '5' });
    assert.equal(trap.ok, true);
    if (trap.ok) assert.equal(trap.resultValue, 32);
  });

  it('computes 3D shape volumes and surface areas for all 6 solids', () => {
    const cube = solve3DShape('cube', { a: '3' });
    assert.equal(cube.ok, true);
    if (cube.ok) {
      assert.equal(cube.resultValue, 27);
      assert.ok(cube.extras?.some((e) => e.value === '54 sq. units'));
    }

    const cuboid = solve3DShape('cuboid', { a: '2', b: '3', c: '4' });
    assert.equal(cuboid.ok, true);
    if (cuboid.ok) assert.equal(cuboid.resultValue, 24);

    const sphere = solve3DShape('sphere', { a: '3' });
    assert.equal(sphere.ok, true);
    if (sphere.ok) assert.ok(Math.abs(sphere.resultValue - 36 * Math.PI) < 1e-9);

    const hemi = solve3DShape('hemisphere', { a: '3' });
    assert.equal(hemi.ok, true);
    if (hemi.ok) assert.ok(Math.abs(hemi.resultValue - 18 * Math.PI) < 1e-9);

    const cyl = solve3DShape('cylinder', { a: '2', b: '5' });
    assert.equal(cyl.ok, true);
    if (cyl.ok) assert.ok(Math.abs(cyl.resultValue - 20 * Math.PI) < 1e-9);

    const cone = solve3DShape('cone', { a: '3', b: '4' });
    assert.equal(cone.ok, true);
    if (cone.ok) {
      assert.ok(Math.abs(cone.resultValue - 12 * Math.PI) < 1e-9);
      assert.ok(cone.extras?.some((e) => e.label.includes('Slant') && e.value === '5 units'));
    }
  });

  it("solves triangles using Pythagorean theorem, Heron's formula, SAS, and ASA", () => {
    const hyp = solveTriangle('pythagorean-hyp', { a: '3', b: '4' });
    assert.equal(hyp.ok, true);
    if (hyp.ok) assert.equal(hyp.formattedResult, 'c = 5');

    const leg = solveTriangle('pythagorean-leg', { c: '13', b: '5' });
    assert.equal(leg.ok, true);
    if (leg.ok) assert.equal(leg.formattedResult, 'a = 12');
    assert.equal(solveTriangle('pythagorean-leg', { c: '5', b: '5' }).ok, false);

    const heron = solveTriangle('heron-sss', { a: '3', b: '4', c: '5' });
    assert.equal(heron.ok, true);
    if (heron.ok) assert.equal(heron.formattedResult, 'Area = 6');
    assert.equal(solveTriangle('heron-sss', { a: '1', b: '2', c: '10' }).ok, false);

    const sas = solveTriangle('sas', { a: '5', b: '5', angleDeg: '60' }, 4);
    assert.equal(sas.ok, true);
    if (sas.ok) assert.equal(sas.formattedResult, 'Side c = 5');

    const asa = solveTriangle('asa', { angleDeg: '60', angle2Deg: '60', c: '10' }, 4);
    assert.equal(asa.ok, true);
    if (asa.ok) assert.equal(asa.formattedResult, 'a = 10, b = 10');
    assert.equal(solveTriangle('asa', { angleDeg: '100', angle2Deg: '90', c: '10' }).ok, false);
  });
});
