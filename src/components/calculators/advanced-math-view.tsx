import * as Clipboard from 'expo-clipboard';
import { Check, Copy } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { FormulaResultCard } from '@/components/calculators/formula-result-card';
import { CalculateButton } from '@/components/ui/calculate-button';
import { TactilePressable as Pressable } from '@/components/ui/tactile-pressable';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { useTransientFlag } from '@/hooks/use-transient-flag';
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
  type LogRuleType,
  type MatrixOperation,
  type MatrixOutcome,
  type MatrixSize,
  type PhysicsOutcome,
} from '@/engines/advanced-math-engine';
import {
  calculateHcfLcm,
  checkPrimeNumber,
} from '@/engines/special-calculators-engine';

interface AdvancedMathViewProps {
  categoryId: string;
  categoryName: string;
  initialTopic?: string;
  lockTopic?: boolean;
}

type MathTopicId = 'algebra' | 'exp-log' | 'series' | 'number-theory' | 'matrices';
type AlgebraSub = 'linear' | 'quadratic' | 'polynomial' | 'factorise';
type ExpLogSub = 'exponent' | 'root' | 'logarithm' | 'rules';
type SeriesSub = 'ap' | 'gp';
type NumberTheorySub = 'gcd-lcm' | 'prime-factors' | 'divisibility';

const MATH_TOPICS: { id: MathTopicId; label: string }[] = [
  { id: 'algebra', label: 'Algebra' },
  { id: 'exp-log', label: 'Exp & Log' },
  { id: 'series', label: 'Sequence & Series' },
  { id: 'number-theory', label: 'Number Theory' },
  { id: 'matrices', label: 'Matrices' },
];

const DEFAULT_MATRIX_A = [
  ['2', '1', '0'],
  ['5', '3', '1'],
  ['1', '2', '4'],
];

const DEFAULT_MATRIX_B = [
  ['1', '4', '2'],
  ['0', '2', '3'],
  ['3', '1', '1'],
];

export function AdvancedMathView({
  categoryId,
  categoryName,
  initialTopic,
  lockTopic = false,
}: AdvancedMathViewProps) {
  const { colors, decimalPrecision, recordCalculation } = useAppContext();

  const [topic, setTopic] = useState<MathTopicId>(
    (MATH_TOPICS.some((t) => t.id === initialTopic) ? initialTopic : 'algebra') as MathTopicId
  );
  const [outcome, setOutcome] = useState<PhysicsOutcome | null>(null);
  const [matrixOutcome, setMatrixOutcome] = useState<MatrixOutcome | null>(null);
  const { activeKey: matrixCopiedKey, trigger: triggerMatrixCopied } = useTransientFlag(1400);
  const matrixCopied = matrixCopiedKey !== null;

  // Algebra
  const [algSub, setAlgSub] = useState<AlgebraSub>('quadratic');
  const [algA, setAlgA] = useState('1');
  const [algB, setAlgB] = useState('-5');
  const [algC, setAlgC] = useState('6');
  const [polyCoeffs, setPolyCoeffs] = useState('2, -3, 0, 5');
  const [polyX, setPolyX] = useState('2');

  // Exponents & Logs
  const [expSub, setExpSub] = useState<ExpLogSub>('exponent');
  const [expBase, setExpBase] = useState('2');
  const [expPow, setExpPow] = useState('8');
  const [rootVal, setRootVal] = useState('27');
  const [rootDeg, setRootDeg] = useState('3');
  const [logMode, setLogMode] = useState<'log10' | 'ln' | 'custom'>('log10');
  const [logArg, setLogArg] = useState('100');
  const [logBase, setLogBase] = useState('2');
  const [logRule, setLogRule] = useState<LogRuleType>('product');
  const [ruleM, setRuleM] = useState('8');
  const [ruleN, setRuleN] = useState('4');

  // Series
  const [seriesSub, setSeriesSub] = useState<SeriesSub>('ap');
  const [seqFirst, setSeqFirst] = useState('3');
  const [seqStep, setSeqStep] = useState('5');
  const [seqN, setSeqN] = useState('10');

  // Number Theory
  const [ntSub, setNtSub] = useState<NumberTheorySub>('gcd-lcm');
  const [ntList, setNtList] = useState('24, 36, 60');
  const [ntPrime, setNtPrime] = useState('360');
  const [divA, setDivA] = useState('144');
  const [divB, setDivB] = useState('12');

  // Matrices
  const [matrixSize, setMatrixSize] = useState<MatrixSize>(2);
  const [matrixOp, setMatrixOp] = useState<MatrixOperation>('add');
  const [matA, setMatA] = useState<string[][]>(DEFAULT_MATRIX_A);
  const [matB, setMatB] = useState<string[][]>(DEFAULT_MATRIX_B);

  const selectTopic = (next: MathTopicId) => {
    setTopic(next);
    setOutcome(null);
    setMatrixOutcome(null);
  };

  const updateMatrixCell = (
    target: 'A' | 'B',
    r: number,
    c: number,
    value: string
  ) => {
    const updater = (prev: string[][]) =>
      prev.map((row, ri) => (ri === r ? row.map((cell, ci) => (ci === c ? value : cell)) : row));
    if (target === 'A') setMatA(updater);
    else setMatB(updater);
  };

  const handleCalculate = () => {
    if (topic === 'matrices') {
      const mRes = solveMatrixOperation(matrixSize, matrixOp, matA, matB, Math.min(decimalPrecision, 6));
      setMatrixOutcome(mRes);
      setOutcome(null);
      if (mRes.ok) {
        void recordCalculation({
          expression: `${matrixSize}×${matrixSize} Matrix (${mRes.formula})`,
          result: mRes.summaryText,
          categoryId,
          categoryName,
        });
      }
      return;
    }

    setMatrixOutcome(null);
    let res: PhysicsOutcome;

    if (topic === 'algebra') {
      if (algSub === 'linear') {
        res = solveLinearEquation(algA, algB, algC, decimalPrecision);
      } else if (algSub === 'quadratic') {
        res = solveQuadraticEquation(algA, algB, algC, decimalPrecision);
      } else if (algSub === 'polynomial') {
        res = evaluatePolynomial(polyCoeffs, polyX, decimalPrecision);
      } else {
        res = factoriseQuadratic(algA, algB, algC);
      }
    } else if (topic === 'exp-log') {
      if (expSub === 'exponent') {
        res = solveExponent(expBase, expPow, decimalPrecision);
      } else if (expSub === 'root') {
        res = solveNthRoot(rootVal, rootDeg, decimalPrecision);
      } else if (expSub === 'logarithm') {
        res = solveLogarithm(logMode, logArg, logBase, decimalPrecision);
      } else {
        res = evaluateLogRule(logRule, logBase, ruleM, ruleN, decimalPrecision);
      }
    } else if (topic === 'series') {
      if (seriesSub === 'ap') {
        res = solveArithmeticProgression(seqFirst, seqStep, seqN, decimalPrecision);
      } else {
        res = solveGeometricProgression(seqFirst, seqStep, seqN, decimalPrecision);
      }
    } else {
      if (ntSub === 'gcd-lcm') {
        const hcfRes = calculateHcfLcm(ntList);
        res = hcfRes.ok
          ? {
              ok: true,
              formula: 'Euclidean GCD & LCM',
              substituted: `Integers: ${hcfRes.data.inputs.join(', ')}`,
              resultValue: Number(hcfRes.data.hcf),
              formattedResult: `GCD = ${hcfRes.data.hcf}, LCM = ${hcfRes.data.lcm}`,
              unit: 'number-theory',
            }
          : hcfRes;
      } else if (ntSub === 'prime-factors') {
        const pRes = checkPrimeNumber(ntPrime);
        res = pRes.ok
          ? {
              ok: true,
              formula: 'Prime Factorisation',
              substituted: `n = ${pRes.data.value} (${pRes.data.classification})`,
              resultValue: Number(pRes.data.value),
              formattedResult:
                pRes.data.primeFactors.length > 0
                  ? pRes.data.primeFactors.join(' × ')
                  : pRes.data.classification,
              unit: 'number-theory',
              extras: [{ label: 'Summary', value: pRes.data.explanation }],
            }
          : pRes;
      } else {
        res = checkDivisibility(divA, divB);
      }
    }

    setOutcome(res);
    if (res.ok) {
      void recordCalculation({
        expression: `${res.formula} (${res.substituted})`,
        result: res.formattedResult,
        categoryId,
        categoryName,
      });
    }
  };

  const handleCopyMatrix = async () => {
    if (!matrixOutcome || !matrixOutcome.ok) return;
    await Clipboard.setStringAsync(matrixOutcome.summaryText);
    triggerMatrixCopied('matrix');
  };

  const showMatrixB = matrixOp === 'add' || matrixOp === 'subtract' || matrixOp === 'multiply';

  return (
    <View style={styles.container}>
      {!lockTopic ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}>
          {MATH_TOPICS.map((t) => {
            const active = topic === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => selectTopic(t.id)}
                style={[
                  styles.topicChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.topicChipText,
                    { color: active ? colors.primaryText : colors.textSecondary },
                  ]}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        {topic === 'algebra' ? (
          <>
            <OptionPills
              label="Algebra Tool"
              options={[
                { id: 'linear', label: 'Linear' },
                { id: 'quadratic', label: 'Quadratic' },
                { id: 'polynomial', label: 'Polynomial' },
                { id: 'factorise', label: 'Factorise' },
              ]}
              selected={algSub}
              onSelect={(v) => {
                setAlgSub(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {algSub === 'polynomial' ? (
              <>
                <Field
                  label="Coefficients (highest power to constant)"
                  value={polyCoeffs}
                  onChangeText={setPolyCoeffs}
                  keyboardType="default"
                  colors={colors}
                />
                <Field label="Evaluate at x =" value={polyX} onChangeText={setPolyX} colors={colors} />
              </>
            ) : (
              <View style={styles.row3}>
                <View style={styles.flexOne}>
                  <Field label="a" value={algA} onChangeText={setAlgA} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field label="b" value={algB} onChangeText={setAlgB} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field
                    label={algSub === 'linear' ? 'c (= rhs)' : 'c'}
                    value={algC}
                    onChangeText={setAlgC}
                    colors={colors}
                  />
                </View>
              </View>
            )}
          </>
        ) : null}

        {topic === 'exp-log' ? (
          <>
            <OptionPills
              label="Operation"
              options={[
                { id: 'exponent', label: 'Exponent (bˣ)' },
                { id: 'root', label: 'Roots (√ / ∛)' },
                { id: 'logarithm', label: 'Log / Ln' },
                { id: 'rules', label: 'Log Rules' },
              ]}
              selected={expSub}
              onSelect={(v) => {
                setExpSub(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {expSub === 'exponent' ? (
              <View style={styles.row2}>
                <View style={styles.flexOne}>
                  <Field label="Base (b)" value={expBase} onChangeText={setExpBase} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field label="Exponent (x)" value={expPow} onChangeText={setExpPow} colors={colors} />
                </View>
              </View>
            ) : null}
            {expSub === 'root' ? (
              <View style={styles.row2}>
                <View style={styles.flexOne}>
                  <Field label="Value (x)" value={rootVal} onChangeText={setRootVal} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field label="Degree (2=√, 3=∛)" value={rootDeg} onChangeText={setRootDeg} colors={colors} />
                </View>
              </View>
            ) : null}
            {expSub === 'logarithm' ? (
              <>
                <OptionPills
                  label="Logarithm Type"
                  options={[
                    { id: 'log10', label: 'log₁₀(x)' },
                    { id: 'ln', label: 'ln(x)' },
                    { id: 'custom', label: 'log_b(x)' },
                  ]}
                  selected={logMode}
                  onSelect={setLogMode}
                  colors={colors}
                />
                <Field label="Argument (x)" value={logArg} onChangeText={setLogArg} colors={colors} />
                {logMode === 'custom' ? (
                  <Field label="Base (b)" value={logBase} onChangeText={setLogBase} colors={colors} />
                ) : null}
              </>
            ) : null}
            {expSub === 'rules' ? (
              <>
                <OptionPills
                  label="Logarithm Rule"
                  options={[
                    { id: 'product', label: 'Product log(M×N)' },
                    { id: 'quotient', label: 'Quotient log(M/N)' },
                    { id: 'power', label: 'Power log(M^k)' },
                  ]}
                  selected={logRule}
                  onSelect={setLogRule}
                  colors={colors}
                />
                <View style={styles.row3}>
                  <View style={styles.flexOne}>
                    <Field label="Base (b)" value={logBase} onChangeText={setLogBase} colors={colors} />
                  </View>
                  <View style={styles.flexOne}>
                    <Field label="M" value={ruleM} onChangeText={setRuleM} colors={colors} />
                  </View>
                  <View style={styles.flexOne}>
                    <Field
                      label={logRule === 'power' ? 'k' : 'N'}
                      value={ruleN}
                      onChangeText={setRuleN}
                      colors={colors}
                    />
                  </View>
                </View>
              </>
            ) : null}
          </>
        ) : null}

        {topic === 'series' ? (
          <>
            <OptionPills
              label="Progression Type"
              options={[
                { id: 'ap', label: 'Arithmetic (AP)' },
                { id: 'gp', label: 'Geometric (GP)' },
              ]}
              selected={seriesSub}
              onSelect={(v) => {
                setSeriesSub(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            <View style={styles.row3}>
              <View style={styles.flexOne}>
                <Field label="First (a₁)" value={seqFirst} onChangeText={setSeqFirst} colors={colors} />
              </View>
              <View style={styles.flexOne}>
                <Field
                  label={seriesSub === 'ap' ? 'Diff (d)' : 'Ratio (r)'}
                  value={seqStep}
                  onChangeText={setSeqStep}
                  colors={colors}
                />
              </View>
              <View style={styles.flexOne}>
                <Field label="Terms (n)" value={seqN} onChangeText={setSeqN} colors={colors} />
              </View>
            </View>
          </>
        ) : null}

        {topic === 'number-theory' ? (
          <>
            <OptionPills
              label="Tool"
              options={[
                { id: 'gcd-lcm', label: 'GCD & LCM' },
                { id: 'prime-factors', label: 'Prime Factorisation' },
                { id: 'divisibility', label: 'Divisibility' },
              ]}
              selected={ntSub}
              onSelect={(v) => {
                setNtSub(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {ntSub === 'gcd-lcm' ? (
              <Field
                label="Integers (comma separated)"
                value={ntList}
                onChangeText={setNtList}
                keyboardType="default"
                colors={colors}
              />
            ) : null}
            {ntSub === 'prime-factors' ? (
              <Field label="Integer" value={ntPrime} onChangeText={setNtPrime} colors={colors} />
            ) : null}
            {ntSub === 'divisibility' ? (
              <View style={styles.row2}>
                <View style={styles.flexOne}>
                  <Field label="Dividend (A)" value={divA} onChangeText={setDivA} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field label="Divisor (B)" value={divB} onChangeText={setDivB} colors={colors} />
                </View>
              </View>
            ) : null}
          </>
        ) : null}

        {topic === 'matrices' ? (
          <>
            <OptionPills
              label="Dimensions"
              options={[
                { id: '2', label: '2 × 2' },
                { id: '3', label: '3 × 3' },
              ]}
              selected={String(matrixSize) as '2' | '3'}
              onSelect={(v) => {
                setMatrixSize(v === '3' ? 3 : 2);
                setMatrixOutcome(null);
              }}
              colors={colors}
            />
            <OptionPills
              label="Operation"
              options={[
                { id: 'add', label: 'A + B' },
                { id: 'subtract', label: 'A − B' },
                { id: 'multiply', label: 'A × B' },
                { id: 'determinant', label: 'det(A)' },
                { id: 'inverse', label: 'A⁻¹' },
              ]}
              selected={matrixOp}
              onSelect={(v) => {
                setMatrixOp(v);
                setMatrixOutcome(null);
              }}
              colors={colors}
            />

            <MatrixGridInput
              title="Matrix A"
              size={matrixSize}
              grid={matA}
              onChange={(r, c, val) => updateMatrixCell('A', r, c, val)}
              colors={colors}
            />

            {showMatrixB ? (
              <MatrixGridInput
                title="Matrix B"
                size={matrixSize}
                grid={matB}
                onChange={(r, c, val) => updateMatrixCell('B', r, c, val)}
                colors={colors}
              />
            ) : null}
          </>
        ) : null}

        <CalculateButton onPress={handleCalculate} />
      </View>

      {topic === 'matrices' && matrixOutcome ? (
        !matrixOutcome.ok ? (
          <View
            style={[
              styles.errorCard,
              { backgroundColor: colors.warningSoft, borderColor: colors.warning },
            ]}>
            <Text style={[styles.errorText, { color: colors.warning }]}>{matrixOutcome.error}</Text>
          </View>
        ) : (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <View style={styles.matrixResultHeader}>
              <View style={[styles.formulaPill, { backgroundColor: colors.primarySoft }]}>
                <Text style={[styles.formulaText, { color: colors.primary }]}>
                  {matrixOutcome.formula}
                </Text>
              </View>
              <Pressable
                onPress={() => void handleCopyMatrix()}
                style={[
                  styles.copyBtn,
                  {
                    backgroundColor: matrixCopied
                      ? colors.successSoft
                      : colors.backgroundElement,
                  },
                ]}>
                {matrixCopied ? (
                  <Check size={14} color={colors.success} />
                ) : (
                  <Copy size={14} color={colors.textSecondary} />
                )}
                <Text
                  style={[
                    styles.copyText,
                    { color: matrixCopied ? colors.success : colors.textSecondary },
                  ]}>
                  {matrixCopied ? 'Copied' : 'Copy'}
                </Text>
              </Pressable>
            </View>

            {matrixOutcome.scalarResult !== undefined ? (
              <Text style={[styles.scalarText, { color: colors.text }]} selectable>
                {`det(A) = ${matrixOutcome.scalarResult}`}
              </Text>
            ) : null}

            {matrixOutcome.matrixResult ? (
              <View style={styles.matrixResultGrid}>
                {matrixOutcome.matrixResult.map((row, rIdx) => (
                  <View key={`res-row-${rIdx}`} style={styles.matrixResultRow}>
                    {row.map((cell, cIdx) => (
                      <View
                        key={`res-cell-${rIdx}-${cIdx}`}
                        style={[
                          styles.matrixResultCell,
                          {
                            backgroundColor: colors.backgroundElement,
                            borderColor: colors.border,
                          },
                        ]}>
                        <Text style={[styles.matrixResultCellText, { color: colors.text }]} selectable>
                          {cell}
                        </Text>
                      </View>
                    ))}
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        )
      ) : (
        <FormulaResultCard outcome={outcome} />
      )}
    </View>
  );
}

function MatrixGridInput({
  title,
  size,
  grid,
  onChange,
  colors,
}: {
  title: string;
  size: MatrixSize;
  grid: string[][];
  onChange: (r: number, c: number, val: string) => void;
  colors: ReturnType<typeof useAppContext>['colors'];
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{title}</Text>
      <View style={styles.matrixInputGrid}>
        {Array.from({ length: size }, (_, r) => (
          <View key={`${title}-r-${r}`} style={styles.matrixInputRow}>
            {Array.from({ length: size }, (_, c) => (
              <TextInput
                key={`${title}-${r}-${c}`}
                value={grid[r]?.[c] ?? '0'}
                onChangeText={(val) => onChange(r, c, val)}
                keyboardType="numeric"
                style={[
                  styles.matrixCellInput,
                  {
                    color: colors.text,
                    backgroundColor: colors.backgroundElement,
                    borderColor: colors.border,
                  },
                ]}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

function OptionPills<T extends string>({
  label,
  options,
  selected,
  onSelect,
  colors,
}: {
  label: string;
  options: readonly { id: T; label: string }[];
  selected: T;
  onSelect: (id: T) => void;
  colors: ReturnType<typeof useAppContext>['colors'];
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      <View style={styles.subChipRow}>
        {options.map((opt) => {
          const active = selected === opt.id;
          return (
            <Pressable
              key={opt.id}
              onPress={() => onSelect(opt.id)}
              style={[
                styles.subChip,
                {
                  backgroundColor: active ? colors.primarySoft : colors.backgroundElement,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}>
              <Text
                style={[
                  styles.subChipText,
                  { color: active ? colors.primary : colors.textSecondary },
                ]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
  keyboardType = 'numeric',
  colors,
}: {
  label: string;
  value: string;
  onChangeText: (val: string) => void;
  keyboardType?: 'numeric' | 'default';
  colors: ReturnType<typeof useAppContext>['colors'];
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        placeholderTextColor={colors.textMuted}
        style={[
          styles.textInput,
          {
            color: colors.text,
            backgroundColor: colors.backgroundElement,
            borderColor: colors.border,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  chipsRow: {
    gap: 8,
    paddingRight: Spacing.two,
  },
  topicChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  topicChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  card: {
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 10,
  },
  fieldGroup: {
    gap: 5,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  subChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  subChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  subChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  row2: {
    flexDirection: 'row',
    gap: 8,
  },
  row3: {
    flexDirection: 'row',
    gap: 8,
  },
  flexOne: {
    flex: 1,
  },
  textInput: {
    minHeight: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 15,
    fontWeight: '600',
    fontFamily: Fonts.mono,
  },
  matrixInputGrid: {
    gap: 6,
  },
  matrixInputRow: {
    flexDirection: 'row',
    gap: 6,
  },
  matrixCellInput: {
    flex: 1,
    minHeight: 42,
    borderRadius: Radius.sm,
    borderWidth: 1,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  calcButton: {
    paddingVertical: 13,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  calcButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  errorCard: {
    padding: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '700',
  },
  matrixResultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  formulaPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  formulaText: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  copyText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  scalarText: {
    fontSize: 22,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
  matrixResultGrid: {
    gap: 6,
  },
  matrixResultRow: {
    flexDirection: 'row',
    gap: 6,
  },
  matrixResultCell: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
  },
  matrixResultCellText: {
    fontSize: 14,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
});
