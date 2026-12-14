export type NumberBase = 2 | 8 | 10 | 16;

export type BinaryOperator = '+' | '-' | '×' | '÷';

export interface BaseMetadata {
  base: NumberBase;
  name: string;
  shortLabel: string;
  prefix: string;
  allowedDescription: string;
}

export const NUMBER_BASES: readonly BaseMetadata[] = [
  {
    base: 10,
    name: 'Decimal',
    shortLabel: 'DEC',
    prefix: '',
    allowedDescription: 'Digits 0–9 (optional leading - and fractional .)',
  },
  {
    base: 2,
    name: 'Binary',
    shortLabel: 'BIN',
    prefix: '0b',
    allowedDescription: 'Digits 0–1 (optional leading - and fractional .)',
  },
  {
    base: 8,
    name: 'Octal',
    shortLabel: 'OCT',
    prefix: '0o',
    allowedDescription: 'Digits 0–7 (optional leading - and fractional .)',
  },
  {
    base: 16,
    name: 'Hexadecimal',
    shortLabel: 'HEX',
    prefix: '0x',
    allowedDescription: 'Digits 0–9 and A–F (optional leading - and fractional .)',
  },
] as const;

const DIGITS = '0123456789ABCDEF';

function getBasePattern(base: NumberBase): RegExp {
  switch (base) {
    case 2:
      return /^[01]+$/;
    case 8:
      return /^[0-7]+$/;
    case 10:
      return /^[0-9]+$/;
    case 16:
      return /^[0-9A-Fa-f]+$/;
  }
}

export function getBaseName(base: NumberBase): string {
  return NUMBER_BASES.find((b) => b.base === base)?.name ?? `Base ${base}`;
}

export function parseBaseBigInt(
  rawInput: string,
  base: NumberBase
): { ok: true; value: bigint; normalizedDigits: string; isNegative: boolean } | { ok: false; error: string } {
  const trimmed = rawInput.trim().replace(/\s+/g, '');
  if (!trimmed) {
    return { ok: false, error: `Enter a ${getBaseName(base).toLowerCase()} integer.` };
  }

  let isNegative = false;
  let body = trimmed;

  if (body.startsWith('-')) {
    isNegative = true;
    body = body.slice(1);
  } else if (body.startsWith('+')) {
    body = body.slice(1);
  }

  // Strip optional standard prefixes if user pasted 0b / 0o / 0x
  if (base === 2 && /^0b/i.test(body)) body = body.slice(2);
  if (base === 8 && /^0o/i.test(body)) body = body.slice(2);
  if (base === 16 && /^0x/i.test(body)) body = body.slice(2);

  if (!body) {
    return { ok: false, error: `Enter valid ${getBaseName(base).toLowerCase()} digits.` };
  }

  const pattern = getBasePattern(base);
  if (!pattern.test(body)) {
    const meta = NUMBER_BASES.find((b) => b.base === base);
    return {
      ok: false,
      error: `Invalid ${getBaseName(base)} input. Allowed: ${meta?.allowedDescription ?? 'valid digits'}.`,
    };
  }

  const upper = body.toUpperCase();
  const baseBig = BigInt(base);
  let acc = 0n;

  for (const ch of upper) {
    const digit = BigInt(DIGITS.indexOf(ch));
    acc = acc * baseBig + digit;
  }

  const value = isNegative && acc !== 0n ? -acc : acc;
  const cleanDigits = acc === 0n ? '0' : upper.replace(/^0+/, '') || '0';

  return {
    ok: true,
    value,
    normalizedDigits: cleanDigits,
    isNegative: value < 0n,
  };
}

export function formatBigIntInBase(value: bigint, base: NumberBase): string {
  if (value === 0n) {
    return '0';
  }
  const negative = value < 0n;
  let remaining = negative ? -value : value;
  const baseBig = BigInt(base);
  let digits = '';

  while (remaining > 0n) {
    const rem = Number(remaining % baseBig);
    digits = DIGITS[rem] + digits;
    remaining = remaining / baseBig;
  }

  return negative ? `-${digits}` : digits;
}

export interface BaseConversionResult {
  ok: true;
  fromBase: NumberBase;
  toBase: NumberBase;
  inputFormatted: string;
  outputFormatted: string;
  decimalValue: string;
  allBases: Record<NumberBase, string>;
  steps: string[];
  hasFraction: boolean;
  fractionalPrecision: number;
  isExact: boolean;
  limitationNote?: string;
}

export interface BaseConversionError {
  ok: false;
  error: string;
}

export type BaseConversionOutcome = BaseConversionResult | BaseConversionError;

export interface ParsedBaseNumber {
  isNegative: boolean;
  intPart: bigint;
  normalizedIntDigits: string;
  fracNum: bigint;
  fracDenom: bigint;
  normalizedFracDigits: string;
  hasFraction: boolean;
}

export function parseBaseNumber(
  rawInput: string,
  base: NumberBase
): { ok: true; value: ParsedBaseNumber } | { ok: false; error: string } {
  const trimmed = rawInput.trim().replace(/\s+/g, '');
  if (!trimmed) {
    return { ok: false, error: `Enter a ${getBaseName(base).toLowerCase()} number.` };
  }

  let isNegative = false;
  let body = trimmed;

  if (body.startsWith('-')) {
    isNegative = true;
    body = body.slice(1);
  } else if (body.startsWith('+')) {
    body = body.slice(1);
  }

  if (base === 2 && /^0b/i.test(body)) body = body.slice(2);
  if (base === 8 && /^0o/i.test(body)) body = body.slice(2);
  if (base === 16 && /^0x/i.test(body)) body = body.slice(2);

  if (!body || body === '.') {
    return { ok: false, error: `Enter valid ${getBaseName(base).toLowerCase()} digits.` };
  }

  const parts = body.split('.');
  if (parts.length > 2) {
    return { ok: false, error: 'Only one decimal/radix point (.) is allowed.' };
  }

  const rawInt = parts[0] === '' ? '0' : parts[0];
  const rawFrac = parts[1];

  if (parts.length === 2 && (!rawFrac || rawFrac.length === 0)) {
    return { ok: false, error: 'Enter digits after the radix point (.).' };
  }

  const pattern = getBasePattern(base);
  const meta = NUMBER_BASES.find((b) => b.base === base);
  if (!pattern.test(rawInt) || (rawFrac !== undefined && !pattern.test(rawFrac))) {
    return {
      ok: false,
      error: `Invalid ${getBaseName(base)} input. Allowed: ${meta?.allowedDescription ?? 'valid digits'}.`,
    };
  }

  const upperInt = rawInt.toUpperCase();
  const baseBig = BigInt(base);
  let intPart = 0n;
  for (const ch of upperInt) {
    intPart = intPart * baseBig + BigInt(DIGITS.indexOf(ch));
  }
  const normalizedIntDigits = intPart === 0n ? '0' : upperInt.replace(/^0+/, '') || '0';

  let fracNum = 0n;
  let fracDenom = 1n;
  let normalizedFracDigits = '';
  let hasFraction = false;

  if (rawFrac !== undefined) {
    const upperFrac = rawFrac.toUpperCase();
    for (const ch of upperFrac) {
      fracNum = fracNum * baseBig + BigInt(DIGITS.indexOf(ch));
      fracDenom *= baseBig;
    }
    normalizedFracDigits = upperFrac.replace(/0+$/, '');
    if (fracNum === 0n) {
      fracDenom = 1n;
    } else {
      hasFraction = true;
    }
  }

  const effectiveNegative = isNegative && (intPart !== 0n || fracNum !== 0n);
  return {
    ok: true,
    value: {
      isNegative: effectiveNegative,
      intPart,
      normalizedIntDigits,
      fracNum,
      fracDenom,
      normalizedFracDigits,
      hasFraction,
    },
  };
}

function formatFractionInBase(
  fracNum: bigint,
  fracDenom: bigint,
  toBase: NumberBase,
  precision: number
): { fracDigits: string; exact: boolean; steps: string[] } {
  if (fracNum === 0n) {
    return { fracDigits: '', exact: true, steps: [] };
  }

  const clampedPrecision = Math.max(1, Math.min(24, Math.floor(precision)));
  const baseBig = BigInt(toBase);
  let rem = fracNum;
  let digits = '';
  const steps: string[] = [];

  for (let i = 0; i < clampedPrecision && rem > 0n; i += 1) {
    const prod = rem * baseBig;
    const digitVal = Number(prod / fracDenom);
    const nextRem = prod % fracDenom;
    const ch = DIGITS[digitVal];
    digits += ch;
    if (steps.length < 6) {
      steps.push(
        `(${rem.toString()}/${fracDenom.toString()}) × ${toBase} → digit ${ch}, rem ${nextRem.toString()}/${fracDenom.toString()}`
      );
    }
    rem = nextRem;
  }

  if (steps.length === 6 && rem > 0n) {
    steps.push(`… (continued up to ${clampedPrecision} fractional digits)`);
  }

  const exact = rem === 0n;
  const trimmedDigits = digits.replace(/0+$/, '');
  return { fracDigits: trimmedDigits, exact, steps };
}

function formatParsedInBase(
  parsed: ParsedBaseNumber,
  toBase: NumberBase,
  precision: number
): { formatted: string; exact: boolean; fracSteps: string[] } {
  const intStr = formatBigIntInBase(parsed.intPart, toBase);
  if (!parsed.hasFraction) {
    const signed = parsed.isNegative && parsed.intPart !== 0n ? `-${intStr}` : intStr;
    return { formatted: signed, exact: true, fracSteps: [] };
  }

  const fracRes = formatFractionInBase(parsed.fracNum, parsed.fracDenom, toBase, precision);
  const combined = fracRes.fracDigits.length > 0 ? `${intStr}.${fracRes.fracDigits}` : intStr;
  const nonZero = parsed.intPart !== 0n || fracRes.fracDigits.length > 0;
  const signed = parsed.isNegative && nonZero ? `-${combined}` : combined;
  return { formatted: signed, exact: fracRes.exact, fracSteps: fracRes.steps };
}

function buildToDecimalStep(digits: string, fromBase: NumberBase, isNegative: boolean): string {
  if (fromBase === 10) {
    return `Integer part in Decimal: ${isNegative ? '-' : ''}${digits}`;
  }
  const parsed = parseBaseBigInt(digits, fromBase);
  const absDec = parsed.ok ? formatBigIntInBase(parsed.value, 10) : '';
  if (digits.length > 12) {
    return `Positional BigInt expansion in Base ${fromBase} (${digits.length} digits) → Decimal ${isNegative ? '-' : ''}${absDec}`;
  }

  const terms: string[] = [];
  const len = digits.length;
  for (let i = 0; i < len; i += 1) {
    const power = len - 1 - i;
    const digitVal = DIGITS.indexOf(digits[i]);
    terms.push(`${digitVal}×${fromBase}^${power}`);
  }
  const signNote = isNegative ? ' (apply negative sign)' : '';
  return `Integer to Decimal: ${terms.join(' + ')} = ${absDec}${signNote}`;
}

function buildFromDecimalSteps(absDecimal: bigint, toBase: NumberBase): string[] {
  if (toBase === 10 || absDecimal === 0n) {
    return [];
  }

  const steps: string[] = [];
  let current = absDecimal;
  const baseBig = BigInt(toBase);
  const maxSteps = 10;

  while (current > 0n && steps.length < maxSteps) {
    const quotient = current / baseBig;
    const rem = Number(current % baseBig);
    steps.push(`${current.toString()} ÷ ${toBase} = ${quotient.toString()} (rem ${DIGITS[rem]})`);
    current = quotient;
  }

  if (current > 0n) {
    steps.push('… (continued division by ' + toBase + ')');
  }

  return steps;
}

export function convertNumberBase(
  rawInput: string,
  fromBase: NumberBase,
  toBase: NumberBase,
  options?: { fractionalPrecision?: number }
): BaseConversionOutcome {
  const precision = Math.max(1, Math.min(24, Math.floor(options?.fractionalPrecision ?? 8)));
  const parsedRes = parseBaseNumber(rawInput, fromBase);
  if (!parsedRes.ok) {
    return parsedRes;
  }

  const parsed = parsedRes.value;
  const binRes = formatParsedInBase(parsed, 2, precision);
  const octRes = formatParsedInBase(parsed, 8, precision);
  const decRes = formatParsedInBase(parsed, 10, precision);
  const hexRes = formatParsedInBase(parsed, 16, precision);

  const allBases: Record<NumberBase, string> = {
    2: binRes.formatted,
    8: octRes.formatted,
    10: decRes.formatted,
    16: hexRes.formatted,
  };

  const targetRes =
    toBase === 2 ? binRes : toBase === 8 ? octRes : toBase === 10 ? decRes : hexRes;
  const isExact = targetRes.exact;

  const steps: string[] = [];
  if (fromBase === toBase && !parsed.hasFraction) {
    steps.push(`Source and target base are both ${getBaseName(fromBase)}: ${allBases[toBase]}`);
  } else if (fromBase === toBase && parsed.hasFraction) {
    steps.push(
      `Normalized ${getBaseName(fromBase)} input: ${parsed.isNegative ? '-' : ''}${parsed.normalizedIntDigits}.${parsed.normalizedFracDigits}`
    );
  } else {
    steps.push(buildToDecimalStep(parsed.normalizedIntDigits, fromBase, parsed.isNegative));
    if (toBase !== 10 && parsed.intPart > 0n) {
      const divSteps = buildFromDecimalSteps(parsed.intPart, toBase);
      if (divSteps.length > 0) {
        steps.push(`Divide integer magnitude by ${toBase} (read remainders bottom-up):`);
        steps.push(...divSteps);
      }
    }
    if (parsed.hasFraction) {
      steps.push(
        `Fractional rational value = ${parsed.fracNum.toString()} / ${parsed.fracDenom.toString()} (multiply repeatedly by ${toBase}, up to ${precision} digits):`
      );
      steps.push(...targetRes.fracSteps);
    }
    if (parsed.isNegative) {
      steps.push(`Restore negative sign → ${allBases[toBase]}`);
    }
  }

  let limitationNote: string | undefined;
  if (parsed.hasFraction && !isExact) {
    limitationNote = `Fractional expansion in Base ${toBase} does not terminate cleanly within ${precision} digits (truncated, not rounded). Binary arithmetic supports integers only.`;
    steps.push(limitationNote);
  } else if (parsed.normalizedIntDigits.length > 16) {
    limitationNote = 'Integer conversion uses exact arbitrary-precision BigInt (no 53-bit IEEE-754 precision loss).';
  }

  return {
    ok: true,
    fromBase,
    toBase,
    inputFormatted: allBases[fromBase],
    outputFormatted: allBases[toBase],
    decimalValue: allBases[10],
    allBases,
    steps,
    hasFraction: parsed.hasFraction,
    fractionalPrecision: precision,
    isExact,
    limitationNote,
  };
}

export interface BinaryArithmeticResult {
  ok: true;
  leftBinary: string;
  rightBinary: string;
  operator: BinaryOperator;
  resultBinary: string;
  resultDecimal: string;
  remainderBinary?: string;
  remainderDecimal?: string;
  steps: string[];
}

export type BinaryArithmeticOutcome = BinaryArithmeticResult | { ok: false; error: string };

export function binaryArithmetic(
  leftRaw: string,
  operator: BinaryOperator,
  rightRaw: string
): BinaryArithmeticOutcome {
  const left = parseBaseBigInt(leftRaw, 2);
  if (!left.ok) {
    return { ok: false, error: `First operand: ${left.error}` };
  }

  const right = parseBaseBigInt(rightRaw, 2);
  if (!right.ok) {
    return { ok: false, error: `Second operand: ${right.error}` };
  }

  const leftBin = formatBigIntInBase(left.value, 2);
  const rightBin = formatBigIntInBase(right.value, 2);

  if (operator === '÷' && right.value === 0n) {
    return { ok: false, error: 'Binary division by zero is undefined.' };
  }

  let resultVal = 0n;
  let remainderVal: bigint | undefined;

  switch (operator) {
    case '+':
      resultVal = left.value + right.value;
      break;
    case '-':
      resultVal = left.value - right.value;
      break;
    case '×':
      resultVal = left.value * right.value;
      break;
    case '÷':
      resultVal = left.value / right.value;
      remainderVal = left.value % right.value;
      break;
  }

  const resultBinary = formatBigIntInBase(resultVal, 2);
  const resultDecimal = resultVal.toString();

  const steps: string[] = [
    `Convert operands to Decimal: ${leftBin}₂ = ${left.value.toString()}₁₀, ${rightBin}₂ = ${right.value.toString()}₁₀`,
    `Compute ${left.value.toString()} ${operator} ${right.value.toString()} = ${resultDecimal}₁₀`,
    `Convert result to Binary: ${resultDecimal}₁₀ = ${resultBinary}₂`,
  ];

  if (remainderVal !== undefined && remainderVal !== 0n) {
    const remBin = formatBigIntInBase(remainderVal, 2);
    steps.push(`Integer division remainder: ${remBin}₂ (${remainderVal.toString()}₁₀)`);
    return {
      ok: true,
      leftBinary: leftBin,
      rightBinary: rightBin,
      operator,
      resultBinary,
      resultDecimal,
      remainderBinary: remBin,
      remainderDecimal: remainderVal.toString(),
      steps,
    };
  }

  return {
    ok: true,
    leftBinary: leftBin,
    rightBinary: rightBin,
    operator,
    resultBinary,
    resultDecimal,
    steps,
  };
}
