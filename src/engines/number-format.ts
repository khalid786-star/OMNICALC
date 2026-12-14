export interface BigDecimal {
  readonly coeff: bigint;
  readonly scale: number;
}

export interface NumberFormatOptions {
  decimalPrecision?: number;
  thousandsSeparator?: boolean;
  trimTrailingZeros?: boolean;
  scientificNotation?: boolean;
}

const TEN = 10n;

function pow10(exp: number): bigint {
  if (exp <= 0) return 1n;
  return TEN ** BigInt(exp);
}

export function normalizeBigDecimal(coeff: bigint, scale: number): BigDecimal {
  if (coeff === 0n) {
    return { coeff: 0n, scale: 0 };
  }
  let c = coeff;
  let s = Math.max(0, scale);
  while (s > 0 && c % TEN === 0n) {
    c /= TEN;
    s -= 1;
  }
  return { coeff: c, scale: s };
}

export function parseBigDecimal(raw: string): BigDecimal | null {
  const trimmed = raw.trim().replaceAll(',', '');
  if (!trimmed) return null;

  const match = trimmed.match(/^([+-])?(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?$/);
  if (!match) return null;

  const sign = match[1] === '-' ? -1n : 1n;
  const intPart = match[2] ?? '';
  const fracPart = match[3] ?? match[4] ?? '';
  const expPart = match[5] ? Number(match[5]) : 0;

  if (!Number.isInteger(expPart) || Math.abs(expPart) > 2000) {
    return null;
  }

  const combinedDigits = `${intPart}${fracPart}`;
  if (!combinedDigits || !/^\d+$/.test(combinedDigits)) {
    return null;
  }

  let coeff = sign * BigInt(combinedDigits);
  let scale = fracPart.length - expPart;
  if (scale < 0) {
    coeff *= pow10(-scale);
    scale = 0;
  }
  return normalizeBigDecimal(coeff, scale);
}

export function alignScales(
  a: BigDecimal,
  b: BigDecimal
): { aCoeff: bigint; bCoeff: bigint; scale: number } {
  if (a.scale === b.scale) {
    return { aCoeff: a.coeff, bCoeff: b.coeff, scale: a.scale };
  }
  if (a.scale < b.scale) {
    return {
      aCoeff: a.coeff * pow10(b.scale - a.scale),
      bCoeff: b.coeff,
      scale: b.scale,
    };
  }
  return {
    aCoeff: a.coeff,
    bCoeff: b.coeff * pow10(a.scale - b.scale),
    scale: a.scale,
  };
}

export function addBigDecimal(a: BigDecimal, b: BigDecimal): BigDecimal {
  const { aCoeff, bCoeff, scale } = alignScales(a, b);
  return normalizeBigDecimal(aCoeff + bCoeff, scale);
}

export function subBigDecimal(a: BigDecimal, b: BigDecimal): BigDecimal {
  const { aCoeff, bCoeff, scale } = alignScales(a, b);
  return normalizeBigDecimal(aCoeff - bCoeff, scale);
}

export function mulBigDecimal(a: BigDecimal, b: BigDecimal): BigDecimal {
  return normalizeBigDecimal(a.coeff * b.coeff, a.scale + b.scale);
}

export function divBigDecimal(
  a: BigDecimal,
  b: BigDecimal,
  maxFracDigits = 24
): { value: BigDecimal; isExact: boolean } {
  if (b.coeff === 0n) {
    throw new Error('Division by zero is undefined.');
  }
  if (a.coeff === 0n) {
    return { value: { coeff: 0n, scale: 0 }, isExact: true };
  }

  const negative = (a.coeff < 0n) !== (b.coeff < 0n);
  const absA = a.coeff < 0n ? -a.coeff : a.coeff;
  const absB = b.coeff < 0n ? -b.coeff : b.coeff;

  // Target value: (absA / absB) * 10^(b.scale - a.scale)
  // Scale numerator so integer division yields maxFracDigits fractional digits.
  const targetScale = maxFracDigits;
  const shift = b.scale - a.scale + targetScale;

  let num = absA;
  let den = absB;
  if (shift >= 0) {
    num *= pow10(shift);
  } else {
    den *= pow10(-shift);
  }

  let q = num / den;
  const rem = num % den;
  const isExact = rem === 0n;
  if (!isExact && rem * 2n >= den) {
    q += 1n;
  }

  const signed = negative && q !== 0n ? -q : q;
  return {
    value: normalizeBigDecimal(signed, targetScale),
    isExact,
  };
}

export function modBigDecimal(a: BigDecimal, b: BigDecimal): BigDecimal {
  if (b.coeff === 0n) {
    throw new Error('Modulo by zero is undefined.');
  }
  const { aCoeff, bCoeff, scale } = alignScales(a, b);
  return normalizeBigDecimal(aCoeff % bCoeff, scale);
}

export function powBigDecimalInt(
  base: BigDecimal,
  exponent: number,
  maxFracDigits = 24
): { value: BigDecimal; isExact: boolean } {
  if (!Number.isInteger(exponent)) {
    throw new Error('Non-integer exponent.');
  }
  if (base.coeff === 0n && exponent < 0) {
    throw new Error('Division by zero in negative exponent.');
  }
  if (exponent === 0) {
    return { value: { coeff: 1n, scale: 0 }, isExact: true };
  }
  if (Math.abs(exponent) > 1000) {
    throw new Error('Exponent magnitude exceeds exact integer limit (1000).');
  }

  const absExp = Math.abs(exponent);
  if (base.scale * absExp > 4000) {
    throw new Error('Decimal exponentiation precision exceeds limit.');
  }

  // Binary exponentiation
  let resultCoeff = 1n;
  let curCoeff = base.coeff;
  let e = absExp;
  while (e > 0) {
    if (e % 2 === 1) {
      resultCoeff *= curCoeff;
    }
    e = Math.floor(e / 2);
    if (e > 0) {
      curCoeff *= curCoeff;
    }
  }

  const powVal = normalizeBigDecimal(resultCoeff, base.scale * absExp);
  if (exponent > 0) {
    return { value: powVal, isExact: true };
  }
  return divBigDecimal({ coeff: 1n, scale: 0 }, powVal, maxFracDigits);
}

export function factorialBigInt(n: number): bigint {
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) {
    throw new Error('Factorial requires a non-negative integer.');
  }
  if (n > 500) {
    throw new Error('Factorial input exceeds maximum limit (500).');
  }
  let acc = 1n;
  for (let i = 2n; i <= BigInt(n); i += 1n) {
    acc *= i;
  }
  return acc;
}

export function roundBigDecimal(dec: BigDecimal, precision: number): BigDecimal {
  const clamped = Math.max(0, Math.min(24, Math.floor(precision)));
  if (dec.scale <= clamped) {
    return dec;
  }
  const drop = dec.scale - clamped;
  const divisor = pow10(drop);
  const negative = dec.coeff < 0n;
  const absCoeff = negative ? -dec.coeff : dec.coeff;
  let q = absCoeff / divisor;
  const rem = absCoeff % divisor;
  if (rem * 2n >= divisor) {
    q += 1n;
  }
  return normalizeBigDecimal(negative && q !== 0n ? -q : q, clamped);
}

export function bigDecimalToPlainString(dec: BigDecimal, trimTrailingZeros = true): string {
  if (dec.coeff === 0n) return '0';
  const negative = dec.coeff < 0n;
  const digits = (negative ? -dec.coeff : dec.coeff).toString();
  if (dec.scale === 0) {
    return negative ? `-${digits}` : digits;
  }

  let intPart = '0';
  let fracPart = '';
  if (digits.length <= dec.scale) {
    fracPart = `${'0'.repeat(dec.scale - digits.length)}${digits}`;
  } else {
    const splitAt = digits.length - dec.scale;
    intPart = digits.slice(0, splitAt);
    fracPart = digits.slice(splitAt);
  }

  if (trimTrailingZeros) {
    fracPart = fracPart.replace(/0+$/, '');
  }

  const body = fracPart.length > 0 ? `${intPart}.${fracPart}` : intPart;
  return negative ? `-${body}` : body;
}

export function addThousandsSeparators(plainNumberStr: string): string {
  const trimmed = plainNumberStr.trim();
  if (!trimmed || /[eE]/.test(trimmed)) {
    return trimmed;
  }
  const match = trimmed.match(/^(-?)(\d+)(\.\d+)?$/);
  if (!match) return trimmed;
  const [, sign, intDigits, fracPart = ''] = match;
  const grouped = intDigits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}${grouped}${fracPart}`;
}

export function bigDecimalToScientificString(dec: BigDecimal, precision = 8): string {
  if (dec.coeff === 0n) return '0';
  const negative = dec.coeff < 0n;
  const digits = (negative ? -dec.coeff : dec.coeff).toString();
  const exp = digits.length - 1 - dec.scale;
  const sigDigitsCount = Math.min(Math.max(1, precision + 1), digits.length);

  // Round significant digits if needed
  let roundedDigits = digits;
  let adjustedExp = exp;
  if (digits.length > sigDigitsCount) {
    const prefix = BigInt(digits.slice(0, sigDigitsCount));
    const nextDigit = Number(digits[sigDigitsCount] ?? '0');
    const bumped = nextDigit >= 5 ? prefix + 1n : prefix;
    const bumpedStr = bumped.toString();
    if (bumpedStr.length > sigDigitsCount) {
      adjustedExp += 1;
      roundedDigits = bumpedStr.slice(0, sigDigitsCount);
    } else {
      roundedDigits = bumpedStr;
    }
  }

  const lead = roundedDigits[0];
  const rest = roundedDigits.slice(1).replace(/0+$/, '');
  const mantissa = rest.length > 0 ? `${lead}.${rest}` : lead;
  const expSign = adjustedExp >= 0 ? '+' : '';
  return `${negative ? '-' : ''}${mantissa}e${expSign}${adjustedExp}`;
}

export function formatBigDecimal(
  dec: BigDecimal,
  options: NumberFormatOptions = {}
): string {
  const {
    decimalPrecision = 8,
    thousandsSeparator = false,
    trimTrailingZeros = true,
    scientificNotation = false,
  } = options;

  if (dec.coeff === 0n) return '0';

  if (scientificNotation) {
    return bigDecimalToScientificString(dec, decimalPrecision);
  }

  const rounded = roundBigDecimal(dec, decimalPrecision);
  const plain = bigDecimalToPlainString(rounded, trimTrailingZeros);
  return thousandsSeparator ? addThousandsSeparators(plain) : plain;
}

/**
 * Centralized formatter for both arbitrary-precision decimal strings and finite numbers.
 * Preserves exact large integers (without passing them through JS Number) and applies
 * consistent grouping, trailing-zero trimming, and optional scientific notation.
 */
export function formatNumberDisplay(
  input: number | string,
  options: NumberFormatOptions = {}
): string {
  const {
    decimalPrecision = 8,
    thousandsSeparator = true,
    trimTrailingZeros = true,
    scientificNotation = false,
  } = options;

  if (typeof input === 'string') {
    const parsed = parseBigDecimal(input);
    if (parsed) {
      return formatBigDecimal(parsed, {
        decimalPrecision,
        thousandsSeparator,
        trimTrailingZeros,
        scientificNotation,
      });
    }
    return input;
  }

  if (!Number.isFinite(input)) {
    return 'Undefined';
  }

  const normalized = Object.is(input, -0) || Math.abs(input) < 1e-14 ? 0 : input;
  const abs = Math.abs(normalized);

  if (scientificNotation && abs > 0) {
    return normalized
      .toExponential(Math.min(Math.max(0, decimalPrecision), 12))
      .replace(/\.?0+e/, 'e');
  }

  // Convert JS number cleanly: prefer non-exponential decimal representation when practical
  const clamped = Math.max(0, Math.min(12, Math.floor(decimalPrecision)));
  if (abs > 0 && abs < 1e-12) {
    return normalized.toExponential(Math.min(clamped, 8)).replace(/\.?0+e/, 'e');
  }

  if (abs >= 1e21) {
    return normalized.toExponential(Math.min(clamped, 8)).replace(/\.?0+e/, 'e');
  }

  const fixed = normalized.toFixed(clamped);
  const plain = trimTrailingZeros && fixed.includes('.') ? fixed.replace(/\.?0+$/, '') : fixed;
  const clean = plain === '-0' ? '0' : plain;
  return thousandsSeparator ? addThousandsSeparators(clean) : clean;
}
