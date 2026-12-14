import * as Clipboard from 'expo-clipboard';
import { Check, Copy } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { CalculateButton } from '@/components/ui/calculate-button';
import { TactilePressable as Pressable } from '@/components/ui/tactile-pressable';
import { CountUpText } from '@/components/ui/count-up-text';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { useTransientFlag } from '@/hooks/use-transient-flag';
import {
  calculateAge,
  calculateAverageStats,
  calculateCommonFactorsAndMultiples,
  calculateFactorsAndMultiples,
  calculateHcfLcm,
  calculatePercentage,
  calculateRatioProportion,
  calculateWeightedAverage,
  checkPrimeNumber,
  generateRandomNumbers,
  listPrimesInRange,
  type OriginalValueBasis,
  type PercentageMode,
  type RatioMode,
} from '@/engines/special-calculators-engine';

interface SpecialCalculatorsViewProps {
  categoryId: string;
  categoryName: string;
  initialTopic?: string;
  lockTopic?: boolean;
}

type SpecialToolId =
  | 'percentage'
  | 'ratio'
  | 'average'
  | 'hcf-lcm'
  | 'prime'
  | 'factors'
  | 'random'
  | 'age';

const SPECIAL_TOOLS: { id: SpecialToolId; label: string }[] = [
  { id: 'percentage', label: 'Percentage' },
  { id: 'ratio', label: 'Ratio & Proportion' },
  { id: 'average', label: 'Average' },
  { id: 'hcf-lcm', label: 'HCF & LCM' },
  { id: 'prime', label: 'Prime Checker' },
  { id: 'factors', label: 'Factors & Multiples' },
  { id: 'random', label: 'Random Number' },
  { id: 'age', label: 'Age' },
];

export function SpecialCalculatorsView({
  categoryId,
  categoryName,
  initialTopic,
  lockTopic = false,
}: SpecialCalculatorsViewProps) {
  const { colors, decimalPrecision, recordCalculation } = useAppContext();

  const [tool, setTool] = useState<SpecialToolId>(
    (SPECIAL_TOOLS.some((t) => t.id === initialTopic) ? initialTopic : 'percentage') as SpecialToolId
  );
  const [errorText, setErrorText] = useState<string | null>(null);
  const [resultHeadline, setResultHeadline] = useState<string | null>(null);
  const [resultLines, setResultLines] = useState<string[]>([]);
  const { activeKey: copiedKey, trigger: triggerCopied } = useTransientFlag(1400);
  const copied = copiedKey !== null;

  // 1. Percentage
  const [pctMode, setPctMode] = useState<PercentageMode>('percentOf');
  const [pctOrigBasis, setPctOrigBasis] = useState<OriginalValueBasis>('partOfTotal');
  const [pctA, setPctA] = useState('15');
  const [pctB, setPctB] = useState('240');

  // 2. Ratio & Proportion
  const [ratioMode, setRatioMode] = useState<RatioMode>('simplify');
  const [ratioA, setRatioA] = useState('12');
  const [ratioB, setRatioB] = useState('18');
  const [ratioC, setRatioC] = useState('6');
  const [ratioD, setRatioD] = useState('9');
  const [divideQty, setDivideQty] = useState('500');
  const [divideParts, setDivideParts] = useState('2 : 3');

  // 3. Average
  const [avgMode, setAvgMode] = useState<'arithmetic' | 'weighted'>('arithmetic');
  const [avgInput, setAvgInput] = useState('10, 20, 35, 45, 50');
  const [weightedValues, setWeightedValues] = useState('80, 90, 70');
  const [weightedWeights, setWeightedWeights] = useState('2, 3, 1');

  // 4. HCF & LCM
  const [hcfInput, setHcfInput] = useState('24, 36, 60');

  // 5. Prime Checker
  const [primeMode, setPrimeMode] = useState<'check' | 'range'>('check');
  const [primeInput, setPrimeInput] = useState('97');
  const [primeStart, setPrimeStart] = useState('1');
  const [primeEnd, setPrimeEnd] = useState('50');

  // 6. Factors & Multiples
  const [factorsMode, setFactorsMode] = useState<'single' | 'common'>('single');
  const [factorsInput, setFactorsInput] = useState('36');
  const [commonFactorsInput, setCommonFactorsInput] = useState('24, 36, 60');
  const [multiplesCount, setMultiplesCount] = useState('10');

  // 7. Random Number
  const [randMin, setRandMin] = useState('1');
  const [randMax, setRandMax] = useState('100');
  const [randCount, setRandCount] = useState('5');
  const [randUnique, setRandUnique] = useState(true);

  // 8. Age
  const [birthDate, setBirthDate] = useState('2000-05-15');
  const [targetDate, setTargetDate] = useState('');

  const selectTool = (next: SpecialToolId) => {
    setTool(next);
    setErrorText(null);
    setResultHeadline(null);
    setResultLines([]);
  };

  const commitResult = (expression: string, headline: string, lines: string[]) => {
    setErrorText(null);
    setResultHeadline(headline);
    setResultLines(lines);
    void recordCalculation({
      expression,
      result: headline,
      categoryId,
      categoryName,
    });
  };

  const handleCalculate = () => {
    switch (tool) {
      case 'percentage': {
        const res = calculatePercentage(pctMode, pctA, pctB, decimalPrecision, pctOrigBasis);
        if (!res.ok) return setErrorText(res.error);
        commitResult(res.data.summary, res.data.formattedValue, [res.data.detail]);
        break;
      }
      case 'ratio': {
        const res =
          ratioMode === 'divide'
            ? calculateRatioProportion('divide', divideQty, divideParts, '', decimalPrecision)
            : calculateRatioProportion(
                ratioMode,
                ratioA,
                ratioB,
                ratioC,
                decimalPrecision,
                ratioD
              );
        if (!res.ok) return setErrorText(res.error);
        const expr =
          ratioMode === 'simplify'
            ? `Ratio ${ratioA} : ${ratioB}`
            : ratioMode === 'proportion'
              ? `Proportion ${ratioA} : ${ratioB} = ${ratioC} : x`
              : ratioMode === 'compare'
                ? `Compare ${ratioA}:${ratioB} vs ${ratioC}:${ratioD}`
                : `Divide ${divideQty} in ratio ${divideParts}`;
        commitResult(expr, res.data.formattedValue, [res.data.detail, ...(res.data.steps ?? [])]);
        break;
      }
      case 'average': {
        if (avgMode === 'weighted') {
          const res = calculateWeightedAverage(weightedValues, weightedWeights, decimalPrecision);
          if (!res.ok) return setErrorText(res.error);
          commitResult(`Weighted Average (${res.data.count} items)`, `Mean = ${res.data.weightedMean}`, [
            `Unweighted Mean: ${res.data.unweightedMean}`,
            ...res.data.steps,
          ]);
          break;
        }
        const res = calculateAverageStats(avgInput, decimalPrecision);
        if (!res.ok) return setErrorText(res.error);
        commitResult(`Average (${res.data.count} items)`, `Mean = ${res.data.mean}`, [
          `Count: ${res.data.count} | Sum: ${res.data.sum}`,
          `Median: ${res.data.median}`,
          `Min: ${res.data.min} | Max: ${res.data.max} | Range: ${res.data.range}`,
        ]);
        break;
      }
      case 'hcf-lcm': {
        const res = calculateHcfLcm(hcfInput);
        if (!res.ok) return setErrorText(res.error);
        commitResult(
          `HCF & LCM (${res.data.inputs.join(', ')})`,
          `HCF: ${res.data.hcf}  •  LCM: ${res.data.lcm}`,
          [`Inputs: ${res.data.inputs.join(', ')}`, ...(res.data.steps ?? [])]
        );
        break;
      }
      case 'prime': {
        if (primeMode === 'range') {
          const res = listPrimesInRange(primeStart, primeEnd);
          if (!res.ok) return setErrorText(res.error);
          const preview =
            res.data.primes.length > 60
              ? `${res.data.primes.slice(0, 60).join(', ')} … (+${res.data.primes.length - 60} more)`
              : res.data.primes.join(', ') || 'None';
          commitResult(
            `Primes in [${res.data.start}, ${res.data.end}]`,
            `${res.data.count} Prime${res.data.count === 1 ? '' : 's'}`,
            [...res.data.steps, `List: ${preview}`]
          );
          break;
        }
        const res = checkPrimeNumber(primeInput);
        if (!res.ok) return setErrorText(res.error);
        commitResult(
          `Prime Check (${res.data.value})`,
          res.data.classification,
          [res.data.explanation]
        );
        break;
      }
      case 'factors': {
        const countNum = Number(multiplesCount) || 10;
        if (factorsMode === 'common') {
          const res = calculateCommonFactorsAndMultiples(commonFactorsInput, countNum);
          if (!res.ok) return setErrorText(res.error);
          commitResult(
            `Common Factors & Multiples (${res.data.inputs.join(', ')})`,
            `${res.data.commonFactors.length} Common Factors`,
            [
              `Common Factors: ${res.data.commonFactors.join(', ')}`,
              `First ${res.data.commonMultiples.length} Common Multiples: ${res.data.commonMultiples.join(', ')}`,
              ...res.data.steps,
            ]
          );
          break;
        }
        const res = calculateFactorsAndMultiples(factorsInput, countNum);
        if (!res.ok) return setErrorText(res.error);
        commitResult(
          `Factors & Multiples (${res.data.value})`,
          `${res.data.factorCount} Factors`,
          [
            `Factors: ${res.data.factors.join(', ')}`,
            `First ${res.data.multiples.length} Multiples: ${res.data.multiples.join(', ')}`,
          ]
        );
        break;
      }
      case 'random': {
        const res = generateRandomNumbers(randMin, randMax, randCount, randUnique);
        if (!res.ok) return setErrorText(res.error);
        const listStr = res.data.values.join(', ');
        commitResult(
          `Random (${res.data.min}..${res.data.max}, n=${res.data.values.length})`,
          listStr,
          [
            `${randUnique ? 'Mode: Unique integers' : 'Mode: Allow repeats'} | RNG: ${res.data.generatorSource ?? 'PRNG'}`,
          ]
        );
        break;
      }
      case 'age': {
        const res = calculateAge(birthDate, targetDate);
        if (!res.ok) return setErrorText(res.error);
        commitResult(
          `Age (${birthDate.trim()}${targetDate.trim() ? ` to ${targetDate.trim()}` : ''})`,
          `${res.data.years} years, ${res.data.months} months, ${res.data.days} days`,
          [
            `Total days: ${res.data.totalDays.toLocaleString()}`,
            `Days until next birthday: ${res.data.daysUntilNextBirthday}`,
            ...(res.data.steps ?? []),
          ]
        );
        break;
      }
    }
  };

  const handleCopy = async () => {
    if (!resultHeadline) return;
    await Clipboard.setStringAsync(resultHeadline);
    triggerCopied('special');
  };

  return (
    <View style={styles.container}>
      {/* Tool Selector */}
      {!lockTopic ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.toolChipsRow}>
          {SPECIAL_TOOLS.map((t) => {
            const active = tool === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => selectTool(t.id)}
                style={[
                  styles.toolChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.toolChipText,
                    { color: active ? colors.primaryText : colors.textSecondary },
                  ]}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      {/* Tool Input Card */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        {tool === 'percentage' ? (
          <>
            <View style={styles.modeRow}>
              {(
                [
                  { id: 'percentOf', label: 'X% of Y' },
                  { id: 'whatPercent', label: 'X is ?% of Y' },
                  { id: 'percentChange', label: '% Change' },
                  { id: 'originalValue', label: 'Original Value' },
                  { id: 'percentDifference', label: '% Difference' },
                ] as const
              ).map((m) => {
                const active = pctMode === m.id;
                return (
                  <Pressable
                    key={m.id}
                    onPress={() => {
                      setPctMode(m.id);
                      setErrorText(null);
                      setResultHeadline(null);
                      setResultLines([]);
                    }}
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
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {pctMode === 'originalValue' ? (
              <View style={styles.modeRow}>
                {(
                  [
                    { id: 'partOfTotal', label: 'Y is P% of Original' },
                    { id: 'afterIncrease', label: 'Y after +P%' },
                    { id: 'afterDecrease', label: 'Y after −P%' },
                  ] as const
                ).map((b) => {
                  const active = pctOrigBasis === b.id;
                  return (
                    <Pressable
                      key={b.id}
                      onPress={() => setPctOrigBasis(b.id)}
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
                        {b.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}
            <InputField
              label={
                pctMode === 'percentOf' || pctMode === 'originalValue'
                  ? 'Percentage (P%)'
                  : pctMode === 'whatPercent'
                    ? 'Part Value (X)'
                    : pctMode === 'percentChange'
                      ? 'Original Value (A)'
                      : 'First Value (A)'
              }
              value={pctA}
              onChangeText={setPctA}
              keyboardType="numeric"
              colors={colors}
            />
            <InputField
              label={
                pctMode === 'percentOf'
                  ? 'Base Value (Y)'
                  : pctMode === 'whatPercent'
                    ? 'Total Value (Y)'
                    : pctMode === 'percentChange'
                      ? 'New Value (B)'
                      : pctMode === 'originalValue'
                        ? 'Known / Final Value (Y)'
                        : 'Second Value (B)'
              }
              value={pctB}
              onChangeText={setPctB}
              keyboardType="numeric"
              colors={colors}
            />
          </>
        ) : null}

        {tool === 'ratio' ? (
          <>
            <View style={styles.modeRow}>
              {(
                [
                  { id: 'simplify', label: 'Simplify A : B' },
                  { id: 'proportion', label: 'Solve A:B = C:x' },
                  { id: 'compare', label: 'Compare Ratios' },
                  { id: 'divide', label: 'Divide Quantity' },
                ] as const
              ).map((m) => {
                const active = ratioMode === m.id;
                return (
                  <Pressable
                    key={m.id}
                    onPress={() => {
                      setRatioMode(m.id);
                      setErrorText(null);
                      setResultHeadline(null);
                      setResultLines([]);
                    }}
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
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {ratioMode === 'divide' ? (
              <>
                <InputField label="Total Quantity" value={divideQty} onChangeText={setDivideQty} keyboardType="numeric" colors={colors} />
                <InputField label="Ratio Parts (e.g. 2:3 or 2, 3, 5)" value={divideParts} onChangeText={setDivideParts} colors={colors} />
              </>
            ) : (
              <>
                <View style={styles.twoColRow}>
                  <View style={styles.flexOne}>
                    <InputField label="Term A" value={ratioA} onChangeText={setRatioA} keyboardType="numeric" colors={colors} />
                  </View>
                  <View style={styles.flexOne}>
                    <InputField label="Term B" value={ratioB} onChangeText={setRatioB} keyboardType="numeric" colors={colors} />
                  </View>
                </View>
                {ratioMode === 'proportion' ? (
                  <InputField label="Term C (solve for x)" value={ratioC} onChangeText={setRatioC} keyboardType="numeric" colors={colors} />
                ) : null}
                {ratioMode === 'compare' ? (
                  <View style={styles.twoColRow}>
                    <View style={styles.flexOne}>
                      <InputField label="Term C" value={ratioC} onChangeText={setRatioC} keyboardType="numeric" colors={colors} />
                    </View>
                    <View style={styles.flexOne}>
                      <InputField label="Term D" value={ratioD} onChangeText={setRatioD} keyboardType="numeric" colors={colors} />
                    </View>
                  </View>
                ) : null}
              </>
            )}
          </>
        ) : null}

        {tool === 'average' ? (
          <>
            <View style={styles.modeRow}>
              {(
                [
                  { id: 'arithmetic', label: 'Arithmetic Mean' },
                  { id: 'weighted', label: 'Weighted Average' },
                ] as const
              ).map((m) => {
                const active = avgMode === m.id;
                return (
                  <Pressable
                    key={m.id}
                    onPress={() => {
                      setAvgMode(m.id);
                      setErrorText(null);
                      setResultHeadline(null);
                      setResultLines([]);
                    }}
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
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {avgMode === 'arithmetic' ? (
              <InputField
                label="Numbers (comma or space separated)"
                value={avgInput}
                onChangeText={setAvgInput}
                placeholder="e.g. 12, 18, 25, 30"
                colors={colors}
              />
            ) : (
              <>
                <InputField
                  label="Values (comma separated)"
                  value={weightedValues}
                  onChangeText={setWeightedValues}
                  placeholder="e.g. 80, 90, 70"
                  colors={colors}
                />
                <InputField
                  label="Weights (comma separated, matching count)"
                  value={weightedWeights}
                  onChangeText={setWeightedWeights}
                  placeholder="e.g. 2, 3, 1"
                  colors={colors}
                />
              </>
            )}
          </>
        ) : null}

        {tool === 'hcf-lcm' ? (
          <InputField
            label="Integers (2 or more, comma or space separated)"
            value={hcfInput}
            onChangeText={setHcfInput}
            placeholder="e.g. 24, 36, 60"
            colors={colors}
          />
        ) : null}

        {tool === 'prime' ? (
          <>
            <View style={styles.modeRow}>
              {(
                [
                  { id: 'check', label: 'Check & Factorise' },
                  { id: 'range', label: 'Primes in Range' },
                ] as const
              ).map((m) => {
                const active = primeMode === m.id;
                return (
                  <Pressable
                    key={m.id}
                    onPress={() => {
                      setPrimeMode(m.id);
                      setErrorText(null);
                      setResultHeadline(null);
                      setResultLines([]);
                    }}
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
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {primeMode === 'check' ? (
              <InputField
                label="Integer to Check"
                value={primeInput}
                onChangeText={setPrimeInput}
                keyboardType="number-pad"
                placeholder="e.g. 97"
                colors={colors}
              />
            ) : (
              <View style={styles.twoColRow}>
                <View style={styles.flexOne}>
                  <InputField
                    label="Range Start"
                    value={primeStart}
                    onChangeText={setPrimeStart}
                    keyboardType="numeric"
                    colors={colors}
                  />
                </View>
                <View style={styles.flexOne}>
                  <InputField
                    label="Range End"
                    value={primeEnd}
                    onChangeText={setPrimeEnd}
                    keyboardType="numeric"
                    colors={colors}
                  />
                </View>
              </View>
            )}
          </>
        ) : null}

        {tool === 'factors' ? (
          <>
            <View style={styles.modeRow}>
              {(
                [
                  { id: 'single', label: 'Single Integer' },
                  { id: 'common', label: 'Common Factors & Multiples' },
                ] as const
              ).map((m) => {
                const active = factorsMode === m.id;
                return (
                  <Pressable
                    key={m.id}
                    onPress={() => {
                      setFactorsMode(m.id);
                      setErrorText(null);
                      setResultHeadline(null);
                      setResultLines([]);
                    }}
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
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {factorsMode === 'single' ? (
              <View style={styles.twoColRow}>
                <View style={styles.flexOne}>
                  <InputField
                    label="Positive Integer"
                    value={factorsInput}
                    onChangeText={setFactorsInput}
                    keyboardType="number-pad"
                    colors={colors}
                  />
                </View>
                <View style={styles.flexOne}>
                  <InputField
                    label="Multiples Count (1–20)"
                    value={multiplesCount}
                    onChangeText={setMultiplesCount}
                    keyboardType="number-pad"
                    colors={colors}
                  />
                </View>
              </View>
            ) : (
              <>
                <InputField
                  label="2+ Positive Integers (comma separated)"
                  value={commonFactorsInput}
                  onChangeText={setCommonFactorsInput}
                  placeholder="e.g. 24, 36, 60"
                  colors={colors}
                />
                <InputField
                  label="Common Multiples Count (1–20)"
                  value={multiplesCount}
                  onChangeText={setMultiplesCount}
                  keyboardType="number-pad"
                  colors={colors}
                />
              </>
            )}
          </>
        ) : null}

        {tool === 'random' ? (
          <>
            <View style={styles.twoColRow}>
              <View style={styles.flexOne}>
                <InputField label="Min" value={randMin} onChangeText={setRandMin} keyboardType="numeric" colors={colors} />
              </View>
              <View style={styles.flexOne}>
                <InputField label="Max" value={randMax} onChangeText={setRandMax} keyboardType="numeric" colors={colors} />
              </View>
              <View style={styles.flexOne}>
                <InputField label="Count" value={randCount} onChangeText={setRandCount} keyboardType="number-pad" colors={colors} />
              </View>
            </View>
            <Pressable
              onPress={() => setRandUnique((prev) => !prev)}
              style={[
                styles.toggleRow,
                { backgroundColor: colors.backgroundElement, borderColor: colors.border },
              ]}>
              <Text style={[styles.toggleLabel, { color: colors.text }]}>
                Unique values (no duplicates)
              </Text>
              <Text
                style={[
                  styles.toggleState,
                  { color: randUnique ? colors.primary : colors.textMuted },
                ]}>
                {randUnique ? 'ON' : 'OFF'}
              </Text>
            </Pressable>
          </>
        ) : null}

        {tool === 'age' ? (
          <>
            <InputField
              label="Birth Date (YYYY-MM-DD)"
              value={birthDate}
              onChangeText={setBirthDate}
              placeholder="2000-05-15"
              colors={colors}
            />
            <InputField
              label="Target Date (YYYY-MM-DD, optional = today)"
              value={targetDate}
              onChangeText={setTargetDate}
              placeholder="Leave blank for today"
              colors={colors}
            />
          </>
        ) : null}

        <CalculateButton
          label={tool === 'random' ? 'Generate' : 'Calculate'}
          onPress={handleCalculate}
        />
      </View>

      {/* Error or Result */}
      {errorText ? (
        <View
          style={[
            styles.errorCard,
            { backgroundColor: colors.warningSoft, borderColor: colors.warning },
          ]}>
          <Text style={[styles.errorText, { color: colors.warning }]}>{errorText}</Text>
        </View>
      ) : null}

      {resultHeadline ? (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <View style={styles.resultHeader}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Result</Text>
            <AnimatedPressable
              onPress={() => void handleCopy()}
              pressedScale={0.94}
              style={[
                styles.copyBtn,
                { backgroundColor: copied ? colors.successSoft : colors.backgroundElement },
              ]}>
              {copied ? (
                <Check size={14} color={colors.success} />
              ) : (
                <Copy size={14} color={colors.textSecondary} />
              )}
              <Text
                style={[
                  styles.copyText,
                  { color: copied ? colors.success : colors.textSecondary },
                ]}>
                {copied ? 'Copied' : 'Copy'}
              </Text>
            </AnimatedPressable>
          </View>
          <CountUpText
            display={resultHeadline}
            style={[styles.resultHeadline, { color: colors.text }]}
          />
          {resultLines.map((line, idx) => (
            <Text key={`line-${idx}`} style={[styles.resultLine, { color: colors.textSecondary }]} selectable>
              {line}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  colors,
}: {
  label: string;
  value: string;
  onChangeText: (val: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric' | 'number-pad';
  colors: ReturnType<typeof useAppContext>['colors'];
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        keyboardType={keyboardType}
        autoCapitalize="none"
        autoCorrect={false}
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
  toolChipsRow: {
    gap: 8,
    paddingRight: Spacing.two,
  },
  toolChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  toolChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  card: {
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 10,
  },
  modeRow: {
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
  twoColRow: {
    flexDirection: 'row',
    gap: 8,
  },
  flexOne: {
    flex: 1,
  },
  fieldGroup: {
    gap: 5,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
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
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  toggleLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  toggleState: {
    fontSize: 12.5,
    fontWeight: '800',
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
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  resultHeadline: {
    fontSize: 21,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
  resultLine: {
    fontSize: 13,
    lineHeight: 19,
  },
});
