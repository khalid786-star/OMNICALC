import {
  formatPhysicsNumber,
  parsePhysicsInput,
  type PhysicsOutcome,
} from './physics-engine';

export type { PhysicsOutcome };

// 1. Algebra Calculator
export function solveLinearEquation(
  rawA: string,
  rawB: string,
  rawC = '0',
  precision = 6
): PhysicsOutcome {
  const a = parsePhysicsInput(rawA, 'Coefficient a');
  if (!a.ok) return a;
  const b = parsePhysicsInput(rawB, 'Constant b');
  if (!b.ok) return b;
  const c = parsePhysicsInput(rawC.trim() ? rawC : '0', 'Right-hand value c');
  if (!c.ok) return c;

  const rhs = c.value - b.value;
  if (a.value === 0) {
    if (Math.abs(rhs) < 1e-12) {
      return {
        ok: true,
        formula: 'ax + b = c',
        substituted: `0x + ${formatPhysicsNumber(b.value, precision)} = ${formatPhysicsNumber(c.value, precision)}`,
        resultValue: 0,
        formattedResult: 'Infinitely many solutions',
        unit: 'identity',
      };
    }
    return {
      ok: false,
      error: `No solution: ${formatPhysicsNumber(b.value, precision)} ≠ ${formatPhysicsNumber(c.value, precision)}.`,
    };
  }

  const x = rhs / a.value;
  return {
    ok: true,
    formula: 'x = (c - b) / a',
    substituted: `${formatPhysicsNumber(a.value, precision)}x + ${formatPhysicsNumber(b.value, precision)} = ${formatPhysicsNumber(c.value, precision)}`,
    resultValue: x,
    formattedResult: `x = ${formatPhysicsNumber(x, precision)}`,
    unit: 'algebra',
  };
}

export function solveQuadraticEquation(
  rawA: string,
  rawB: string,
  rawC: string,
  precision = 6
): PhysicsOutcome {
  const a = parsePhysicsInput(rawA, 'Coefficient a', { nonZero: true });
  if (!a.ok) return a;
  const b = parsePhysicsInput(rawB, 'Coefficient b');
  if (!b.ok) return b;
  const c = parsePhysicsInput(rawC, 'Constant c');
  if (!c.ok) return c;

  const disc = b.value * b.value - 4 * a.value * c.value;
  const vx = -b.value / (2 * a.value);
  const vy = a.value * vx * vx + b.value * vx + c.value;
  const vertexStr = `(${formatPhysicsNumber(vx, precision)}, ${formatPhysicsNumber(vy, precision)})`;

  if (disc > 1e-12) {
    const sqrtD = Math.sqrt(disc);
    const x1 = (-b.value + sqrtD) / (2 * a.value);
    const x2 = (-b.value - sqrtD) / (2 * a.value);
    return {
      ok: true,
      formula: 'x = (-b ± √(b² - 4ac)) / (2a)',
      substituted: `${formatPhysicsNumber(a.value, precision)}x² + ${formatPhysicsNumber(b.value, precision)}x + ${formatPhysicsNumber(c.value, precision)} = 0`,
      resultValue: x1,
      formattedResult: `x₁ = ${formatPhysicsNumber(x1, precision)}, x₂ = ${formatPhysicsNumber(x2, precision)}`,
      unit: 'algebra',
      extras: [
        { label: 'Discriminant (Δ)', value: formatPhysicsNumber(disc, precision) },
        { label: 'Nature', value: 'Two distinct real roots' },
        { label: 'Vertex', value: vertexStr },
      ],
    };
  }

  if (Math.abs(disc) <= 1e-12) {
    const root = -b.value / (2 * a.value);
    return {
      ok: true,
      formula: 'x = -b / (2a)  (Δ = 0)',
      substituted: `${formatPhysicsNumber(a.value, precision)}x² + ${formatPhysicsNumber(b.value, precision)}x + ${formatPhysicsNumber(c.value, precision)} = 0`,
      resultValue: root,
      formattedResult: `x = ${formatPhysicsNumber(root, precision)} (repeated)`,
      unit: 'algebra',
      extras: [
        { label: 'Discriminant (Δ)', value: '0' },
        { label: 'Vertex', value: vertexStr },
      ],
    };
  }

  const realPart = -b.value / (2 * a.value);
  const imagPart = Math.sqrt(-disc) / Math.abs(2 * a.value);
  const rStr = formatPhysicsNumber(realPart, precision);
  const iStr = formatPhysicsNumber(imagPart, precision);
  return {
    ok: true,
    formula: 'x = (-b ± i√|Δ|) / (2a)',
    substituted: `${formatPhysicsNumber(a.value, precision)}x² + ${formatPhysicsNumber(b.value, precision)}x + ${formatPhysicsNumber(c.value, precision)} = 0`,
    resultValue: realPart,
    formattedResult: `x = ${rStr} ± ${iStr}i`,
    unit: 'algebra',
    extras: [
      { label: 'Discriminant (Δ)', value: formatPhysicsNumber(disc, precision) },
      { label: 'Nature', value: 'Complex conjugate roots' },
      { label: 'Vertex', value: vertexStr },
    ],
  };
}

export function evaluatePolynomial(
  rawCoefficients: string,
  rawX: string,
  precision = 6
): PhysicsOutcome {
  const parts = rawCoefficients
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (parts.length === 0) {
    return { ok: false, error: 'Enter polynomial coefficients (highest degree to constant).' };
  }

  const coeffs: number[] = [];
  for (let i = 0; i < parts.length; i += 1) {
    const parsed = parsePhysicsInput(parts[i], `Coefficient #${i + 1}`);
    if (!parsed.ok) return parsed;
    coeffs.push(parsed.value);
  }

  const xVal = parsePhysicsInput(rawX, 'x');
  if (!xVal.ok) return xVal;

  // Horner's method for P(x) and derivative P'(x)
  let value = 0;
  let deriv = 0;
  for (const coeff of coeffs) {
    deriv = deriv * xVal.value + value;
    value = value * xVal.value + coeff;
  }

  const degree = coeffs.length - 1;
  const terms: string[] = [];
  coeffs.forEach((c, idx) => {
    const power = degree - idx;
    if (c === 0 && coeffs.length > 1) return;
    const sign = terms.length === 0 ? (c < 0 ? '-' : '') : c < 0 ? ' - ' : ' + ';
    const absC = Math.abs(c);
    if (power === 0) {
      terms.push(`${sign}${formatPhysicsNumber(absC, precision)}`);
    } else if (power === 1) {
      terms.push(`${sign}${absC === 1 ? '' : formatPhysicsNumber(absC, precision)}x`);
    } else {
      terms.push(`${sign}${absC === 1 ? '' : formatPhysicsNumber(absC, precision)}x^${power}`);
    }
  });

  const polyLabel = terms.length > 0 ? terms.join('') : '0';

  return {
    ok: true,
    formula: `P(x) = ${polyLabel}`,
    substituted: `P(${formatPhysicsNumber(xVal.value, precision)})`,
    resultValue: value,
    formattedResult: formatPhysicsNumber(value, precision),
    unit: 'polynomial',
    extras: [
      { label: 'Degree', value: String(degree) },
      { label: "Derivative P'(x)", value: formatPhysicsNumber(deriv, precision) },
    ],
  };
}

function intGcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0 ? 1 : x;
}

function formatLinearFactor(m: number, n: number): string {
  const mPart = m === 1 ? 'x' : m === -1 ? '-x' : `${m}x`;
  if (n === 0) return mPart;
  return n > 0 ? `(${mPart} + ${n})` : `(${mPart} - ${Math.abs(n)})`;
}

export function factoriseQuadratic(
  rawA: string,
  rawB: string,
  rawC: string
): PhysicsOutcome {
  const aP = parsePhysicsInput(rawA, 'Integer a', { nonZero: true });
  if (!aP.ok) return aP;
  const bP = parsePhysicsInput(rawB, 'Integer b');
  if (!bP.ok) return bP;
  const cP = parsePhysicsInput(rawC, 'Integer c');
  if (!cP.ok) return cP;

  if (!Number.isInteger(aP.value) || !Number.isInteger(bP.value) || !Number.isInteger(cP.value)) {
    return { ok: false, error: 'Integer factorisation requires whole integer coefficients a, b, c.' };
  }

  let a = aP.value;
  let b = bP.value;
  let c = cP.value;

  const signFactor = a < 0 ? -1 : 1;
  a *= signFactor;
  b *= signFactor;
  c *= signFactor;

  const g = intGcd(intGcd(a, b), c);
  a /= g;
  b /= g;
  c /= g;

  const disc = b * b - 4 * a * c;
  if (disc < 0) {
    return {
      ok: true,
      formula: 'ax² + bx + c',
      substituted: `${aP.value}x² + ${bP.value}x + ${cP.value}`,
      resultValue: disc,
      formattedResult: 'Irreducible over ℝ (Δ < 0)',
      unit: 'factorisation',
      extras: [{ label: 'Discriminant (Δ)', value: String(disc) }],
    };
  }

  const sqrtD = Math.round(Math.sqrt(disc));
  if (sqrtD * sqrtD !== disc) {
    return {
      ok: true,
      formula: 'ax² + bx + c',
      substituted: `${aP.value}x² + ${bP.value}x + ${cP.value}`,
      resultValue: disc,
      formattedResult: 'Irreducible over ℤ (not factorable with integers)',
      unit: 'factorisation',
      extras: [{ label: 'Discriminant (Δ)', value: String(disc) }],
    };
  }

  // Roots are (-b ± sqrtD) / (2a) -> (q1*x - p1)
  const num1 = -b + sqrtD;
  const num2 = -b - sqrtD;
  const den = 2 * a;

  const g1 = intGcd(num1, den);
  const p1 = num1 / g1;
  const q1 = den / g1;

  const g2 = intGcd(num2, den);
  const p2 = num2 / g2;
  const q2 = den / g2;

  const common = signFactor * g;
  const prefix = common === 1 ? '' : common === -1 ? '-' : `${common}`;
  const factor1 = formatLinearFactor(q1, -p1);
  const factor2 = formatLinearFactor(q2, -p2);
  const factored =
    factor1 === factor2 ? `${prefix}${factor1}²` : `${prefix}${factor1}${factor2}`;

  return {
    ok: true,
    formula: 'ax² + bx + c = k(m₁x + n₁)(m₂x + n₂)',
    substituted: `${aP.value}x² + ${bP.value}x + ${cP.value}`,
    resultValue: disc,
    formattedResult: factored,
    unit: 'factorisation',
    extras: [{ label: 'Discriminant (Δ)', value: String(disc) }],
  };
}

// 2. Exponents & Logarithms
export function solveExponent(
  rawBase: string,
  rawExp: string,
  precision = 6
): PhysicsOutcome {
  const b = parsePhysicsInput(rawBase, 'Base');
  if (!b.ok) return b;
  const e = parsePhysicsInput(rawExp, 'Exponent');
  if (!e.ok) return e;

  if (b.value === 0 && e.value < 0) {
    return { ok: false, error: '0 raised to a negative exponent is undefined (division by zero).' };
  }
  const val = Math.pow(b.value, e.value);
  if (Number.isNaN(val)) {
    return { ok: false, error: 'Negative base with a fractional exponent is not real.' };
  }
  if (!Number.isFinite(val)) {
    return { ok: false, error: 'Exponent result exceeds finite range.' };
  }

  return {
    ok: true,
    formula: 'y = bˣ',
    substituted: `${formatPhysicsNumber(b.value, precision)}^(${formatPhysicsNumber(e.value, precision)})`,
    resultValue: val,
    formattedResult: formatPhysicsNumber(val, precision),
    unit: 'value',
  };
}

export function solveNthRoot(
  rawValue: string,
  rawDegree = '2',
  precision = 6
): PhysicsOutcome {
  const x = parsePhysicsInput(rawValue, 'Radicand (x)');
  if (!x.ok) return x;
  const n = parsePhysicsInput(rawDegree, 'Root degree (n)', { positiveOnly: true });
  if (!n.ok) return n;

  if (!Number.isInteger(n.value)) {
    return { ok: false, error: 'Root degree (n) must be a positive whole integer.' };
  }

  if (x.value < 0 && n.value % 2 === 0) {
    return { ok: false, error: `Even root (${n.value}th root) of a negative number is not real.` };
  }

  const val =
    n.value === 2
      ? Math.sqrt(x.value)
      : n.value === 3
        ? Math.cbrt(x.value)
        : x.value < 0
          ? -Math.pow(-x.value, 1 / n.value)
          : Math.pow(x.value, 1 / n.value);

  const formulaLabel = n.value === 2 ? '√x' : n.value === 3 ? '∛x' : `x^(1/${n.value})`;
  return {
    ok: true,
    formula: `y = ${formulaLabel}`,
    substituted: `${n.value === 2 ? '√' : n.value === 3 ? '∛' : `${n.value}√`}(${formatPhysicsNumber(x.value, precision)})`,
    resultValue: val,
    formattedResult: formatPhysicsNumber(val, precision),
    unit: 'root',
  };
}

export function solveLogarithm(
  mode: 'log10' | 'ln' | 'custom',
  rawX: string,
  rawBase = '2',
  precision = 6
): PhysicsOutcome {
  const x = parsePhysicsInput(rawX, 'Argument (x)', { positiveOnly: true });
  if (!x.ok) return x;

  if (mode === 'log10') {
    const val = Math.log10(x.value);
    return {
      ok: true,
      formula: 'y = log₁₀(x)',
      substituted: `log₁₀(${formatPhysicsNumber(x.value, precision)})`,
      resultValue: val,
      formattedResult: formatPhysicsNumber(val, precision),
      unit: 'log',
      extras: [{ label: 'ln(x)', value: formatPhysicsNumber(Math.log(x.value), precision) }],
    };
  }

  if (mode === 'ln') {
    const val = Math.log(x.value);
    return {
      ok: true,
      formula: 'y = ln(x)',
      substituted: `ln(${formatPhysicsNumber(x.value, precision)})`,
      resultValue: val,
      formattedResult: formatPhysicsNumber(val, precision),
      unit: 'ln',
      extras: [{ label: 'log₁₀(x)', value: formatPhysicsNumber(Math.log10(x.value), precision) }],
    };
  }

  const b = parsePhysicsInput(rawBase, 'Base (b)', { positiveOnly: true });
  if (!b.ok) return b;
  if (b.value === 1) {
    return { ok: false, error: 'Logarithm base cannot be 1.' };
  }
  const val = Math.log(x.value) / Math.log(b.value);
  return {
    ok: true,
    formula: 'log_b(x) = ln(x) / ln(b)',
    substituted: `log_${formatPhysicsNumber(b.value, precision)}(${formatPhysicsNumber(x.value, precision)})`,
    resultValue: val,
    formattedResult: formatPhysicsNumber(val, precision),
    unit: 'log',
    extras: [
      { label: 'log₁₀(x)', value: formatPhysicsNumber(Math.log10(x.value), precision) },
      { label: 'ln(x)', value: formatPhysicsNumber(Math.log(x.value), precision) },
    ],
  };
}

export type LogRuleType = 'product' | 'quotient' | 'power';

export function evaluateLogRule(
  rule: LogRuleType,
  rawBase: string,
  rawM: string,
  rawNOrK: string,
  precision = 6
): PhysicsOutcome {
  const b = parsePhysicsInput(rawBase, 'Base (b)', { positiveOnly: true });
  if (!b.ok) return b;
  if (b.value === 1) return { ok: false, error: 'Base (b) cannot be 1.' };

  const m = parsePhysicsInput(rawM, 'M', { positiveOnly: true });
  if (!m.ok) return m;

  const logBase = (v: number) => Math.log(v) / Math.log(b.value);

  if (rule === 'product') {
    const n = parsePhysicsInput(rawNOrK, 'N', { positiveOnly: true });
    if (!n.ok) return n;
    const lhs = logBase(m.value * n.value);
    const part1 = logBase(m.value);
    const part2 = logBase(n.value);
    return {
      ok: true,
      formula: 'log_b(M × N) = log_b(M) + log_b(N)',
      substituted: `log_${b.value}(${m.value} × ${n.value}) = ${formatPhysicsNumber(part1, precision)} + ${formatPhysicsNumber(part2, precision)}`,
      resultValue: lhs,
      formattedResult: formatPhysicsNumber(lhs, precision),
      unit: 'identity',
    };
  }

  if (rule === 'quotient') {
    const n = parsePhysicsInput(rawNOrK, 'N', { positiveOnly: true });
    if (!n.ok) return n;
    const lhs = logBase(m.value / n.value);
    const part1 = logBase(m.value);
    const part2 = logBase(n.value);
    return {
      ok: true,
      formula: 'log_b(M / N) = log_b(M) - log_b(N)',
      substituted: `log_${b.value}(${m.value} / ${n.value}) = ${formatPhysicsNumber(part1, precision)} - ${formatPhysicsNumber(part2, precision)}`,
      resultValue: lhs,
      formattedResult: formatPhysicsNumber(lhs, precision),
      unit: 'identity',
    };
  }

  const k = parsePhysicsInput(rawNOrK, 'Exponent k');
  if (!k.ok) return k;
  const val = k.value * logBase(m.value);
  return {
    ok: true,
    formula: 'log_b(M^k) = k · log_b(M)',
    substituted: `${k.value} × log_${b.value}(${m.value})`,
    resultValue: val,
    formattedResult: formatPhysicsNumber(val, precision),
    unit: 'identity',
  };
}

// 3. Sequence & Series (AP & GP)
export function solveArithmeticProgression(
  rawFirst: string,
  rawDiff: string,
  rawN: string,
  precision = 6
): PhysicsOutcome {
  const a1 = parsePhysicsInput(rawFirst, 'First term (a₁)');
  if (!a1.ok) return a1;
  const d = parsePhysicsInput(rawDiff, 'Common difference (d)');
  if (!d.ok) return d;
  const nP = parsePhysicsInput(rawN, 'Term index (n)', { positiveOnly: true });
  if (!nP.ok) return nP;
  if (!Number.isInteger(nP.value) || nP.value > 10_000) {
    return { ok: false, error: 'n must be a positive integer (1 to 10,000).' };
  }

  const n = nP.value;
  const nth = a1.value + (n - 1) * d.value;
  const sum = (n / 2) * (2 * a1.value + (n - 1) * d.value);
  const previewCount = Math.min(n, 5);
  const preview = Array.from({ length: previewCount }, (_, i) =>
    formatPhysicsNumber(a1.value + i * d.value, precision)
  ).join(', ');

  return {
    ok: true,
    formula: 'aₙ = a₁ + (n - 1)d,   Sₙ = (n/2)[2a₁ + (n - 1)d]',
    substituted: `a₁=${a1.value}, d=${d.value}, n=${n}`,
    resultValue: nth,
    formattedResult: `a_${n} = ${formatPhysicsNumber(nth, precision)}`,
    unit: 'AP',
    extras: [
      { label: `Sum S_${n}`, value: formatPhysicsNumber(sum, precision) },
      { label: 'First Terms', value: `${preview}${n > 5 ? ', …' : ''}` },
    ],
  };
}

export function solveGeometricProgression(
  rawFirst: string,
  rawRatio: string,
  rawN: string,
  precision = 6
): PhysicsOutcome {
  const a1 = parsePhysicsInput(rawFirst, 'First term (a₁)');
  if (!a1.ok) return a1;
  const r = parsePhysicsInput(rawRatio, 'Common ratio (r)');
  if (!r.ok) return r;
  const nP = parsePhysicsInput(rawN, 'Term index (n)', { positiveOnly: true });
  if (!nP.ok) return nP;
  if (!Number.isInteger(nP.value) || nP.value > 1000) {
    return { ok: false, error: 'n must be a positive integer (1 to 1,000).' };
  }

  const n = nP.value;
  const nth = a1.value * Math.pow(r.value, n - 1);
  if (!Number.isFinite(nth)) {
    return { ok: false, error: 'Geometric term exceeds finite numeric range.' };
  }

  const sum =
    r.value === 1
      ? n * a1.value
      : (a1.value * (Math.pow(r.value, n) - 1)) / (r.value - 1);

  const previewCount = Math.min(n, 5);
  const preview = Array.from({ length: previewCount }, (_, i) =>
    formatPhysicsNumber(a1.value * Math.pow(r.value, i), precision)
  ).join(', ');

  const extras: { label: string; value: string }[] = [
    { label: `Sum S_${n}`, value: Number.isFinite(sum) ? formatPhysicsNumber(sum, precision) : 'Out of range' },
    { label: 'First Terms', value: `${preview}${n > 5 ? ', …' : ''}` },
  ];

  if (Math.abs(r.value) < 1) {
    extras.push({
      label: 'Infinite Sum (S_∞)',
      value: formatPhysicsNumber(a1.value / (1 - r.value), precision),
    });
  }

  return {
    ok: true,
    formula: 'aₙ = a₁·r^(n-1),   Sₙ = a₁(rⁿ - 1)/(r - 1)',
    substituted: `a₁=${a1.value}, r=${r.value}, n=${n}`,
    resultValue: nth,
    formattedResult: `a_${n} = ${formatPhysicsNumber(nth, precision)}`,
    unit: 'GP',
    extras,
  };
}

// 4. Number Theory: Divisibility Check
export function checkDivisibility(rawDividend: string, rawDivisor: string): PhysicsOutcome {
  const a = parsePhysicsInput(rawDividend, 'Dividend (A)');
  if (!a.ok) return a;
  const b = parsePhysicsInput(rawDivisor, 'Divisor (B)', { nonZero: true });
  if (!b.ok) return b;

  if (!Number.isInteger(a.value) || !Number.isInteger(b.value)) {
    return { ok: false, error: 'Divisibility check requires whole integers.' };
  }

  const rem = a.value % b.value;
  const quotient = Math.trunc(a.value / b.value);
  const divisible = rem === 0;

  return {
    ok: true,
    formula: 'A = B × q + r',
    substituted: `${a.value} = ${b.value} × ${quotient} + ${rem}`,
    resultValue: divisible ? 1 : 0,
    formattedResult: divisible ? 'Divisible (r = 0)' : `Not Divisible (r = ${rem})`,
    unit: 'number-theory',
    extras: [
      { label: 'Quotient (q)', value: String(quotient) },
      { label: 'Remainder (r)', value: String(rem) },
    ],
  };
}

// 5. Matrices (2×2 and 3×3)
export type MatrixSize = 2 | 3;
export type MatrixOperation = 'add' | 'subtract' | 'multiply' | 'determinant' | 'inverse';

export type MatrixOutcome =
  | {
      ok: true;
      formula: string;
      scalarResult?: string;
      matrixResult?: string[][];
      summaryText: string;
    }
  | { ok: false; error: string };

function parseMatrixGrid(
  rawGrid: string[][],
  size: MatrixSize,
  name: string
): { ok: true; matrix: number[][] } | { ok: false; error: string } {
  const matrix: number[][] = [];
  for (let r = 0; r < size; r += 1) {
    const row: number[] = [];
    for (let c = 0; c < size; c += 1) {
      const cell = rawGrid[r]?.[c] ?? '';
      const parsed = parsePhysicsInput(cell, `${name}[${r + 1},${c + 1}]`);
      if (!parsed.ok) return parsed;
      row.push(parsed.value);
    }
    matrix.push(row);
  }
  return { ok: true, matrix };
}

function determinant(m: number[][]): number {
  if (m.length === 2) {
    return m[0][0] * m[1][1] - m[0][1] * m[1][0];
  }
  return (
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  );
}

function inverseMatrix(m: number[][]): number[][] | null {
  const det = determinant(m);
  if (Math.abs(det) < 1e-12) {
    return null;
  }

  if (m.length === 2) {
    return [
      [m[1][1] / det, -m[0][1] / det],
      [-m[1][0] / det, m[0][0] / det],
    ];
  }

  const cofactors: number[][] = Array.from({ length: 3 }, () => [0, 0, 0]);
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const sub: number[][] = [];
      for (let sr = 0; sr < 3; sr += 1) {
        if (sr === r) continue;
        const row: number[] = [];
        for (let sc = 0; sc < 3; sc += 1) {
          if (sc === c) continue;
          row.push(m[sr][sc]);
        }
        sub.push(row);
      }
      const minor = sub[0][0] * sub[1][1] - sub[0][1] * sub[1][0];
      cofactors[r][c] = ((r + c) % 2 === 0 ? 1 : -1) * minor;
    }
  }

  // Adjugate is transpose of cofactor matrix
  return Array.from({ length: 3 }, (_, r) =>
    Array.from({ length: 3 }, (_, c) => cofactors[c][r] / det)
  );
}

export function solveMatrixOperation(
  size: MatrixSize,
  op: MatrixOperation,
  rawA: string[][],
  rawB: string[][],
  precision = 4
): MatrixOutcome {
  const parsedA = parseMatrixGrid(rawA, size, 'A');
  if (!parsedA.ok) return parsedA;
  const A = parsedA.matrix;

  const formatMatrix = (m: number[][]) =>
    m.map((row) => row.map((v) => formatPhysicsNumber(v, precision)));

  if (op === 'determinant') {
    const det = determinant(A);
    const fmt = formatPhysicsNumber(det, precision);
    return {
      ok: true,
      formula: size === 2 ? 'det(A) = a₁₁a₂₂ - a₁₂a₂₁' : 'det(A) = cofactor expansion (3×3)',
      scalarResult: fmt,
      summaryText: `det(A) = ${fmt}`,
    };
  }

  if (op === 'inverse') {
    const inv = inverseMatrix(A);
    if (!inv) {
      return { ok: false, error: 'Matrix A is singular (det = 0); inverse does not exist.' };
    }
    const formatted = formatMatrix(inv);
    return {
      ok: true,
      formula: 'A⁻¹ = adj(A) / det(A)',
      matrixResult: formatted,
      summaryText: formatted.map((r) => `[${r.join(', ')}]`).join(' '),
    };
  }

  const parsedB = parseMatrixGrid(rawB, size, 'B');
  if (!parsedB.ok) return parsedB;
  const B = parsedB.matrix;

  if (op === 'add' || op === 'subtract') {
    const sign = op === 'add' ? 1 : -1;
    const out = A.map((row, r) => row.map((val, c) => val + sign * B[r][c]));
    const formatted = formatMatrix(out);
    return {
      ok: true,
      formula: op === 'add' ? 'C = A + B' : 'C = A - B',
      matrixResult: formatted,
      summaryText: formatted.map((r) => `[${r.join(', ')}]`).join(' '),
    };
  }

  const product: number[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => 0)
  );
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      let sum = 0;
      for (let k = 0; k < size; k += 1) {
        sum += A[r][k] * B[k][c];
      }
      product[r][c] = sum;
    }
  }
  const formatted = formatMatrix(product);
  return {
    ok: true,
    formula: 'Cᵢⱼ = Σ Aᵢₖ · Bₖⱼ',
    matrixResult: formatted,
    summaryText: formatted.map((r) => `[${r.join(', ')}]`).join(' '),
  };
}
