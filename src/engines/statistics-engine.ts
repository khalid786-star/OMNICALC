import { formatPhysicsNumber, parsePhysicsInput, type PhysicsOutcome } from './physics-engine';

export interface FrequencyRow {
  value: number;
  count: number;
  relativePct: number;
}

export type DescriptiveStatsOutcome =
  | {
      ok: true;
      count: number;
      sum: number;
      min: number;
      max: number;
      range: number;
      mean: number;
      median: number;
      modes: number[];
      modeLabel: string;
      populationVariance: number;
      sampleVariance: number | null;
      populationStdDev: number;
      sampleStdDev: number | null;
      q1: number;
      q2: number;
      q3: number;
      iqr: number;
      sortedAsc: number[];
      sortedDesc: number[];
      frequencyTable: FrequencyRow[];
      steps: string[];
    }
  | { ok: false; error: string };

export interface GroupedIntervalInput {
  lower: string;
  upper: string;
  frequency: string;
}

export function parseNumericDataset(
  raw: string,
): { ok: true; values: number[] } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: 'Enter at least one number (comma or space separated).' };
  }
  const tokens = trimmed
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);

  if (tokens.length === 0) {
    return { ok: false, error: 'Enter at least one valid number.' };
  }

  const values: number[] = [];
  for (const token of tokens) {
    const num = Number(token);
    if (!Number.isFinite(num)) {
      return { ok: false, error: `Invalid numeric value: "${token}".` };
    }
    values.push(num);
  }
  return { ok: true, values };
}

function medianOfSorted(sorted: number[]): number {
  const n = sorted.length;
  if (n === 0) return 0;
  const mid = Math.floor(n / 2);
  if (n % 2 === 1) {
    return sorted[mid];
  }
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

export function computeDescriptiveStats(raw: string): DescriptiveStatsOutcome {
  const parsed = parseNumericDataset(raw);
  if (!parsed.ok) return parsed;

  const values = parsed.values;
  const n = values.length;
  const sortedAsc = [...values].sort((a, b) => a - b);
  const sortedDesc = [...sortedAsc].reverse();

  const sum = values.reduce((acc, v) => acc + v, 0);
  const mean = sum / n;
  const min = sortedAsc[0];
  const max = sortedAsc[n - 1];
  const range = max - min;
  const median = medianOfSorted(sortedAsc);

  // Frequency map preserving numeric ordering via sortedAsc
  const freqMap = new Map<number, number>();
  for (const v of sortedAsc) {
    const norm = Object.is(v, -0) ? 0 : v;
    freqMap.set(norm, (freqMap.get(norm) ?? 0) + 1);
  }

  const frequencyTable: FrequencyRow[] = [];
  let maxFreq = 0;
  for (const [value, count] of freqMap.entries()) {
    if (count > maxFreq) maxFreq = count;
    frequencyTable.push({
      value,
      count,
      relativePct: (count / n) * 100,
    });
  }

  const candidateModes = frequencyTable
    .filter((row) => row.count === maxFreq)
    .map((row) => row.value);

  let modes: number[];
  let modeLabel: string;
  if (maxFreq === 1 || (frequencyTable.length > 1 && candidateModes.length === frequencyTable.length)) {
    modes = [];
    modeLabel = 'No mode (all distinct values appear equally)';
  } else {
    modes = candidateModes;
    modeLabel =
      modes.length === 1
        ? `${formatPhysicsNumber(modes[0], 6)} (${maxFreq}×)`
        : `${modes.map((m) => formatPhysicsNumber(m, 6)).join(', ')} (${maxFreq}× each)`;
  }

  const sqDiffSum = values.reduce((acc, v) => acc + (v - mean) ** 2, 0);
  const populationVariance = sqDiffSum / n;
  const populationStdDev = Math.sqrt(populationVariance);
  const sampleVariance = n >= 2 ? sqDiffSum / (n - 1) : null;
  const sampleStdDev = sampleVariance !== null ? Math.sqrt(sampleVariance) : null;

  // Quartiles via Tukey split around median
  let q1: number;
  const q2 = median;
  let q3: number;
  if (n === 1) {
    q1 = sortedAsc[0];
    q3 = sortedAsc[0];
  } else {
    const mid = Math.floor(n / 2);
    const lowerHalf = sortedAsc.slice(0, mid);
    const upperHalf = n % 2 === 0 ? sortedAsc.slice(mid) : sortedAsc.slice(mid + 1);
    q1 = medianOfSorted(lowerHalf);
    q3 = medianOfSorted(upperHalf);
  }
  const iqr = q3 - q1;

  const steps = [
    `Count n = ${n}, Sum Σx = ${formatPhysicsNumber(sum, 6)}`,
    `Mean x̄ = Σx / n = ${formatPhysicsNumber(sum, 6)} / ${n} = ${formatPhysicsNumber(mean, 6)}`,
    `Median (Q2) = ${formatPhysicsNumber(median, 6)}; Q1 = ${formatPhysicsNumber(q1, 6)}, Q3 = ${formatPhysicsNumber(q3, 6)}, IQR = ${formatPhysicsNumber(iqr, 6)}`,
    `Σ(x − x̄)² = ${formatPhysicsNumber(sqDiffSum, 6)} → σ² = ${formatPhysicsNumber(populationVariance, 6)}${
      sampleVariance !== null ? `, s² = ${formatPhysicsNumber(sampleVariance, 6)}` : ''
    }`,
  ];

  return {
    ok: true,
    count: n,
    sum,
    min,
    max,
    range,
    mean,
    median,
    modes,
    modeLabel,
    populationVariance,
    sampleVariance,
    populationStdDev,
    sampleStdDev,
    q1,
    q2,
    q3,
    iqr,
    sortedAsc,
    sortedDesc,
    frequencyTable,
    steps,
  };
}

export function computeGroupedDataMean(intervals: GroupedIntervalInput[]): PhysicsOutcome {
  if (intervals.length === 0) {
    return { ok: false, error: 'Add at least one class interval.' };
  }

  let totalFreq = 0;
  let sumFx = 0;
  const detailRows: { label: string; value: string }[] = [];

  for (let i = 0; i < intervals.length; i += 1) {
    const row = intervals[i];
    const lower = parsePhysicsInput(row.lower, `Interval ${i + 1} lower bound`);
    if (!lower.ok) return lower;
    const upper = parsePhysicsInput(row.upper, `Interval ${i + 1} upper bound`);
    if (!upper.ok) return upper;
    const freq = parsePhysicsInput(row.frequency, `Interval ${i + 1} frequency`);
    if (!freq.ok) return freq;

    if (upper.value < lower.value) {
      return { ok: false, error: `Interval ${i + 1}: upper bound must be ≥ lower bound.` };
    }
    if (freq.value < 0) {
      return { ok: false, error: `Interval ${i + 1}: frequency cannot be negative.` };
    }

    const midpoint = (lower.value + upper.value) / 2;
    const fx = midpoint * freq.value;
    totalFreq += freq.value;
    sumFx += fx;
    detailRows.push({
      label: `[${formatPhysicsNumber(lower.value, 4)} – ${formatPhysicsNumber(upper.value, 4)}]`,
      value: `xᵢ=${formatPhysicsNumber(midpoint, 4)}, f=${formatPhysicsNumber(freq.value, 4)}, f·x=${formatPhysicsNumber(fx, 4)}`,
    });
  }

  if (totalFreq <= 0) {
    return { ok: false, error: 'Total frequency (Σf) must be greater than 0.' };
  }

  const mean = sumFx / totalFreq;
  return {
    ok: true,
    formula: 'x̄ = Σ(f · xᵢ) / Σf',
    substituted: `${formatPhysicsNumber(sumFx, 6)} / ${formatPhysicsNumber(totalFreq, 6)}`,
    resultValue: mean,
    formattedResult: formatPhysicsNumber(mean, 6),
    unit: '',
    extras: [
      { label: 'Total Frequency (Σf)', value: formatPhysicsNumber(totalFreq, 6) },
      { label: 'Weighted Sum Σ(f · xᵢ)', value: formatPhysicsNumber(sumFx, 6) },
      ...detailRows,
    ],
  };
}

// ============================================================================
// MODULE 2: PROBABILITY & COMBINATORICS
// ============================================================================

export function calculateBasicProbability(rawFavorable: string, rawTotal: string): PhysicsOutcome {
  const fav = parsePhysicsInput(rawFavorable, 'Favorable outcomes');
  if (!fav.ok) return fav;
  const tot = parsePhysicsInput(rawTotal, 'Total outcomes');
  if (!tot.ok) return tot;

  if (fav.value < 0 || tot.value <= 0) {
    return { ok: false, error: 'Favorable must be ≥ 0 and total outcomes must be > 0.' };
  }
  if (fav.value > tot.value) {
    return { ok: false, error: 'Favorable outcomes cannot exceed total outcomes.' };
  }

  const p = fav.value / tot.value;
  const complement = 1 - p;
  return {
    ok: true,
    formula: 'P(A) = n(A) / n(S)',
    substituted: `${formatPhysicsNumber(fav.value, 6)} / ${formatPhysicsNumber(tot.value, 6)}`,
    resultValue: p,
    formattedResult: formatPhysicsNumber(p, 6),
    unit: '',
    extras: [
      { label: 'Percentage P(A)', value: `${formatPhysicsNumber(p * 100, 4)}%` },
      { label: "Complement P(A') = 1 − P(A)", value: formatPhysicsNumber(complement, 6) },
      { label: "Complement % P(A')", value: `${formatPhysicsNumber(complement * 100, 4)}%` },
    ],
  };
}

const MAX_COMBINATORIC_N = 500;

function formatBigIntResult(val: bigint): string {
  const s = val.toString();
  if (s.length <= 20) return s;
  const lead = `${s[0]}.${s.slice(1, 7)}`;
  return `${lead}e+${s.length - 1}`;
}

export function bigintFactorial(n: number): bigint {
  let res = 1n;
  for (let i = 2n; i <= BigInt(n); i += 1n) {
    res *= i;
  }
  return res;
}

export function bigintPermutations(n: number, r: number): bigint {
  let res = 1n;
  for (let i = 0; i < r; i += 1) {
    res *= BigInt(n - i);
  }
  return res;
}

export function bigintCombinations(n: number, r: number): bigint {
  const k = Math.min(r, n - r);
  let res = 1n;
  for (let i = 1; i <= k; i += 1) {
    res = (res * BigInt(n - k + i)) / BigInt(i);
  }
  return res;
}

export function calculateCombinatorics(
  mode: 'factorial' | 'nPr' | 'nCr',
  rawN: string,
  rawR = '0',
): PhysicsOutcome {
  const nRes = parsePhysicsInput(rawN, 'n');
  if (!nRes.ok) return nRes;
  if (!Number.isInteger(nRes.value) || nRes.value < 0) {
    return { ok: false, error: 'n must be a non-negative integer.' };
  }
  if (nRes.value > MAX_COMBINATORIC_N) {
    return {
      ok: false,
      error: `n must be ≤ ${MAX_COMBINATORIC_N} to avoid excessive integer size.`,
    };
  }
  const n = nRes.value;

  if (mode === 'factorial') {
    const big = bigintFactorial(n);
    const numApprox = Number(big);
    return {
      ok: true,
      formula: 'n!',
      substituted: `${n}!`,
      resultValue: Number.isFinite(numApprox) ? numApprox : Number.MAX_VALUE,
      formattedResult: formatBigIntResult(big),
      unit: '',
      extras: [
        { label: 'Digit Count', value: `${big.toString().length} digits` },
        ...(big.toString().length > 20 && big.toString().length <= 60
          ? [{ label: 'Exact Value', value: big.toString() }]
          : []),
      ],
    };
  }

  const rRes = parsePhysicsInput(rawR, 'r');
  if (!rRes.ok) return rRes;
  if (!Number.isInteger(rRes.value) || rRes.value < 0) {
    return { ok: false, error: 'r must be a non-negative integer.' };
  }
  const r = rRes.value;
  if (r > n) {
    return { ok: false, error: 'r cannot be greater than n (must satisfy 0 ≤ r ≤ n).' };
  }

  if (mode === 'nPr') {
    const big = bigintPermutations(n, r);
    const numApprox = Number(big);
    return {
      ok: true,
      formula: 'nPr = n! / (n − r)!',
      substituted: `${n}! / (${n} − ${r})! = ${n}P${r}`,
      resultValue: Number.isFinite(numApprox) ? numApprox : Number.MAX_VALUE,
      formattedResult: formatBigIntResult(big),
      unit: '',
      extras: [{ label: 'Digit Count', value: `${big.toString().length} digits` }],
    };
  }

  const big = bigintCombinations(n, r);
  const numApprox = Number(big);
  return {
    ok: true,
    formula: 'nCr = n! / (r! · (n − r)!)',
    substituted: `${n}! / (${r}! · (${n} − ${r})!) = C(${n}, ${r})`,
    resultValue: Number.isFinite(numApprox) ? numApprox : Number.MAX_VALUE,
    formattedResult: formatBigIntResult(big),
    unit: '',
    extras: [{ label: 'Digit Count', value: `${big.toString().length} digits` }],
  };
}

export function calculateIndependentProbability(rawPA: string, rawPB: string): PhysicsOutcome {
  const pA = parsePhysicsInput(rawPA, 'P(A)');
  if (!pA.ok) return pA;
  const pB = parsePhysicsInput(rawPB, 'P(B)');
  if (!pB.ok) return pB;

  if (pA.value < 0 || pA.value > 1 || pB.value < 0 || pB.value > 1) {
    return { ok: false, error: 'Probabilities P(A) and P(B) must be between 0 and 1.' };
  }

  const pBoth = pA.value * pB.value;
  const pEither = pA.value + pB.value - pBoth;
  const pNeither = (1 - pA.value) * (1 - pB.value);

  return {
    ok: true,
    formula: 'P(A ∩ B) = P(A) · P(B)',
    substituted: `${formatPhysicsNumber(pA.value, 6)} × ${formatPhysicsNumber(pB.value, 6)}`,
    resultValue: pBoth,
    formattedResult: formatPhysicsNumber(pBoth, 6),
    unit: '',
    extras: [
      { label: 'Both occur P(A ∩ B)', value: `${formatPhysicsNumber(pBoth * 100, 4)}%` },
      { label: 'At least one P(A ∪ B)', value: formatPhysicsNumber(pEither, 6) },
      { label: "Neither occurs P(A' ∩ B')", value: formatPhysicsNumber(pNeither, 6) },
    ],
  };
}

export function calculateConditionalProbability(
  rawPIntersection: string,
  rawPGiven: string,
): PhysicsOutcome {
  const pAB = parsePhysicsInput(rawPIntersection, 'P(A ∩ B)');
  if (!pAB.ok) return pAB;
  const pB = parsePhysicsInput(rawPGiven, 'P(B)');
  if (!pB.ok) return pB;

  if (pAB.value < 0 || pAB.value > 1 || pB.value <= 0 || pB.value > 1) {
    return {
      ok: false,
      error: 'P(A ∩ B) must be in [0, 1] and given probability P(B) must be in (0, 1].',
    };
  }
  if (pAB.value > pB.value) {
    return { ok: false, error: 'Joint probability P(A ∩ B) cannot exceed P(B).' };
  }

  const pAGivenB = pAB.value / pB.value;
  return {
    ok: true,
    formula: 'P(A | B) = P(A ∩ B) / P(B)',
    substituted: `${formatPhysicsNumber(pAB.value, 6)} / ${formatPhysicsNumber(pB.value, 6)}`,
    resultValue: pAGivenB,
    formattedResult: formatPhysicsNumber(pAGivenB, 6),
    unit: '',
    extras: [
      { label: 'Percentage', value: `${formatPhysicsNumber(pAGivenB * 100, 4)}%` },
      { label: "Complement P(A' | B)", value: formatPhysicsNumber(1 - pAGivenB, 6) },
    ],
  };
}

// ============================================================================
// MODULE 3: DISTRIBUTIONS (BINOMIAL, NORMAL PDF/CDF, Z-SCORE)
// ============================================================================

function logFactorial(n: number): number {
  let s = 0;
  for (let i = 2; i <= n; i += 1) {
    s += Math.log(i);
  }
  return s;
}

function binomialPmf(n: number, k: number, p: number): number {
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;
  const logCoeff = logFactorial(n) - logFactorial(k) - logFactorial(n - k);
  const logProb = logCoeff + k * Math.log(p) + (n - k) * Math.log(1 - p);
  return Math.exp(logProb);
}

export function calculateBinomialProbability(
  rawN: string,
  rawK: string,
  rawP: string,
): PhysicsOutcome {
  const nRes = parsePhysicsInput(rawN, 'Trials (n)');
  if (!nRes.ok) return nRes;
  const kRes = parsePhysicsInput(rawK, 'Successes (k)');
  if (!kRes.ok) return kRes;
  const pRes = parsePhysicsInput(rawP, 'Probability (p)');
  if (!pRes.ok) return pRes;

  const n = nRes.value;
  const k = kRes.value;
  const p = pRes.value;

  if (!Number.isInteger(n) || n < 1 || n > 10000) {
    return { ok: false, error: 'Number of trials n must be an integer between 1 and 10,000.' };
  }
  if (!Number.isInteger(k) || k < 0 || k > n) {
    return { ok: false, error: 'Successes k must be an integer satisfying 0 ≤ k ≤ n.' };
  }
  if (p < 0 || p > 1) {
    return { ok: false, error: 'Success probability p must be between 0 and 1.' };
  }

  const exact = binomialPmf(n, k, p);
  let cdfLe = 0;
  for (let i = 0; i <= k; i += 1) {
    cdfLe += binomialPmf(n, i, p);
  }
  cdfLe = Math.min(1, cdfLe);
  const cdfGe = Math.min(1, Math.max(0, 1 - cdfLe + exact));
  const mean = n * p;
  const stdDev = Math.sqrt(n * p * (1 - p));

  return {
    ok: true,
    formula: 'P(X = k) = C(n, k) · pᵏ · (1 − p)ⁿ⁻ᵏ',
    substituted: `C(${n}, ${k}) · ${formatPhysicsNumber(p, 4)}^${k} · ${formatPhysicsNumber(1 - p, 4)}^${n - k}`,
    resultValue: exact,
    formattedResult: formatPhysicsNumber(exact, 6),
    unit: '',
    extras: [
      { label: 'P(X = k) %', value: `${formatPhysicsNumber(exact * 100, 4)}%` },
      { label: `Cumulative P(X ≤ ${k})`, value: formatPhysicsNumber(cdfLe, 6) },
      { label: `Upper Tail P(X ≥ ${k})`, value: formatPhysicsNumber(cdfGe, 6) },
      { label: 'Mean μ = n·p', value: formatPhysicsNumber(mean, 4) },
      { label: 'Std Dev σ = √(np(1−p))', value: formatPhysicsNumber(stdDev, 4) },
    ],
  };
}

/**
 * High-accuracy erf(x) approximation (Abramowitz & Stegun 7.1.26, max error < 1.5e-7).
 */
export function erfApprox(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const t = 1 / (1 + p * ax);
  const poly = (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t);
  const y = 1 - poly * Math.exp(-ax * ax);
  return sign * y;
}

export function standardNormalPdf(z: number): number {
  return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
}

export function standardNormalCdf(z: number): number {
  return 0.5 * (1 + erfApprox(z / Math.SQRT2));
}

export function interpretZScore(z: number): string {
  const absZ = Math.abs(z);
  const dir = z > 1e-12 ? 'above' : z < -1e-12 ? 'below' : 'at';
  if (absZ < 1e-9) {
    return 'At the mean (0σ deviation, 50th percentile)';
  }
  if (absZ <= 1) {
    return `Typical range: ${formatPhysicsNumber(absZ, 3)}σ ${dir} mean (within ±1σ ~68.27% band)`;
  }
  if (absZ <= 2) {
    return `Moderate deviation: ${formatPhysicsNumber(absZ, 3)}σ ${dir} mean (between 1σ and 2σ)`;
  }
  if (absZ <= 3) {
    return `Unusual value: ${formatPhysicsNumber(absZ, 3)}σ ${dir} mean (between 2σ and 3σ)`;
  }
  return `Extreme outlier: ${formatPhysicsNumber(absZ, 3)}σ ${dir} mean (beyond ±3σ)`;
}

export function calculateNormalDistribution(
  rawX: string,
  rawMean: string,
  rawStdDev: string,
): PhysicsOutcome {
  const xRes = parsePhysicsInput(rawX, 'Value (x)');
  if (!xRes.ok) return xRes;
  const muRes = parsePhysicsInput(rawMean, 'Mean (μ)');
  if (!muRes.ok) return muRes;
  const sigmaRes = parsePhysicsInput(rawStdDev, 'Standard deviation (σ)');
  if (!sigmaRes.ok) return sigmaRes;

  if (sigmaRes.value <= 0) {
    return { ok: false, error: 'Standard deviation (σ) must be greater than 0.' };
  }

  const x = xRes.value;
  const mu = muRes.value;
  const sigma = sigmaRes.value;
  const z = (x - mu) / sigma;
  const pdf = standardNormalPdf(z) / sigma;
  const cdf = standardNormalCdf(z);
  const upperTail = 1 - cdf;

  return {
    ok: true,
    formula: 'Φ(z) = P(X ≤ x), f(x) = (1 / σ√(2π)) · e^(-z²/2)',
    substituted: `z = (${formatPhysicsNumber(x, 4)} − ${formatPhysicsNumber(mu, 4)}) / ${formatPhysicsNumber(sigma, 4)} = ${formatPhysicsNumber(z, 6)}`,
    resultValue: cdf,
    formattedResult: formatPhysicsNumber(cdf, 6),
    unit: '',
    extras: [
      { label: 'CDF P(X ≤ x)', value: `${formatPhysicsNumber(cdf * 100, 4)}%` },
      { label: 'Upper Tail P(X > x)', value: formatPhysicsNumber(upperTail, 6) },
      { label: 'PDF Density f(x)', value: formatPhysicsNumber(pdf, 6) },
      { label: 'Z-Score', value: formatPhysicsNumber(z, 6) },
      { label: 'Interpretation', value: interpretZScore(z) },
    ],
  };
}

export function calculateZScore(
  rawX: string,
  rawMean: string,
  rawStdDev: string,
): PhysicsOutcome {
  const xRes = parsePhysicsInput(rawX, 'Observed value (x)');
  if (!xRes.ok) return xRes;
  const muRes = parsePhysicsInput(rawMean, 'Mean (μ)');
  if (!muRes.ok) return muRes;
  const sigmaRes = parsePhysicsInput(rawStdDev, 'Standard deviation (σ)');
  if (!sigmaRes.ok) return sigmaRes;

  if (sigmaRes.value <= 0) {
    return { ok: false, error: 'Standard deviation (σ) must be greater than 0.' };
  }

  const z = (xRes.value - muRes.value) / sigmaRes.value;
  const cdf = standardNormalCdf(z);
  return {
    ok: true,
    formula: 'z = (x − μ) / σ',
    substituted: `(${formatPhysicsNumber(xRes.value, 6)} − ${formatPhysicsNumber(muRes.value, 6)}) / ${formatPhysicsNumber(sigmaRes.value, 6)}`,
    resultValue: z,
    formattedResult: formatPhysicsNumber(z, 6),
    unit: 'σ',
    extras: [
      { label: 'Percentile P(Z ≤ z)', value: `${formatPhysicsNumber(cdf * 100, 4)}%` },
      { label: 'Upper Tail P(Z > z)', value: `${formatPhysicsNumber((1 - cdf) * 100, 4)}%` },
      { label: 'Interpretation', value: interpretZScore(z) },
    ],
  };
}
