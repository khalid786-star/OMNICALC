import {
  calculateBirthday,
  calculateDateAge,
  formatYmd,
  getDayOfWeekName,
  getDaysInMonth,
  isLeapYear,
  parseYmd,
  todayYmd,
  ymdToUtcMs,
} from './date-time-engine';

function formatCalculatedNumber(value: number, decimalPrecision = 6): string {
  const clamped = Math.max(0, Math.min(12, Math.floor(decimalPrecision)));
  if (!Number.isFinite(value)) return 'Undefined';
  const normalized = Object.is(value, -0) || Math.abs(value) < 1e-14 ? 0 : value;
  const fixed = normalized.toFixed(clamped);
  const trimmed = fixed.includes('.') ? fixed.replace(/\.?0+$/, '') : fixed;
  return trimmed === '-0' ? '0' : trimmed;
}

export type SpecialOutcome<T> = { ok: true; data: T } | { ok: false; error: string };

function parseFiniteNumber(raw: string, label: string): { ok: true; value: number } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: `Enter a value for ${label}.` };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    return { ok: false, error: `${label} must be a valid number.` };
  }
  return { ok: true, value: num };
}

function parseIntegerBigInt(raw: string, label: string): { ok: true; value: bigint } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: `Enter an integer for ${label}.` };
  }
  if (!/^[+-]?[0-9]+$/.test(trimmed)) {
    return { ok: false, error: `${label} must be a valid whole integer.` };
  }
  try {
    return { ok: true, value: BigInt(trimmed) };
  } catch {
    return { ok: false, error: `${label} is out of integer range.` };
  }
}

// 1. Percentage Calculator
export type PercentageMode =
  | 'percentOf'
  | 'whatPercent'
  | 'percentChange'
  | 'originalValue'
  | 'percentDifference';

export type OriginalValueBasis = 'partOfTotal' | 'afterIncrease' | 'afterDecrease';

export interface PercentageResult {
  mode: PercentageMode;
  summary: string;
  formattedValue: string;
  detail: string;
}

export function calculatePercentage(
  mode: PercentageMode,
  rawA: string,
  rawB: string,
  precision = 6,
  originalBasis: OriginalValueBasis = 'partOfTotal'
): SpecialOutcome<PercentageResult> {
  const a = parseFiniteNumber(rawA, 'Value A');
  if (!a.ok) return a;
  const b = parseFiniteNumber(rawB, 'Value B');
  if (!b.ok) return b;

  if (mode === 'percentOf') {
    const val = (a.value / 100) * b.value;
    const formatted = formatCalculatedNumber(val, precision);
    return {
      ok: true,
      data: {
        mode,
        formattedValue: formatted,
        summary: `${formatCalculatedNumber(a.value, precision)}% of ${formatCalculatedNumber(b.value, precision)} = ${formatted}`,
        detail: `Formula: (P ÷ 100) × Y = (${a.value} ÷ 100) × ${b.value} = ${formatted}`,
      },
    };
  }

  if (mode === 'whatPercent') {
    if (b.value === 0) {
      return { ok: false, error: 'Total value (B) cannot be zero.' };
    }
    const val = (a.value / b.value) * 100;
    const formatted = `${formatCalculatedNumber(val, precision)}%`;
    return {
      ok: true,
      data: {
        mode,
        formattedValue: formatted,
        summary: `${formatCalculatedNumber(a.value, precision)} is ${formatted} of ${formatCalculatedNumber(b.value, precision)}`,
        detail: `Formula: (X ÷ Y) × 100 = (${a.value} ÷ ${b.value}) × 100 = ${formatted}`,
      },
    };
  }

  if (mode === 'percentChange') {
    if (a.value === 0) {
      return { ok: false, error: 'Starting value (A) cannot be zero for % change.' };
    }
    const change = ((b.value - a.value) / Math.abs(a.value)) * 100;
    const formatted = `${change > 0 ? '+' : ''}${formatCalculatedNumber(change, precision)}%`;
    const direction = change > 0 ? 'increase' : change < 0 ? 'decrease' : 'no change';
    return {
      ok: true,
      data: {
        mode,
        formattedValue: formatted,
        summary: `${formatted} (${direction})`,
        detail: `Formula: ((${b.value} − ${a.value}) ÷ |${a.value}|) × 100 = ${formatted}`,
      },
    };
  }

  if (mode === 'originalValue') {
    // a = known percentage P, b = resulting/part value Y
    if (originalBasis === 'partOfTotal') {
      if (a.value === 0) {
        return { ok: false, error: 'Percentage (P) cannot be 0% when finding original total.' };
      }
      const orig = b.value / (a.value / 100);
      const formatted = formatCalculatedNumber(orig, precision);
      return {
        ok: true,
        data: {
          mode,
          formattedValue: formatted,
          summary: `Original = ${formatted} (${b.value} is ${a.value}% of ${formatted})`,
          detail: `Formula: Y ÷ (P ÷ 100) = ${b.value} ÷ (${a.value} ÷ 100) = ${formatted}`,
        },
      };
    }

    if (originalBasis === 'afterIncrease') {
      const factor = 1 + a.value / 100;
      if (Math.abs(factor) < 1e-14) {
        return { ok: false, error: 'Multiplier (1 + P/100) cannot be zero.' };
      }
      const orig = b.value / factor;
      const formatted = formatCalculatedNumber(orig, precision);
      return {
        ok: true,
        data: {
          mode,
          formattedValue: formatted,
          summary: `Original before +${a.value}% = ${formatted}`,
          detail: `Formula: Final ÷ (1 + P/100) = ${b.value} ÷ ${formatCalculatedNumber(factor, 6)} = ${formatted}`,
        },
      };
    }

    const factor = 1 - a.value / 100;
    if (Math.abs(factor) < 1e-14) {
      return { ok: false, error: 'Multiplier (1 − P/100) cannot be zero (100% decrease leaves 0).' };
    }
    const orig = b.value / factor;
    const formatted = formatCalculatedNumber(orig, precision);
    return {
      ok: true,
      data: {
        mode,
        formattedValue: formatted,
        summary: `Original before −${a.value}% = ${formatted}`,
        detail: `Formula: Final ÷ (1 − P/100) = ${b.value} ÷ ${formatCalculatedNumber(factor, 6)} = ${formatted}`,
      },
    };
  }

  // percentDifference: |A - B| / ((A + B) / 2) * 100
  if (a.value < 0 || b.value < 0) {
    return {
      ok: false,
      error: 'Percentage difference is defined for non-negative quantities (use % Change for signed shifts).',
    };
  }
  const avg = (a.value + b.value) / 2;
  if (avg === 0) {
    return { ok: false, error: 'Both values cannot be zero for percentage difference.' };
  }
  const diff = Math.abs(a.value - b.value);
  const pctDiff = (diff / avg) * 100;
  const formatted = `${formatCalculatedNumber(pctDiff, precision)}%`;
  return {
    ok: true,
    data: {
      mode,
      formattedValue: formatted,
      summary: `% Difference between ${a.value} and ${b.value} = ${formatted}`,
      detail: `Formula: (|${a.value} − ${b.value}| ÷ ((${a.value} + ${b.value}) ÷ 2)) × 100 = (${formatCalculatedNumber(diff, precision)} ÷ ${formatCalculatedNumber(avg, precision)}) × 100 = ${formatted}`,
    },
  };
}

// 2. Ratio & Proportion Calculator
export type RatioMode = 'simplify' | 'proportion' | 'compare' | 'divide';

export interface RatioResult {
  mode: RatioMode;
  formattedValue: string;
  detail: string;
  steps?: string[];
}

function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

export function calculateRatioProportion(
  mode: RatioMode,
  rawA: string,
  rawB: string,
  rawC = '',
  precision = 6,
  rawD = ''
): SpecialOutcome<RatioResult> {
  if (mode === 'divide') {
    // rawA = total quantity, rawB = ratio parts (e.g. "2:3" or "2, 3, 5")
    const qty = parseFiniteNumber(rawA, 'Quantity');
    if (!qty.ok) return qty;

    const partTokens = rawB
      .split(/[\s:,;]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    if (partTokens.length < 2) {
      return { ok: false, error: 'Enter at least 2 ratio parts separated by ":" or "," (e.g. 2:3).' };
    }
    const parts: number[] = [];
    for (const token of partTokens) {
      const p = parseFiniteNumber(token, `Ratio part "${token}"`);
      if (!p.ok) return p;
      if (p.value < 0) {
        return { ok: false, error: 'Ratio parts must be non-negative (≥ 0).' };
      }
      parts.push(p.value);
    }
    const totalParts = parts.reduce((acc, v) => acc + v, 0);
    if (totalParts <= 0) {
      return { ok: false, error: 'Sum of ratio parts must be greater than zero.' };
    }

    const shares = parts.map((p) => (qty.value * p) / totalParts);
    const formattedShares = shares.map((s) => formatCalculatedNumber(s, precision));
    return {
      ok: true,
      data: {
        mode,
        formattedValue: formattedShares.join(' : '),
        detail: `Total parts = ${formatCalculatedNumber(totalParts, precision)}; shares sum to ${formatCalculatedNumber(qty.value, precision)}`,
        steps: parts.map(
          (p, i) =>
            `Part ${i + 1} (${p}/${formatCalculatedNumber(totalParts, precision)}): ${formattedShares[i]} (${formatCalculatedNumber((p / totalParts) * 100, 2)}%)`
        ),
      },
    };
  }

  const a = parseFiniteNumber(rawA, 'A');
  if (!a.ok) return a;
  const b = parseFiniteNumber(rawB, 'B');
  if (!b.ok) return b;

  if (mode === 'simplify') {
    if (a.value === 0 && b.value === 0) {
      return { ok: false, error: 'Both A and B cannot be zero.' };
    }
    if (Number.isInteger(a.value) && Number.isInteger(b.value)) {
      const aBig = BigInt(a.value);
      const bBig = BigInt(b.value);
      const divisor = gcdBigInt(aBig, bBig);
      const simpA = aBig / divisor;
      const simpB = bBig / divisor;
      return {
        ok: true,
        data: {
          mode,
          formattedValue: `${simpA.toString()} : ${simpB.toString()}`,
          detail: `Divided both terms by GCD (${divisor.toString()})`,
          steps: [`GCD(|${a.value}|, |${b.value}|) = ${divisor.toString()}`, `${a.value} ÷ ${divisor.toString()} = ${simpA.toString()}, ${b.value} ÷ ${divisor.toString()} = ${simpB.toString()}`],
        },
      };
    }

    if (b.value === 0) {
      return { ok: true, data: { mode, formattedValue: '1 : 0', detail: 'Normalized ratio' } };
    }
    const unitRatio = formatCalculatedNumber(a.value / b.value, precision);
    return {
      ok: true,
      data: {
        mode,
        formattedValue: `${unitRatio} : 1`,
        detail: `${a.value} ÷ ${b.value} = ${unitRatio}`,
      },
    };
  }

  const c = parseFiniteNumber(rawC, 'C');
  if (!c.ok) return c;

  if (mode === 'compare') {
    const d = parseFiniteNumber(rawD, 'D');
    if (!d.ok) return d;
    if (b.value === 0 || d.value === 0) {
      return { ok: false, error: 'Second term (B and D) cannot be zero when comparing ratios.' };
    }
    const val1 = a.value / b.value;
    const val2 = c.value / d.value;
    const cross1 = a.value * d.value;
    const cross2 = b.value * c.value;
    const relation =
      Math.abs(val1 - val2) < 1e-12
        ? `${a.value}:${b.value} = ${c.value}:${d.value} (Equivalent)`
        : val1 > val2
          ? `${a.value}:${b.value} > ${c.value}:${d.value}`
          : `${a.value}:${b.value} < ${c.value}:${d.value}`;

    return {
      ok: true,
      data: {
        mode,
        formattedValue: relation,
        detail: `Decimal values: ${formatCalculatedNumber(val1, precision)} vs ${formatCalculatedNumber(val2, precision)}`,
        steps: [
          `Left ratio A/B = ${a.value}/${b.value} = ${formatCalculatedNumber(val1, precision)}`,
          `Right ratio C/D = ${c.value}/${d.value} = ${formatCalculatedNumber(val2, precision)}`,
          `Cross-products: A×D = ${formatCalculatedNumber(cross1, precision)}, B×C = ${formatCalculatedNumber(cross2, precision)}`,
        ],
      },
    };
  }

  if (a.value === 0) {
    return { ok: false, error: 'Term A cannot be zero in A : B = C : x.' };
  }
  const x = (b.value * c.value) / a.value;
  const formattedX = formatCalculatedNumber(x, precision);
  return {
    ok: true,
    data: {
      mode,
      formattedValue: `x = ${formattedX}`,
      detail: `${a.value} : ${b.value} = ${c.value} : ${formattedX}`,
      steps: [`Cross-multiply: x = (B × C) ÷ A = (${b.value} × ${c.value}) ÷ ${a.value} = ${formattedX}`],
    },
  };
}

// 3. Average Calculator
export interface AverageResult {
  count: number;
  sum: string;
  mean: string;
  median: string;
  min: string;
  max: string;
  range: string;
}

export function calculateAverageStats(
  rawList: string,
  precision = 6
): SpecialOutcome<AverageResult> {
  const parts = rawList
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (parts.length === 0) {
    return { ok: false, error: 'Enter at least one number separated by commas or spaces.' };
  }

  const values: number[] = [];
  for (const token of parts) {
    const num = Number(token);
    if (!Number.isFinite(num)) {
      return { ok: false, error: `Invalid number in list: "${token}".` };
    }
    values.push(num);
  }

  const sorted = [...values].sort((x, y) => x - y);
  const count = values.length;
  const sum = values.reduce((acc, n) => acc + n, 0);
  const mean = sum / count;
  const mid = Math.floor(count / 2);
  const median = count % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const min = sorted[0];
  const max = sorted[count - 1];
  const range = max - min;

  return {
    ok: true,
    data: {
      count,
      sum: formatCalculatedNumber(sum, precision),
      mean: formatCalculatedNumber(mean, precision),
      median: formatCalculatedNumber(median, precision),
      min: formatCalculatedNumber(min, precision),
      max: formatCalculatedNumber(max, precision),
      range: formatCalculatedNumber(range, precision),
    },
  };
}

export interface WeightedAverageResult {
  count: number;
  weightedMean: string;
  weightedSum: string;
  totalWeight: string;
  unweightedMean: string;
  steps: string[];
}

export function calculateWeightedAverage(
  rawValues: string,
  rawWeights: string,
  precision = 6
): SpecialOutcome<WeightedAverageResult> {
  const valTokens = rawValues
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const weightTokens = rawWeights
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (valTokens.length === 0) {
    return { ok: false, error: 'Enter at least one value.' };
  }
  if (valTokens.length !== weightTokens.length) {
    return {
      ok: false,
      error: `Value count (${valTokens.length}) must match weight count (${weightTokens.length}).`,
    };
  }

  const values: number[] = [];
  const weights: number[] = [];
  for (let i = 0; i < valTokens.length; i += 1) {
    const v = Number(valTokens[i]);
    if (!Number.isFinite(v)) {
      return { ok: false, error: `Invalid value: "${valTokens[i]}".` };
    }
    const w = Number(weightTokens[i]);
    if (!Number.isFinite(w) || w < 0) {
      return { ok: false, error: `Weight must be a non-negative number: "${weightTokens[i]}".` };
    }
    values.push(v);
    weights.push(w);
  }

  const totalWeight = weights.reduce((acc, w) => acc + w, 0);
  if (totalWeight <= 0) {
    return { ok: false, error: 'Sum of weights (Σw) must be greater than 0.' };
  }

  const weightedSum = values.reduce((acc, v, idx) => acc + v * weights[idx], 0);
  const weightedMean = weightedSum / totalWeight;
  const unweightedMean = values.reduce((acc, v) => acc + v, 0) / values.length;

  return {
    ok: true,
    data: {
      count: values.length,
      weightedMean: formatCalculatedNumber(weightedMean, precision),
      weightedSum: formatCalculatedNumber(weightedSum, precision),
      totalWeight: formatCalculatedNumber(totalWeight, precision),
      unweightedMean: formatCalculatedNumber(unweightedMean, precision),
      steps: [
        `Formula: x̄_w = Σ(wᵢ · xᵢ) / Σwᵢ`,
        `Weighted sum Σ(wᵢ · xᵢ) = ${formatCalculatedNumber(weightedSum, precision)}`,
        `Total weight Σwᵢ = ${formatCalculatedNumber(totalWeight, precision)}`,
        `Result = ${formatCalculatedNumber(weightedSum, precision)} ÷ ${formatCalculatedNumber(totalWeight, precision)} = ${formatCalculatedNumber(weightedMean, precision)}`,
      ],
    },
  };
}

// 4. HCF and LCM Calculator
export interface HcfLcmResult {
  inputs: string[];
  hcf: string;
  lcm: string;
  steps?: string[];
}

export function calculateHcfLcm(rawIntegers: string): SpecialOutcome<HcfLcmResult> {
  const parts = rawIntegers
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (parts.length < 2) {
    return { ok: false, error: 'Enter at least 2 integers separated by commas or spaces.' };
  }

  const nums: bigint[] = [];
  for (const part of parts) {
    const parsed = parseIntegerBigInt(part, `"${part}"`);
    if (!parsed.ok) return parsed;
    nums.push(parsed.value < 0n ? -parsed.value : parsed.value);
  }

  if (nums.every((n) => n === 0n)) {
    return { ok: false, error: 'HCF and LCM are undefined when all numbers are zero.' };
  }

  let hcf = nums[0];
  let lcm = nums[0];

  for (let i = 1; i < nums.length; i += 1) {
    const n = nums[i];
    hcf = gcdBigInt(hcf, n);
    if (lcm === 0n || n === 0n) {
      lcm = 0n;
    } else {
      const pairGcd = gcdBigInt(lcm, n);
      lcm = (lcm / pairGcd) * n;
    }
  }

  return {
    ok: true,
    data: {
      inputs: nums.map((n) => n.toString()),
      hcf: hcf.toString(),
      lcm: lcm.toString(),
      steps: [
        `Normalized non-negative integers: ${nums.map((n) => n.toString()).join(', ')}`,
        `Euclidean GCD across all terms → HCF = ${hcf.toString()}`,
        `LCM via (a ÷ GCD(a, b)) × b → LCM = ${lcm.toString()}`,
      ],
    },
  };
}

// 5. Prime Number Checker
export interface PrimeCheckResult {
  value: string;
  isPrime: boolean;
  classification: 'Prime' | 'Composite' | 'Neither Prime nor Composite';
  explanation: string;
  primeFactors: string[];
}

export function checkPrimeNumber(rawInteger: string): SpecialOutcome<PrimeCheckResult> {
  const parsed = parseIntegerBigInt(rawInteger, 'Number');
  if (!parsed.ok) return parsed;

  const n = parsed.value;
  if (n <= 1n) {
    return {
      ok: true,
      data: {
        value: n.toString(),
        isPrime: false,
        classification: 'Neither Prime nor Composite',
        explanation: `${n.toString()} is not greater than 1, so it is neither prime nor composite.`,
        primeFactors: [],
      },
    };
  }

  if (n > 10_000_000_000_000n) {
    return { ok: false, error: 'Enter an integer up to 10^13 for instant offline checking.' };
  }

  const num = Number(n);
  const factors: string[] = [];
  let remaining = num;

  while (remaining % 2 === 0) {
    factors.push('2');
    remaining /= 2;
  }
  for (let d = 3; d * d <= remaining; d += 2) {
    while (remaining % d === 0) {
      factors.push(String(d));
      remaining /= d;
    }
  }
  if (remaining > 1) {
    factors.push(String(remaining));
  }

  const isPrime = factors.length === 1;
  return {
    ok: true,
    data: {
      value: n.toString(),
      isPrime,
      classification: isPrime ? 'Prime' : 'Composite',
      explanation: isPrime
        ? `${n.toString()} is divisible only by 1 and ${n.toString()}.`
        : `${n.toString()} = ${factors.join(' × ')} (smallest prime factor: ${factors[0]}).`,
      primeFactors: factors,
    },
  };
}

export interface PrimeRangeResult {
  start: number;
  end: number;
  count: number;
  primes: number[];
  steps: string[];
}

export function listPrimesInRange(
  rawStart: string,
  rawEnd: string
): SpecialOutcome<PrimeRangeResult> {
  const sRes = parseIntegerBigInt(rawStart, 'Range start');
  if (!sRes.ok) return sRes;
  const eRes = parseIntegerBigInt(rawEnd, 'Range end');
  if (!eRes.ok) return eRes;

  const start = Number(sRes.value);
  const end = Number(eRes.value);
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end)) {
    return { ok: false, error: 'Range bounds must be safe integers.' };
  }
  if (start > end) {
    return { ok: false, error: 'Range start cannot be greater than range end.' };
  }
  if (end > 1_000_000) {
    return { ok: false, error: 'Upper bound must be ≤ 1,000,000 for instant offline listing.' };
  }
  if (end - start > 50_000) {
    return { ok: false, error: 'Range span must be ≤ 50,000 integers.' };
  }

  if (end < 2) {
    return {
      ok: true,
      data: {
        start,
        end,
        count: 0,
        primes: [],
        steps: ['Prime numbers are integers greater than 1; none exist below 2.'],
      },
    };
  }

  const effectiveStart = Math.max(2, start);
  const isComposite = new Uint8Array(end + 1);
  for (let p = 2; p * p <= end; p += 1) {
    if (!isComposite[p]) {
      for (let m = p * p; m <= end; m += p) {
        isComposite[m] = 1;
      }
    }
  }

  const primes: number[] = [];
  for (let n = effectiveStart; n <= end; n += 1) {
    if (!isComposite[n]) primes.push(n);
  }

  return {
    ok: true,
    data: {
      start,
      end,
      count: primes.length,
      primes,
      steps: [
        `Sieve of Eratosthenes from ${effectiveStart} to ${end}`,
        `Found ${primes.length} prime number${primes.length === 1 ? '' : 's'} in [${start}, ${end}].`,
      ],
    },
  };
}

// 6. Factors & Multiples Calculator
export interface FactorsMultiplesResult {
  value: number;
  factorCount: number;
  factors: number[];
  multiples: number[];
}

export function calculateFactorsAndMultiples(
  rawInteger: string,
  multipleCount = 10
): SpecialOutcome<FactorsMultiplesResult> {
  const parsed = parseIntegerBigInt(rawInteger, 'Number');
  if (!parsed.ok) return parsed;

  if (parsed.value <= 0n) {
    return { ok: false, error: 'Enter a positive integer (1 or greater).' };
  }
  if (parsed.value > 1_000_000n) {
    return { ok: false, error: 'Enter a positive integer up to 1,000,000 for factor listing.' };
  }

  const n = Number(parsed.value);
  const low: number[] = [];
  const high: number[] = [];

  for (let i = 1; i * i <= n; i += 1) {
    if (n % i === 0) {
      low.push(i);
      if (i !== n / i) {
        high.push(n / i);
      }
    }
  }

  const factors = [...low, ...high.reverse()];
  const count = Math.max(1, Math.min(20, Math.floor(multipleCount)));
  const multiples = Array.from({ length: count }, (_, idx) => n * (idx + 1));

  return {
    ok: true,
    data: {
      value: n,
      factorCount: factors.length,
      factors,
      multiples,
    },
  };
}

export interface CommonFactorsMultiplesResult {
  inputs: number[];
  hcf: number;
  lcm: string;
  commonFactors: number[];
  commonMultiples: string[];
  steps: string[];
}

export function calculateCommonFactorsAndMultiples(
  rawIntegers: string,
  multipleCount = 8
): SpecialOutcome<CommonFactorsMultiplesResult> {
  const tokens = rawIntegers
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (tokens.length < 2) {
    return { ok: false, error: 'Enter at least 2 positive integers separated by commas or spaces.' };
  }

  const numsBig: bigint[] = [];
  for (const token of tokens) {
    const parsed = parseIntegerBigInt(token, `"${token}"`);
    if (!parsed.ok) return parsed;
    if (parsed.value <= 0n || parsed.value > 1_000_000n) {
      return { ok: false, error: 'Each integer must be between 1 and 1,000,000.' };
    }
    numsBig.push(parsed.value);
  }

  let hcfBig = numsBig[0];
  let lcmBig = numsBig[0];
  for (let i = 1; i < numsBig.length; i += 1) {
    const n = numsBig[i];
    hcfBig = gcdBigInt(hcfBig, n);
    const pairGcd = gcdBigInt(lcmBig, n);
    lcmBig = (lcmBig / pairGcd) * n;
  }

  const hcfNum = Number(hcfBig);
  const low: number[] = [];
  const high: number[] = [];
  for (let i = 1; i * i <= hcfNum; i += 1) {
    if (hcfNum % i === 0) {
      low.push(i);
      if (i !== hcfNum / i) high.push(hcfNum / i);
    }
  }
  const commonFactors = [...low, ...high.reverse()];
  const count = Math.max(1, Math.min(20, Math.floor(multipleCount)));
  const commonMultiples = Array.from({ length: count }, (_, idx) =>
    (lcmBig * BigInt(idx + 1)).toString()
  );

  return {
    ok: true,
    data: {
      inputs: numsBig.map((b) => Number(b)),
      hcf: hcfNum,
      lcm: lcmBig.toString(),
      commonFactors,
      commonMultiples,
      steps: [
        `Common factors equal all divisors of HCF(${numsBig.map((b) => b.toString()).join(', ')}) = ${hcfNum}`,
        `Common multiples are multiples of LCM = ${lcmBig.toString()}`,
      ],
    },
  };
}

// 7. Random Number Generator
export interface RandomNumberResult {
  min: number;
  max: number;
  values: number[];
  generatorSource?: 'crypto.getRandomValues' | 'Math.random';
}

function sampleUniformInt(min: number, span: number): { value: number; source: 'crypto.getRandomValues' | 'Math.random' } {
  const cryptoObj = (globalThis as { crypto?: { getRandomValues?: (arr: Uint32Array) => Uint32Array } }).crypto;
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function' && span > 0 && span <= 0x1_0000_0000) {
    const maxUint32 = 0x1_0000_0000;
    const limit = maxUint32 - (maxUint32 % span);
    const buf = new Uint32Array(1);
    let r = 0;
    do {
      cryptoObj.getRandomValues(buf);
      r = buf[0];
    } while (r >= limit);
    return { value: min + (r % span), source: 'crypto.getRandomValues' };
  }
  return { value: Math.floor(Math.random() * span) + min, source: 'Math.random' };
}

export function generateRandomNumbers(
  rawMin: string,
  rawMax: string,
  rawCount = '1',
  uniqueOnly = false
): SpecialOutcome<RandomNumberResult> {
  const minParsed = parseIntegerBigInt(rawMin, 'Minimum');
  if (!minParsed.ok) return minParsed;
  const maxParsed = parseIntegerBigInt(rawMax, 'Maximum');
  if (!maxParsed.ok) return maxParsed;
  const countParsed = parseIntegerBigInt(rawCount, 'Count');
  if (!countParsed.ok) return countParsed;

  const min = Number(minParsed.value);
  const max = Number(maxParsed.value);
  const count = Number(countParsed.value);

  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max)) {
    return { ok: false, error: 'Bounds must be within safe integer limits.' };
  }
  if (min > max) {
    return { ok: false, error: 'Minimum cannot be greater than Maximum.' };
  }
  if (count < 1 || count > 20) {
    return { ok: false, error: 'Count must be between 1 and 20.' };
  }

  const span = max - min + 1;
  if (span <= 0 || !Number.isSafeInteger(span)) {
    return { ok: false, error: 'Range span exceeds safe integer sampling limits.' };
  }
  if (uniqueOnly && count > span) {
    return {
      ok: false,
      error: `Cannot generate ${count} unique numbers in range ${min}..${max} (only ${span} available).`,
    };
  }

  const values: number[] = [];
  let source: 'crypto.getRandomValues' | 'Math.random' = 'Math.random';
  if (uniqueOnly) {
    const used = new Set<number>();
    while (values.length < count) {
      const sampled = sampleUniformInt(min, span);
      source = sampled.source;
      if (!used.has(sampled.value)) {
        used.add(sampled.value);
        values.push(sampled.value);
      }
    }
  } else {
    for (let i = 0; i < count; i += 1) {
      const sampled = sampleUniformInt(min, span);
      source = sampled.source;
      values.push(sampled.value);
    }
  }

  return {
    ok: true,
    data: { min, max, values, generatorSource: source },
  };
}

// 8. Age Calculator (reuses Phase 12 Date & Time engine)
export interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  daysUntilNextBirthday: number;
  formattedSummary: string;
  steps?: string[];
}

export function calculateAge(
  birthDateRaw: string,
  targetDateRaw?: string
): SpecialOutcome<AgeResult> {
  const birth = parseYmd(birthDateRaw, 'Birth date');
  if (!birth.ok) return birth;

  const target =
    targetDateRaw && targetDateRaw.trim()
      ? parseYmd(targetDateRaw, 'Target date')
      : { ok: true as const, date: todayYmd() };
  if (!target.ok) return target;

  const ageOutcome = calculateDateAge(formatYmd(birth.date), formatYmd(target.date));
  if (!ageOutcome.ok) return ageOutcome;

  const bdayOutcome = calculateBirthday(formatYmd(birth.date), formatYmd(target.date));
  const daysUntilNextBirthday = bdayOutcome.ok ? Math.round(bdayOutcome.resultValue) : 0;

  let years = target.date.year - birth.date.year;
  let months = target.date.month - birth.date.month;
  let days = target.date.day - birth.date.day;
  if (days < 0) {
    months -= 1;
    const prevYear = target.date.month === 1 ? target.date.year - 1 : target.date.year;
    const prevMonth = target.date.month === 1 ? 12 : target.date.month - 1;
    days += getDaysInMonth(prevYear, prevMonth);
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.round(
    (ymdToUtcMs(target.date) - ymdToUtcMs(birth.date)) / 86_400_000
  );

  return {
    ok: true,
    data: {
      years,
      months,
      days,
      totalDays,
      daysUntilNextBirthday,
      formattedSummary: `${years}y ${months}m ${days}d`,
      steps: [
        `Born ${formatYmd(birth.date)} (${getDayOfWeekName(birth.date)})${isLeapYear(birth.date.year) ? ' — Leap Year' : ''}`,
        `As of ${formatYmd(target.date)} (${getDayOfWeekName(target.date)}) via Date & Time calendar engine`,
      ],
    },
  };
}
