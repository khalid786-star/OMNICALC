import {
  addBigDecimal,
  bigDecimalToPlainString,
  divBigDecimal,
  factorialBigInt,
  formatBigDecimal,
  modBigDecimal,
  mulBigDecimal,
  parseBigDecimal,
  powBigDecimalInt,
  subBigDecimal,
  type BigDecimal,
} from './number-format';

export type AngleMode = 'DEG' | 'RAD';

export interface EvaluationOptions {
  angleMode?: AngleMode;
  decimalPrecision?: number;
  scientificNotation?: boolean;
  thousandsGrouping?: boolean;
}

export interface EvaluationResult {
  ok: true;
  value: number;
  formatted: string;
  displayFormatted: string;
  fullResult: string;
  isExact: boolean;
}

export interface EvaluationError {
  ok: false;
  error: string;
}

export type EvaluationOutcome = EvaluationResult | EvaluationError;

type Token =
  | { type: 'number'; value: number; raw: string }
  | { type: 'constant'; name: 'pi' | 'e' }
  | { type: 'ident'; name: string }
  | { type: 'op'; op: '+' | '-' | '*' | '/' | '^' | 'mod' }
  | { type: 'postfix'; op: '!' | '%' }
  | { type: 'comma' }
  | { type: 'lparen' }
  | { type: 'rparen' };

const SUPPORTED_FUNCTIONS = new Set([
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'sinh',
  'cosh',
  'tanh',
  'asinh',
  'acosh',
  'atanh',
  'log',
  'ln',
  'sqrt',
  'root',
  'abs',
]);

class CalculationSyntaxError extends Error {}
class CalculationMathError extends Error {}

function normalizeExpression(raw: string): string {
  return raw
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll('−', '-')
    .replaceAll('–', '-')
    .replaceAll('π', 'pi')
    .replaceAll('√', 'sqrt')
    .replaceAll('sin⁻¹', 'asin')
    .replaceAll('cos⁻¹', 'acos')
    .replaceAll('tan⁻¹', 'atan')
    .trim();
}

function tokenize(input: string): Token[] {
  const expr = normalizeExpression(input);
  if (!expr) {
    throw new CalculationSyntaxError('Enter an expression.');
  }

  const tokens: Token[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];

    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    // Number literal (supports decimals and scientific E-notation like 1e-5)
    if (/[0-9.]/.test(ch)) {
      const start = i;
      let dotCount = 0;
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        if (expr[i] === '.') {
          dotCount += 1;
          if (dotCount > 1) {
            throw new CalculationSyntaxError('Invalid decimal number.');
          }
        }
        i += 1;
      }

      // Optional scientific notation exponent (e.g. 2.5e-4), only when followed by digit or sign+digit
      if (
        i < expr.length &&
        (expr[i] === 'e' || expr[i] === 'E') &&
        ((i + 1 < expr.length && /[0-9]/.test(expr[i + 1])) ||
          (i + 2 < expr.length && (expr[i + 1] === '+' || expr[i + 1] === '-') && /[0-9]/.test(expr[i + 2])))
      ) {
        i += 1;
        if (expr[i] === '+' || expr[i] === '-') {
          i += 1;
        }
        while (i < expr.length && /[0-9]/.test(expr[i])) {
          i += 1;
        }
      }

      const rawNum = expr.slice(start, i);
      if (rawNum === '.') {
        throw new CalculationSyntaxError('Invalid decimal point.');
      }
      const parsed = Number(rawNum);
      const exactParsed = parseBigDecimal(rawNum);
      if (!exactParsed && !Number.isFinite(parsed)) {
        throw new CalculationMathError('Number is out of range.');
      }
      tokens.push({ type: 'number', value: parsed, raw: rawNum });
      continue;
    }

    // Identifiers (functions, constants, mod)
    if (/[a-zA-Z]/.test(ch)) {
      const start = i;
      while (i < expr.length && /[a-zA-Z]/.test(expr[i])) {
        i += 1;
      }
      const word = expr.slice(start, i).toLowerCase();

      if (word === 'pi') {
        tokens.push({ type: 'constant', name: 'pi' });
      } else if (word === 'e') {
        tokens.push({ type: 'constant', name: 'e' });
      } else if (word === 'mod') {
        tokens.push({ type: 'op', op: 'mod' });
      } else if (SUPPORTED_FUNCTIONS.has(word)) {
        tokens.push({ type: 'ident', name: word });
      } else {
        throw new CalculationSyntaxError(`Unknown function or symbol: "${word}".`);
      }
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ type: 'op', op: ch });
      i += 1;
      continue;
    }

    if (ch === '!' || ch === '%') {
      tokens.push({ type: 'postfix', op: ch });
      i += 1;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i += 1;
      continue;
    }

    if (ch === ',') {
      tokens.push({ type: 'comma' });
      i += 1;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i += 1;
      continue;
    }

    throw new CalculationSyntaxError(`Unexpected character: "${ch}".`);
  }

  return insertImplicitMultiplication(tokens);
}

function isValueEnd(token: Token): boolean {
  return (
    token.type === 'number' ||
    token.type === 'constant' ||
    token.type === 'rparen' ||
    token.type === 'postfix'
  );
}

function isValueStart(token: Token): boolean {
  return (
    token.type === 'number' ||
    token.type === 'constant' ||
    token.type === 'ident' ||
    token.type === 'lparen'
  );
}

function insertImplicitMultiplication(tokens: Token[]): Token[] {
  const result: Token[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const current = tokens[i];
    if (result.length > 0) {
      const prev = result[result.length - 1];
      if (isValueEnd(prev) && isValueStart(current)) {
        result.push({ type: 'op', op: '*' });
      }
    }
    result.push(current);
  }
  return result;
}

function factorial(n: number): number {
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) {
    throw new CalculationMathError('Factorial requires a non-negative integer.');
  }
  if (n > 170) {
    throw new CalculationMathError('Factorial input exceeds maximum limit (170).');
  }
  let acc = 1;
  for (let i = 2; i <= n; i += 1) {
    acc *= i;
  }
  return acc;
}

function toRadians(value: number, angleMode: AngleMode): number {
  return angleMode === 'DEG' ? (value * Math.PI) / 180 : value;
}

function fromRadians(radians: number, angleMode: AngleMode): number {
  return angleMode === 'DEG' ? (radians * 180) / Math.PI : radians;
}

class ExpressionParser {
  private pos = 0;
  private readonly tokens: Token[];
  private readonly angleMode: AngleMode;

  constructor(tokens: Token[], angleMode: AngleMode) {
    this.tokens = tokens;
    this.angleMode = angleMode;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    const token = this.tokens[this.pos];
    this.pos += 1;
    return token;
  }

  parse(): number {
    const value = this.parseAddSub();
    if (this.pos < this.tokens.length) {
      throw new CalculationSyntaxError('Invalid expression syntax.');
    }
    if (!Number.isFinite(value)) {
      throw new CalculationMathError('Result is undefined or out of range.');
    }
    return value;
  }

  private parseAddSub(): number {
    let left = this.parseMulDiv();
    while (true) {
      const token = this.peek();
      if (token?.type === 'op' && (token.op === '+' || token.op === '-')) {
        this.consume();
        const right = this.parseMulDiv();
        left = token.op === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  private parseMulDiv(): number {
    let left = this.parseUnary();
    while (true) {
      const token = this.peek();
      if (
        token?.type === 'op' &&
        (token.op === '*' || token.op === '/' || token.op === 'mod')
      ) {
        this.consume();
        const right = this.parseUnary();
        if (token.op === '*') {
          left = left * right;
        } else if (token.op === '/') {
          if (right === 0) {
            throw new CalculationMathError('Division by zero is undefined.');
          }
          left = left / right;
        } else {
          if (right === 0) {
            throw new CalculationMathError('Modulo by zero is undefined.');
          }
          left = left % right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  private parseUnary(): number {
    const token = this.peek();
    if (token?.type === 'op' && (token.op === '+' || token.op === '-')) {
      this.consume();
      const operand = this.parseUnary();
      return token.op === '-' ? -operand : operand;
    }
    return this.parsePower();
  }

  private parsePower(): number {
    const base = this.parsePostfix();
    const token = this.peek();
    if (token?.type === 'op' && token.op === '^') {
      this.consume();
      // Right-associative exponentiation, allowing unary signs in exponents (e.g. 2^-3)
      const exponent = this.parseUnary();
      if (base === 0 && exponent < 0) {
        throw new CalculationMathError('Division by zero in negative exponent.');
      }
      const result = Math.pow(base, exponent);
      if (Number.isNaN(result)) {
        throw new CalculationMathError('Invalid exponentiation (complex result).');
      }
      if (!Number.isFinite(result)) {
        throw new CalculationMathError('Exponentiation result is out of range.');
      }
      return result;
    }
    return base;
  }

  private parsePostfix(): number {
    let value = this.parsePrimary();
    while (true) {
      const token = this.peek();
      if (token?.type === 'postfix') {
        this.consume();
        if (token.op === '!') {
          value = factorial(value);
        } else if (token.op === '%') {
          value = value / 100;
        }
      } else {
        break;
      }
    }
    return value;
  }

  private parsePrimary(): number {
    const token = this.peek();
    if (!token) {
      throw new CalculationSyntaxError('Incomplete expression.');
    }

    if (token.type === 'number') {
      this.consume();
      return token.value;
    }

    if (token.type === 'constant') {
      this.consume();
      return token.name === 'pi' ? Math.PI : Math.E;
    }

    if (token.type === 'ident') {
      this.consume();
      const next = this.peek();
      if (!next || next.type !== 'lparen') {
        throw new CalculationSyntaxError(`Expected "(" after ${token.name}.`);
      }
      this.consume(); // '('
      const arg = this.parseAddSub();
      if (token.name === 'root') {
        if (this.peek()?.type !== 'comma') {
          throw new CalculationSyntaxError('root(n, x) requires two arguments separated by ",".');
        }
        this.consume(); // ','
        const radicand = this.parseAddSub();
        const closing = this.peek();
        if (!closing || closing.type !== 'rparen') {
          throw new CalculationSyntaxError('Missing closing parenthesis ")".');
        }
        this.consume(); // ')'
        if (arg === 0) {
          throw new CalculationMathError('0th root is undefined.');
        }
        if (radicand < 0) {
          if (Number.isInteger(arg) && Math.abs(arg % 2) === 1) {
            return -Math.pow(-radicand, 1 / arg);
          }
          throw new CalculationMathError('Even root of a negative number is undefined.');
        }
        return Math.pow(radicand, 1 / arg);
      }
      const closing = this.peek();
      if (!closing || closing.type !== 'rparen') {
        throw new CalculationSyntaxError('Missing closing parenthesis ")".');
      }
      this.consume(); // ')'
      return this.applyFunction(token.name, arg);
    }

    if (token.type === 'lparen') {
      this.consume();
      if (this.peek()?.type === 'rparen') {
        throw new CalculationSyntaxError('Empty parentheses "()" are not valid.');
      }
      const value = this.parseAddSub();
      const closing = this.peek();
      if (!closing || closing.type !== 'rparen') {
        throw new CalculationSyntaxError('Missing closing parenthesis ")".');
      }
      this.consume();
      return value;
    }

    throw new CalculationSyntaxError('Unexpected token in expression.');
  }

  private applyFunction(name: string, arg: number): number {
    switch (name) {
      case 'sin': {
        const val = Math.sin(toRadians(arg, this.angleMode));
        return Math.abs(val) < 1e-12 ? 0 : val;
      }
      case 'cos': {
        const val = Math.cos(toRadians(arg, this.angleMode));
        return Math.abs(val) < 1e-12 ? 0 : val;
      }
      case 'tan': {
        const rad = toRadians(arg, this.angleMode);
        if (Math.abs(Math.cos(rad)) < 1e-12) {
          throw new CalculationMathError('Tangent is undefined at this angle.');
        }
        const val = Math.tan(rad);
        return Math.abs(val) < 1e-12 ? 0 : val;
      }
      case 'asin': {
        if (arg < -1 || arg > 1) {
          throw new CalculationMathError('sin⁻¹ input must be between -1 and 1.');
        }
        return fromRadians(Math.asin(arg), this.angleMode);
      }
      case 'acos': {
        if (arg < -1 || arg > 1) {
          throw new CalculationMathError('cos⁻¹ input must be between -1 and 1.');
        }
        return fromRadians(Math.acos(arg), this.angleMode);
      }
      case 'atan':
        return fromRadians(Math.atan(arg), this.angleMode);
      case 'sinh': {
        const val = Math.sinh(arg);
        if (!Number.isFinite(val)) throw new CalculationMathError('sinh result is out of range.');
        return Math.abs(val) < 1e-12 ? 0 : val;
      }
      case 'cosh': {
        const val = Math.cosh(arg);
        if (!Number.isFinite(val)) throw new CalculationMathError('cosh result is out of range.');
        return val;
      }
      case 'tanh': {
        const val = Math.tanh(arg);
        return Math.abs(val) < 1e-12 ? 0 : val;
      }
      case 'asinh':
        return Math.asinh(arg);
      case 'acosh': {
        if (arg < 1) {
          throw new CalculationMathError('acosh input must be ≥ 1.');
        }
        return Math.acosh(arg);
      }
      case 'atanh': {
        if (arg <= -1 || arg >= 1) {
          throw new CalculationMathError('atanh input must be between -1 and 1.');
        }
        return Math.atanh(arg);
      }
      case 'log': {
        if (arg <= 0) {
          throw new CalculationMathError('log input must be greater than zero.');
        }
        return Math.log10(arg);
      }
      case 'ln': {
        if (arg <= 0) {
          throw new CalculationMathError('ln input must be greater than zero.');
        }
        return Math.log(arg);
      }
      case 'sqrt': {
        if (arg < 0) {
          throw new CalculationMathError('Square root of a negative number is undefined.');
        }
        return Math.sqrt(arg);
      }
      case 'abs':
        return Math.abs(arg);
      default:
        throw new CalculationSyntaxError(`Unsupported function: "${name}".`);
    }
  }
}

function bigDecimalToJsNumber(dec: BigDecimal): number {
  return Number(bigDecimalToPlainString(dec, true));
}

class ExactDecimalParser {
  private pos = 0;
  private readonly tokens: Token[];
  public isExact = true;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    const token = this.tokens[this.pos];
    this.pos += 1;
    return token;
  }

  tryParse(): { ok: true; value: BigDecimal; isExact: boolean } | { ok: false; reason: 'fallback' | 'error'; error?: string } {
    try {
      const value = this.parseAddSub();
      if (this.pos < this.tokens.length) {
        return { ok: false, reason: 'error', error: 'Invalid expression syntax.' };
      }
      return { ok: true, value, isExact: this.isExact };
    } catch (err) {
      if (err instanceof CalculationSyntaxError || err instanceof CalculationMathError) {
        return { ok: false, reason: 'error', error: err.message };
      }
      return { ok: false, reason: 'fallback' };
    }
  }

  private parseAddSub(): BigDecimal {
    let left = this.parseMulDiv();
    while (true) {
      const token = this.peek();
      if (token?.type === 'op' && (token.op === '+' || token.op === '-')) {
        this.consume();
        const right = this.parseMulDiv();
        left = token.op === '+' ? addBigDecimal(left, right) : subBigDecimal(left, right);
      } else {
        break;
      }
    }
    return left;
  }

  private parseMulDiv(): BigDecimal {
    let left = this.parseUnary();
    while (true) {
      const token = this.peek();
      if (token?.type === 'op' && (token.op === '*' || token.op === '/' || token.op === 'mod')) {
        this.consume();
        const right = this.parseUnary();
        if (token.op === '*') {
          left = mulBigDecimal(left, right);
        } else if (token.op === '/') {
          if (right.coeff === 0n) {
            throw new CalculationMathError('Division by zero is undefined.');
          }
          const divRes = divBigDecimal(left, right, 24);
          if (!divRes.isExact) this.isExact = false;
          left = divRes.value;
        } else {
          if (right.coeff === 0n) {
            throw new CalculationMathError('Modulo by zero is undefined.');
          }
          left = modBigDecimal(left, right);
        }
      } else {
        break;
      }
    }
    return left;
  }

  private parseUnary(): BigDecimal {
    const token = this.peek();
    if (token?.type === 'op' && (token.op === '+' || token.op === '-')) {
      this.consume();
      const operand = this.parseUnary();
      return token.op === '-' ? { coeff: -operand.coeff, scale: operand.scale } : operand;
    }
    return this.parsePower();
  }

  private parsePower(): BigDecimal {
    const base = this.parsePostfix();
    const token = this.peek();
    if (token?.type === 'op' && token.op === '^') {
      this.consume();
      const exponent = this.parseUnary();
      if (exponent.scale !== 0) {
        throw new Error('Fallback for fractional exponent');
      }
      const expNum = Number(exponent.coeff);
      if (!Number.isSafeInteger(expNum) || Math.abs(expNum) > 1000) {
        throw new Error('Fallback for extreme exponent');
      }
      if (base.coeff === 0n && expNum < 0) {
        throw new CalculationMathError('Division by zero in negative exponent.');
      }
      const powRes = powBigDecimalInt(base, expNum, 24);
      if (!powRes.isExact) this.isExact = false;
      return powRes.value;
    }
    return base;
  }

  private parsePostfix(): BigDecimal {
    let value = this.parsePrimary();
    while (true) {
      const token = this.peek();
      if (token?.type === 'postfix') {
        this.consume();
        if (token.op === '!') {
          if (value.scale !== 0) {
            throw new CalculationMathError('Factorial requires a non-negative integer.');
          }
          const n = Number(value.coeff);
          if (value.coeff < 0n) {
            throw new CalculationMathError('Factorial requires a non-negative integer.');
          }
          if (n > 500 || !Number.isSafeInteger(n)) {
            throw new CalculationMathError('Factorial input exceeds maximum limit (500).');
          }
          value = { coeff: factorialBigInt(n), scale: 0 };
        } else if (token.op === '%') {
          value = mulBigDecimal(value, { coeff: 1n, scale: 2 });
        }
      } else {
        break;
      }
    }
    return value;
  }

  private parsePrimary(): BigDecimal {
    const token = this.peek();
    if (!token) {
      throw new CalculationSyntaxError('Incomplete expression.');
    }
    if (token.type === 'number') {
      this.consume();
      const parsed = parseBigDecimal(token.raw);
      if (!parsed) throw new Error('Fallback number');
      return parsed;
    }
    if (token.type === 'constant' || token.type === 'ident') {
      throw new Error('Fallback transcendental');
    }
    if (token.type === 'lparen') {
      this.consume();
      if (this.peek()?.type === 'rparen') {
        throw new CalculationSyntaxError('Empty parentheses "()" are not valid.');
      }
      const value = this.parseAddSub();
      const closing = this.peek();
      if (!closing || closing.type !== 'rparen') {
        throw new CalculationSyntaxError('Missing closing parenthesis ")".');
      }
      this.consume();
      return value;
    }
    throw new CalculationSyntaxError('Unexpected token in expression.');
  }
}

export function formatCalculatedNumber(
  value: number,
  decimalPrecision = 8,
  scientificNotation = false
): string {
  const clampedPrecision = Math.max(0, Math.min(12, Math.floor(decimalPrecision)));

  if (!Number.isFinite(value)) {
    return 'Undefined';
  }

  const normalized = Object.is(value, -0) || Math.abs(value) < 1e-14 ? 0 : value;
  const abs = Math.abs(normalized);

  if (
    abs > 0 &&
    (scientificNotation || abs >= 1e15 || abs < Math.pow(10, -Math.max(clampedPrecision, 6)))
  ) {
    const expStr = normalized.toExponential(Math.min(clampedPrecision, 8));
    return expStr.replace(/\.?0+e/, 'e');
  }

  const fixed = normalized.toFixed(clampedPrecision);
  if (!fixed.includes('.')) {
    return fixed;
  }
  const trimmed = fixed.replace(/\.?0+$/, '');
  return trimmed === '-0' ? '0' : trimmed;
}

export function evaluateExpression(
  expression: string,
  options: EvaluationOptions = {}
): EvaluationOutcome {
  const angleMode: AngleMode = options.angleMode ?? 'DEG';
  const decimalPrecision = options.decimalPrecision ?? 8;
  const scientificNotation = Boolean(options.scientificNotation);
  const thousandsGrouping = options.thousandsGrouping ?? true;

  try {
    const tokens = tokenize(expression);
    const hasTranscendental = tokens.some(
      (t) => t.type === 'constant' || t.type === 'ident'
    );

    if (!hasTranscendental) {
      const exactParser = new ExactDecimalParser(tokens);
      const exactResult = exactParser.tryParse();
      if (exactResult.ok) {
        const fullResult = bigDecimalToPlainString(exactResult.value, true);
        const formatted = formatBigDecimal(exactResult.value, {
          decimalPrecision,
          thousandsSeparator: false,
          trimTrailingZeros: true,
          scientificNotation,
        });
        const displayFormatted = formatBigDecimal(exactResult.value, {
          decimalPrecision,
          thousandsSeparator: thousandsGrouping,
          trimTrailingZeros: true,
          scientificNotation,
        });
        return {
          ok: true,
          value: bigDecimalToJsNumber(exactResult.value),
          formatted,
          displayFormatted,
          fullResult,
          isExact: exactResult.isExact,
        };
      }
      if (exactResult.reason === 'error' && exactResult.error) {
        return { ok: false, error: exactResult.error };
      }
    }

    const parser = new ExpressionParser(tokens, angleMode);
    const value = parser.parse();
    const formatted = formatCalculatedNumber(value, decimalPrecision, scientificNotation);
    const displayFormatted = formatBigDecimalOrFallback(
      value,
      decimalPrecision,
      scientificNotation,
      thousandsGrouping
    );
    return {
      ok: true,
      value,
      formatted,
      displayFormatted,
      fullResult: formatted,
      isExact: false,
    };
  } catch (error) {
    if (error instanceof CalculationSyntaxError || error instanceof CalculationMathError) {
      return { ok: false, error: error.message };
    }
    return { ok: false, error: 'Unable to evaluate expression.' };
  }
}

function formatBigDecimalOrFallback(
  value: number,
  decimalPrecision: number,
  scientificNotation: boolean,
  thousandsGrouping = true
): string {
  const plain = formatCalculatedNumber(value, decimalPrecision, scientificNotation);
  if (scientificNotation || /[eE]/.test(plain)) {
    return plain;
  }
  const parsed = parseBigDecimal(plain);
  if (!parsed) return plain;
  return formatBigDecimal(parsed, {
    decimalPrecision,
    thousandsSeparator: thousandsGrouping,
    trimTrailingZeros: true,
    scientificNotation: false,
  });
}

export function toggleLastNumberSign(expression: string): string {
  const trimmed = expression.trimEnd();
  if (!trimmed) {
    return '-';
  }

  // Match a trailing parenthesized negative like (-5.2)
  const negParenMatch = trimmed.match(/\(-([0-9.]+)\)$/);
  if (negParenMatch && negParenMatch.index !== undefined) {
    return trimmed.slice(0, negParenMatch.index) + negParenMatch[1];
  }

  // Match a leading negative number at start of expression
  const leadingNegMatch = trimmed.match(/^-([0-9.]+)$/);
  if (leadingNegMatch) {
    return leadingNegMatch[1];
  }

  // Match a trailing positive number
  const trailingNumMatch = trimmed.match(/([0-9.]+)$/);
  if (trailingNumMatch && trailingNumMatch.index !== undefined) {
    const num = trailingNumMatch[1];
    const prefix = trimmed.slice(0, trailingNumMatch.index);
    if (!prefix) {
      return `-${num}`;
    }
    const prevChar = prefix[prefix.length - 1];
    if (prevChar === '(') {
      return `${prefix}-${num}`;
    }
    return `${prefix}(-${num})`;
  }

  return trimmed;
}
