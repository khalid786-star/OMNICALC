import * as Clipboard from 'expo-clipboard';
import { Check, Copy, Plus, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { FormulaResultCard } from '@/components/calculators/formula-result-card';
import { CalculateButton } from '@/components/ui/calculate-button';
import { TactilePressable as Pressable } from '@/components/ui/tactile-pressable';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { formatPhysicsNumber, type PhysicsOutcome } from '@/engines/physics-engine';
import { useTransientFlag } from '@/hooks/use-transient-flag';
import {
  calculateBasicProbability,
  calculateBinomialProbability,
  calculateCombinatorics,
  calculateConditionalProbability,
  calculateIndependentProbability,
  calculateNormalDistribution,
  calculateZScore,
  computeDescriptiveStats,
  computeGroupedDataMean,
  type DescriptiveStatsOutcome,
  type GroupedIntervalInput,
} from '@/engines/statistics-engine';

interface StatisticsViewProps {
  categoryId: string;
  categoryName: string;
  initialTopic?: string;
  lockTopic?: boolean;
}

type StatisticsTopicId = 'descriptive' | 'grouped' | 'probability' | 'distributions';
type ProbSubMode = 'basic' | 'combinatorics' | 'independent' | 'conditional';
type DistSubMode = 'binomial' | 'normal' | 'zscore';

const TOPICS: { id: StatisticsTopicId; label: string }[] = [
  { id: 'descriptive', label: 'Descriptive & Data' },
  { id: 'grouped', label: 'Grouped Mean' },
  { id: 'probability', label: 'Probability' },
  { id: 'distributions', label: 'Distributions' },
];

export function StatisticsView({
  categoryId,
  categoryName,
  initialTopic,
  lockTopic = false,
}: StatisticsViewProps) {
  const { colors, recordCalculation } = useAppContext();

  const [topic, setTopic] = useState<StatisticsTopicId>(
    (TOPICS.some((t) => t.id === initialTopic) ? initialTopic : 'descriptive') as StatisticsTopicId
  );
  const [outcome, setOutcome] = useState<PhysicsOutcome | null>(null);
  const [descOutcome, setDescOutcome] = useState<DescriptiveStatsOutcome | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const { activeKey: copiedDescKey, trigger: triggerCopiedDesc } = useTransientFlag(1400);
  const copiedDesc = copiedDescKey !== null;

  // Module 1 & 4: Descriptive & Data Analysis
  const [datasetInput, setDatasetInput] = useState('12, 15, 18, 18, 22, 25, 30');

  // Module 4: Grouped Data Mean
  const [intervals, setIntervals] = useState<GroupedIntervalInput[]>([
    { lower: '0', upper: '10', frequency: '5' },
    { lower: '10', upper: '20', frequency: '8' },
    { lower: '20', upper: '30', frequency: '12' },
    { lower: '30', upper: '40', frequency: '5' },
  ]);

  // Module 2: Probability
  const [probMode, setProbMode] = useState<ProbSubMode>('basic');
  const [favOutcomes, setFavOutcomes] = useState('3');
  const [totalOutcomes, setTotalOutcomes] = useState('12');
  const [combKind, setCombKind] = useState<'nCr' | 'nPr' | 'factorial'>('nCr');
  const [combN, setCombN] = useState('10');
  const [combR, setCombR] = useState('3');
  const [probA, setProbA] = useState('0.5');
  const [probB, setProbB] = useState('0.4');
  const [probAB, setProbAB] = useState('0.18');
  const [probGivenB, setProbGivenB] = useState('0.45');

  // Module 3: Distributions
  const [distMode, setDistMode] = useState<DistSubMode>('binomial');
  const [binN, setBinN] = useState('10');
  const [binK, setBinK] = useState('4');
  const [binP, setBinP] = useState('0.5');
  const [normX, setNormX] = useState('85');
  const [normMean, setNormMean] = useState('75');
  const [normStdDev, setNormStdDev] = useState('10');

  const clearResults = () => {
    setOutcome(null);
    setDescOutcome(null);
  };

  const selectTopic = (next: StatisticsTopicId) => {
    setTopic(next);
    clearResults();
  };

  const handleCalculate = () => {
    if (topic === 'descriptive') {
      const res = computeDescriptiveStats(datasetInput);
      setOutcome(null);
      setDescOutcome(res);
      if (res.ok) {
        void recordCalculation({
          expression: `Stats (${res.count} values)`,
          result: `Mean=${formatPhysicsNumber(res.mean, 4)}, SD(σ)=${formatPhysicsNumber(res.populationStdDev, 4)}`,
          categoryId,
          categoryName,
        });
      }
      return;
    }

    let res: PhysicsOutcome;
    if (topic === 'grouped') {
      res = computeGroupedDataMean(intervals);
    } else if (topic === 'probability') {
      switch (probMode) {
        case 'basic':
          res = calculateBasicProbability(favOutcomes, totalOutcomes);
          break;
        case 'combinatorics':
          res = calculateCombinatorics(combKind, combN, combR);
          break;
        case 'independent':
          res = calculateIndependentProbability(probA, probB);
          break;
        case 'conditional':
          res = calculateConditionalProbability(probAB, probGivenB);
          break;
      }
    } else {
      switch (distMode) {
        case 'binomial':
          res = calculateBinomialProbability(binN, binK, binP);
          break;
        case 'normal':
          res = calculateNormalDistribution(normX, normMean, normStdDev);
          break;
        case 'zscore':
          res = calculateZScore(normX, normMean, normStdDev);
          break;
      }
    }

    setDescOutcome(null);
    setOutcome(res);
    if (res.ok) {
      void recordCalculation({
        expression: `${res.formula} (${res.substituted})`,
        result: res.unit ? `${res.formattedResult} ${res.unit}` : res.formattedResult,
        categoryId,
        categoryName,
      });
    }
  };

  const updateInterval = (idx: number, key: keyof GroupedIntervalInput, val: string) => {
    setIntervals((prev) => prev.map((row, i) => (i === idx ? { ...row, [key]: val } : row)));
  };

  const addInterval = () => {
    setIntervals((prev) => [...prev, { lower: '', upper: '', frequency: '' }]);
  };

  const removeInterval = (idx: number) => {
    if (intervals.length <= 1) return;
    setIntervals((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCopyDescriptive = async () => {
    if (!descOutcome || !descOutcome.ok) return;
    const text = [
      `Count: ${descOutcome.count}, Sum: ${formatPhysicsNumber(descOutcome.sum, 6)}`,
      `Mean: ${formatPhysicsNumber(descOutcome.mean, 6)}, Median: ${formatPhysicsNumber(descOutcome.median, 6)}`,
      `Mode: ${descOutcome.modeLabel}`,
      `Pop SD (σ): ${formatPhysicsNumber(descOutcome.populationStdDev, 6)}, Sample SD (s): ${
        descOutcome.sampleStdDev !== null ? formatPhysicsNumber(descOutcome.sampleStdDev, 6) : 'N/A'
      }`,
      `Q1: ${formatPhysicsNumber(descOutcome.q1, 6)}, Q2: ${formatPhysicsNumber(descOutcome.q2, 6)}, Q3: ${formatPhysicsNumber(descOutcome.q3, 6)}, IQR: ${formatPhysicsNumber(descOutcome.iqr, 6)}`,
    ].join('\n');
    await Clipboard.setStringAsync(text);
    triggerCopiedDesc('desc');
  };

  return (
    <View style={styles.container}>
      {!lockTopic ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}>
          {TOPICS.map((t) => {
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
        {topic === 'descriptive' ? (
          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              Dataset (comma, space, or newline separated)
            </Text>
            <TextInput
              value={datasetInput}
              onChangeText={setDatasetInput}
              multiline
              placeholder="e.g. 12, 15, 18, 18, 22, 25"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.multilineInput,
                {
                  color: colors.text,
                  backgroundColor: colors.backgroundElement,
                  borderColor: colors.border,
                },
              ]}
            />
          </View>
        ) : null}

        {topic === 'grouped' ? (
          <>
            <View style={styles.groupHeaderRow}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                Class Intervals & Frequencies
              </Text>
              <Pressable
                onPress={addInterval}
                style={[styles.addBtn, { backgroundColor: colors.primarySoft }]}>
                <Plus size={14} color={colors.primary} />
                <Text style={[styles.addBtnText, { color: colors.primary }]}>Add Class</Text>
              </Pressable>
            </View>
            {intervals.map((row, idx) => (
              <View key={idx} style={styles.intervalRow}>
                <TextInput
                  value={row.lower}
                  onChangeText={(v) => updateInterval(idx, 'lower', v)}
                  placeholder="Low"
                  keyboardType="numeric"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.intervalInput,
                    {
                      color: colors.text,
                      backgroundColor: colors.backgroundElement,
                      borderColor: colors.border,
                    },
                  ]}
                />
                <TextInput
                  value={row.upper}
                  onChangeText={(v) => updateInterval(idx, 'upper', v)}
                  placeholder="High"
                  keyboardType="numeric"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.intervalInput,
                    {
                      color: colors.text,
                      backgroundColor: colors.backgroundElement,
                      borderColor: colors.border,
                    },
                  ]}
                />
                <TextInput
                  value={row.frequency}
                  onChangeText={(v) => updateInterval(idx, 'frequency', v)}
                  placeholder="Freq"
                  keyboardType="numeric"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.intervalInput,
                    {
                      color: colors.text,
                      backgroundColor: colors.backgroundElement,
                      borderColor: colors.border,
                    },
                  ]}
                />
                <Pressable
                  onPress={() => removeInterval(idx)}
                  disabled={intervals.length <= 1}
                  style={[
                    styles.trashBtn,
                    {
                      backgroundColor: colors.backgroundElement,
                      opacity: intervals.length <= 1 ? 0.4 : 1,
                    },
                  ]}>
                  <Trash2 size={15} color={colors.textSecondary} />
                </Pressable>
              </View>
            ))}
          </>
        ) : null}

        {topic === 'probability' ? (
          <>
            <OptionPills
              label="Probability Mode"
              options={[
                { id: 'basic', label: 'Basic & Complement' },
                { id: 'combinatorics', label: 'nCr / nPr / n!' },
                { id: 'independent', label: 'Independent' },
                { id: 'conditional', label: 'Conditional P(A|B)' },
              ]}
              selected={probMode}
              onSelect={(v) => {
                setProbMode(v);
                clearResults();
              }}
              colors={colors}
            />
            {probMode === 'basic' ? (
              <>
                <Field label="Favorable Outcomes n(A)" value={favOutcomes} onChangeText={setFavOutcomes} colors={colors} />
                <Field label="Total Sample Outcomes n(S)" value={totalOutcomes} onChangeText={setTotalOutcomes} colors={colors} />
              </>
            ) : null}
            {probMode === 'combinatorics' ? (
              <>
                <OptionPills
                  label="Operation"
                  options={[
                    { id: 'nCr', label: 'Combinations (nCr)' },
                    { id: 'nPr', label: 'Permutations (nPr)' },
                    { id: 'factorial', label: 'Factorial (n!)' },
                  ]}
                  selected={combKind}
                  onSelect={(v) => {
                    setCombKind(v);
                    clearResults();
                  }}
                  colors={colors}
                />
                <Field label="Total items (n)" value={combN} onChangeText={setCombN} colors={colors} />
                {combKind !== 'factorial' ? (
                  <Field label="Selected items (r)" value={combR} onChangeText={setCombR} colors={colors} />
                ) : null}
              </>
            ) : null}
            {probMode === 'independent' ? (
              <>
                <Field label="Event A Probability P(A) [0–1]" value={probA} onChangeText={setProbA} colors={colors} />
                <Field label="Event B Probability P(B) [0–1]" value={probB} onChangeText={setProbB} colors={colors} />
              </>
            ) : null}
            {probMode === 'conditional' ? (
              <>
                <Field label="Joint Probability P(A ∩ B) [0–1]" value={probAB} onChangeText={setProbAB} colors={colors} />
                <Field label="Condition Probability P(B) (0–1]" value={probGivenB} onChangeText={setProbGivenB} colors={colors} />
              </>
            ) : null}
          </>
        ) : null}

        {topic === 'distributions' ? (
          <>
            <OptionPills
              label="Distribution Calculator"
              options={[
                { id: 'binomial', label: 'Binomial' },
                { id: 'normal', label: 'Normal PDF & CDF' },
                { id: 'zscore', label: 'Z-Score' },
              ]}
              selected={distMode}
              onSelect={(v) => {
                setDistMode(v);
                clearResults();
              }}
              colors={colors}
            />
            {distMode === 'binomial' ? (
              <>
                <Field label="Number of Trials (n)" value={binN} onChangeText={setBinN} colors={colors} />
                <Field label="Number of Successes (k)" value={binK} onChangeText={setBinK} colors={colors} />
                <Field label="Success Probability (p) [0–1]" value={binP} onChangeText={setBinP} colors={colors} />
              </>
            ) : (
              <>
                <Field label="Observed Value (x)" value={normX} onChangeText={setNormX} colors={colors} />
                <Field label="Population Mean (μ)" value={normMean} onChangeText={setNormMean} colors={colors} />
                <Field label="Standard Deviation (σ > 0)" value={normStdDev} onChangeText={setNormStdDev} colors={colors} />
              </>
            )}
          </>
        ) : null}

        <CalculateButton onPress={handleCalculate} />

        <View style={[styles.noteBox, { backgroundColor: colors.backgroundElement }]}>
          <Text style={[styles.noteText, { color: colors.textSecondary }]}>
            All statistical calculations run offline on your device, distinguishing population (÷n) and sample (÷(n−1)) formulas clearly.
          </Text>
        </View>
      </View>

      {descOutcome ? (
        !descOutcome.ok ? (
          <View
            style={[
              styles.errorCard,
              { backgroundColor: colors.warningSoft, borderColor: colors.warning },
            ]}>
            <Text style={[styles.errorText, { color: colors.warning }]}>{descOutcome.error}</Text>
          </View>
        ) : (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <View style={styles.topRow}>
              <View style={[styles.formulaPill, { backgroundColor: colors.primarySoft }]}>
                <Text style={[styles.formulaText, { color: colors.primary }]}>
                  Summary & Data Analysis (n = {descOutcome.count})
                </Text>
              </View>
              <Pressable
                onPress={() => void handleCopyDescriptive()}
                style={[
                  styles.copyBtn,
                  { backgroundColor: copiedDesc ? colors.successSoft : colors.backgroundElement },
                ]}>
                {copiedDesc ? (
                  <Check size={14} color={colors.success} />
                ) : (
                  <Copy size={14} color={colors.textSecondary} />
                )}
                <Text
                  style={[
                    styles.copyText,
                    { color: copiedDesc ? colors.success : colors.textSecondary },
                  ]}>
                  {copiedDesc ? 'Copied' : 'Copy'}
                </Text>
              </Pressable>
            </View>

            <View style={[styles.summaryGrid, { borderTopColor: colors.borderSubtle }]}>
              <StatRow label="Mean (x̄)" value={formatPhysicsNumber(descOutcome.mean, 6)} colors={colors} />
              <StatRow label="Median (Q2)" value={formatPhysicsNumber(descOutcome.median, 6)} colors={colors} />
              <StatRow label="Mode(s)" value={descOutcome.modeLabel} colors={colors} />
              <StatRow label="Range (Max − Min)" value={formatPhysicsNumber(descOutcome.range, 6)} colors={colors} />
              <StatRow
                label="Min / Max"
                value={`${formatPhysicsNumber(descOutcome.min, 6)} / ${formatPhysicsNumber(descOutcome.max, 6)}`}
                colors={colors}
              />
              <StatRow
                label="Sum (Σx) / Count (n)"
                value={`${formatPhysicsNumber(descOutcome.sum, 6)} / ${descOutcome.count}`}
                colors={colors}
              />
              <StatRow
                label="Population Variance (σ²)"
                value={formatPhysicsNumber(descOutcome.populationVariance, 6)}
                colors={colors}
              />
              <StatRow
                label="Sample Variance (s²)"
                value={
                  descOutcome.sampleVariance !== null
                    ? formatPhysicsNumber(descOutcome.sampleVariance, 6)
                    : 'N/A (needs n ≥ 2)'
                }
                colors={colors}
              />
              <StatRow
                label="Population Std Dev (σ)"
                value={formatPhysicsNumber(descOutcome.populationStdDev, 6)}
                colors={colors}
              />
              <StatRow
                label="Sample Std Dev (s)"
                value={
                  descOutcome.sampleStdDev !== null
                    ? formatPhysicsNumber(descOutcome.sampleStdDev, 6)
                    : 'N/A (needs n ≥ 2)'
                }
                colors={colors}
              />
              <StatRow
                label="Quartiles (Q1 / Q2 / Q3)"
                value={`${formatPhysicsNumber(descOutcome.q1, 6)} / ${formatPhysicsNumber(descOutcome.q2, 6)} / ${formatPhysicsNumber(descOutcome.q3, 6)}`}
                colors={colors}
              />
              <StatRow label="Interquartile Range (IQR)" value={formatPhysicsNumber(descOutcome.iqr, 6)} colors={colors} />
            </View>

            {/* Calculation Steps */}
            <View style={[styles.stepsBox, { backgroundColor: colors.backgroundElement }]}>
              <Text style={[styles.subSectionTitle, { color: colors.text }]}>Calculation Steps</Text>
              {descOutcome.steps.map((step, i) => (
                <Text key={i} style={[styles.stepText, { color: colors.textSecondary }]} selectable>
                  {i + 1}. {step}
                </Text>
              ))}
            </View>

            {/* Sorted Values */}
            <View style={styles.fieldGroup}>
              <View style={styles.groupHeaderRow}>
                <Text style={[styles.subSectionTitle, { color: colors.text }]}>Sorted Values</Text>
                <View style={styles.sortToggleRow}>
                  {(['asc', 'desc'] as const).map((ord) => {
                    const active = sortOrder === ord;
                    return (
                      <Pressable
                        key={ord}
                        onPress={() => setSortOrder(ord)}
                        style={[
                          styles.sortPill,
                          {
                            backgroundColor: active ? colors.primarySoft : colors.backgroundElement,
                            borderColor: active ? colors.primary : colors.border,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.sortPillText,
                            { color: active ? colors.primary : colors.textSecondary },
                          ]}>
                          {ord === 'asc' ? 'Ascending' : 'Descending'}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
              <Text style={[styles.sortedText, { color: colors.textSecondary }]} selectable>
                {(sortOrder === 'asc' ? descOutcome.sortedAsc : descOutcome.sortedDesc)
                  .map((v) => formatPhysicsNumber(v, 6))
                  .join(', ')}
              </Text>
            </View>

            {/* Frequency Table */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.subSectionTitle, { color: colors.text }]}>Frequency Table</Text>
              <View style={[styles.tableWrap, { borderColor: colors.border }]}>
                <View style={[styles.tableHeader, { backgroundColor: colors.backgroundElement }]}>
                  <Text style={[styles.tableColVal, styles.colHeaderText, { color: colors.textSecondary }]}>Value</Text>
                  <Text style={[styles.tableColNum, styles.colHeaderText, { color: colors.textSecondary }]}>Count</Text>
                  <Text style={[styles.tableColNum, styles.colHeaderText, { color: colors.textSecondary }]}>Share %</Text>
                </View>
                {descOutcome.frequencyTable.map((row, idx) => (
                  <View key={idx} style={[styles.tableRow, { borderTopColor: colors.borderSubtle }]}>
                    <Text style={[styles.tableColVal, styles.colCellText, { color: colors.text }]}>
                      {formatPhysicsNumber(row.value, 6)}
                    </Text>
                    <Text style={[styles.tableColNum, styles.colCellText, { color: colors.text }]}>
                      {row.count}
                    </Text>
                    <Text style={[styles.tableColNum, styles.colCellText, { color: colors.textSecondary }]}>
                      {row.relativePct.toFixed(1)}%
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )
      ) : (
        <FormulaResultCard outcome={outcome} />
      )}
    </View>
  );
}

function StatRow({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useAppContext>['colors'];
}) {
  return (
    <View style={styles.extraRow}>
      <Text style={[styles.extraLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.extraVal, { color: colors.text }]} selectable>
        {value}
      </Text>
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
  colors,
}: {
  label: string;
  value: string;
  onChangeText: (val: string) => void;
  colors: ReturnType<typeof useAppContext>['colors'];
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType="numeric"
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
  multilineInput: {
    minHeight: 84,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14.5,
    fontWeight: '600',
    fontFamily: Fonts.mono,
    textAlignVertical: 'top',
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
  groupHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.md,
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  intervalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  intervalInput: {
    flex: 1,
    minHeight: 40,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: 10,
    fontSize: 13.5,
    fontWeight: '600',
    fontFamily: Fonts.mono,
  },
  trashBtn: {
    width: 36,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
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
  noteBox: {
    padding: 10,
    borderRadius: Radius.md,
  },
  noteText: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  errorCard: {
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  formulaPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    flexShrink: 1,
  },
  formulaText: {
    fontSize: 12,
    fontWeight: '700',
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.md,
  },
  copyText: {
    fontSize: 12,
    fontWeight: '600',
  },
  summaryGrid: {
    borderTopWidth: 1,
    paddingTop: 8,
    gap: 6,
  },
  extraRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  extraLabel: {
    fontSize: 12.5,
    flexShrink: 1,
  },
  extraVal: {
    fontSize: 12.5,
    fontWeight: '700',
    fontFamily: Fonts.mono,
    textAlign: 'right',
    flexShrink: 1,
  },
  stepsBox: {
    padding: 10,
    borderRadius: Radius.md,
    gap: 4,
  },
  subSectionTitle: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  stepText: {
    fontSize: 11.5,
    lineHeight: 16,
    fontFamily: Fonts.mono,
  },
  sortToggleRow: {
    flexDirection: 'row',
    gap: 6,
  },
  sortPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  sortPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  sortedText: {
    fontSize: 12.5,
    fontFamily: Fonts.mono,
    lineHeight: 18,
  },
  tableWrap: {
    borderWidth: 1,
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  tableRow: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderTopWidth: 1,
  },
  tableColVal: {
    flex: 1.3,
  },
  tableColNum: {
    flex: 1,
    textAlign: 'right',
  },
  colHeaderText: {
    fontSize: 11,
    fontWeight: '700',
  },
  colCellText: {
    fontSize: 12,
    fontFamily: Fonts.mono,
  },
});
