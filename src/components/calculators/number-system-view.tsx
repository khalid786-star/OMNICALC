import * as Clipboard from 'expo-clipboard';
import { ArrowLeftRight, Check, Copy } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { CalculateButton } from '@/components/ui/calculate-button';
import { TactilePressable as Pressable } from '@/components/ui/tactile-pressable';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { useTransientFlag } from '@/hooks/use-transient-flag';
import {
  NUMBER_BASES,
  binaryArithmetic,
  convertNumberBase,
  getBaseName,
  type BinaryOperator,
  type NumberBase,
} from '@/engines/number-system-engine';

interface NumberSystemViewProps {
  categoryId: string;
  categoryName: string;
  initialTopic?: string;
  lockTopic?: boolean;
}

type NumberSystemTab = 'convert' | 'binary-math';

const BINARY_OPERATORS: BinaryOperator[] = ['+', '-', '×', '÷'];

export function NumberSystemView({
  categoryId,
  categoryName,
  initialTopic,
  lockTopic = false,
}: NumberSystemViewProps) {
  const { colors, decimalPrecision, recordCalculation } = useAppContext();

  const [activeTab, setActiveTab] = useState<NumberSystemTab>(
    initialTopic === 'binary-math' ? 'binary-math' : 'convert'
  );

  // Base Converter state
  const [fromBase, setFromBase] = useState<NumberBase>(10);
  const [toBase, setToBase] = useState<NumberBase>(2);
  const [inputValue, setInputValue] = useState('42');
  const [fractionPrecisionOverride, setFractionPrecisionOverride] = useState<number | null>(null);

  // Binary Arithmetic state
  const [binA, setBinA] = useState('1010');
  const [binOp, setBinOp] = useState<BinaryOperator>('+');
  const [binB, setBinB] = useState('0101');
  const [binResultError, setBinResultError] = useState<string | null>(null);
  const { activeKey: copiedKey, trigger: triggerCopied } = useTransientFlag(1400);

  const activeFractionalPrecision = fractionPrecisionOverride ?? Math.max(1, decimalPrecision);

  const conversionOutcome = useMemo(
    () =>
      convertNumberBase(inputValue, fromBase, toBase, {
        fractionalPrecision: activeFractionalPrecision,
      }),
    [activeFractionalPrecision, fromBase, inputValue, toBase]
  );

  const binaryOutcome = useMemo(
    () => binaryArithmetic(binA, binOp, binB),
    [binA, binB, binOp]
  );

  const handleCopy = async (key: string, text: string) => {
    await Clipboard.setStringAsync(text);
    triggerCopied(key);
  };

  const handleSwapBases = () => {
    const oldFrom = fromBase;
    const oldTo = toBase;
    setFromBase(oldTo);
    setToBase(oldFrom);
    if (conversionOutcome.ok) {
      setInputValue(conversionOutcome.outputFormatted);
    }
  };

  const handleSaveConversion = () => {
    if (!conversionOutcome.ok) return;
    void recordCalculation({
      expression: `${conversionOutcome.inputFormatted} (${getBaseName(fromBase)} → ${getBaseName(toBase)})`,
      result: conversionOutcome.outputFormatted,
      categoryId,
      categoryName,
    });
  };

  const handleComputeBinary = () => {
    if (!binaryOutcome.ok) {
      setBinResultError(binaryOutcome.error);
      return;
    }
    setBinResultError(null);
    void recordCalculation({
      expression: `${binaryOutcome.leftBinary}₂ ${binaryOutcome.operator} ${binaryOutcome.rightBinary}₂`,
      result: `${binaryOutcome.resultBinary}₂ (${binaryOutcome.resultDecimal}₁₀)`,
      categoryId,
      categoryName,
    });
  };

  const handleToggleSign = () => {
    setInputValue((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return '-';
      return trimmed.startsWith('-') ? trimmed.slice(1) : `-${trimmed}`;
    });
  };

  return (
    <View style={styles.container}>
      {/* Sub-mode Switcher */}
      {!lockTopic ? (
        <View
          style={[
            styles.segmentedWrap,
            { backgroundColor: colors.backgroundElement, borderColor: colors.border },
          ]}>
          <Pressable
            onPress={() => setActiveTab('convert')}
            style={[
              styles.segmentBtn,
              activeTab === 'convert' && { backgroundColor: colors.surface },
            ]}>
            <Text
              style={[
                styles.segmentText,
                { color: activeTab === 'convert' ? colors.primary : colors.textSecondary },
              ]}>
              Base Converter
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setActiveTab('binary-math')}
            style={[
              styles.segmentBtn,
              activeTab === 'binary-math' && { backgroundColor: colors.surface },
            ]}>
            <Text
              style={[
                styles.segmentText,
                { color: activeTab === 'binary-math' ? colors.primary : colors.textSecondary },
              ]}>
              Binary Arithmetic
            </Text>
          </Pressable>
        </View>
      ) : null}

      {activeTab === 'convert' ? (
        <View style={styles.section}>
          {/* From Base Selector */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <View style={styles.baseSelectors}>
              <View style={styles.baseCol}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>From Base</Text>
                <View style={styles.baseChipRow}>
                  {NUMBER_BASES.map((b) => {
                    const active = fromBase === b.base;
                    return (
                      <Pressable
                        key={`from-${b.base}`}
                        onPress={() => setFromBase(b.base)}
                        style={[
                          styles.baseChip,
                          {
                            backgroundColor: active ? colors.primary : colors.backgroundElement,
                            borderColor: active ? colors.primary : colors.border,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.baseChipText,
                            { color: active ? colors.primaryText : colors.textSecondary },
                          ]}>
                          {b.shortLabel}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <Pressable
                onPress={handleSwapBases}
                accessibilityRole="button"
                accessibilityLabel="Swap source and target base"
                style={({ pressed }) => [
                  styles.swapBtn,
                  {
                    backgroundColor: colors.primarySoft,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}>
                <ArrowLeftRight size={16} color={colors.primary} strokeWidth={2.2} />
              </Pressable>

              <View style={styles.baseCol}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>To Base</Text>
                <View style={styles.baseChipRow}>
                  {NUMBER_BASES.map((b) => {
                    const active = toBase === b.base;
                    return (
                      <Pressable
                        key={`to-${b.base}`}
                        onPress={() => setToBase(b.base)}
                        style={[
                          styles.baseChip,
                          {
                            backgroundColor: active ? colors.primary : colors.backgroundElement,
                            borderColor: active ? colors.primary : colors.border,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.baseChipText,
                            { color: active ? colors.primaryText : colors.textSecondary },
                          ]}>
                          {b.shortLabel}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>

            {/* Input Row */}
            <View style={styles.inputRow}>
              <TextInput
                value={inputValue}
                onChangeText={setInputValue}
                placeholder={`Enter ${getBaseName(fromBase)} value`}
                placeholderTextColor={colors.textMuted}
                autoCapitalize="characters"
                autoCorrect={false}
                style={[
                  styles.textInput,
                  {
                    color: colors.text,
                    backgroundColor: colors.backgroundElement,
                    borderColor: conversionOutcome.ok ? colors.border : colors.warning,
                  },
                ]}
              />
              <Pressable
                onPress={handleToggleSign}
                style={[
                  styles.signBtn,
                  { backgroundColor: colors.backgroundElement, borderColor: colors.border },
                ]}>
                <Text style={[styles.signBtnText, { color: colors.text }]}>+/-</Text>
              </Pressable>
              <Pressable
                onPress={() => setInputValue('')}
                style={[
                  styles.signBtn,
                  { backgroundColor: colors.backgroundElement, borderColor: colors.border },
                ]}>
                <Text style={[styles.signBtnText, { color: colors.textSecondary }]}>CLR</Text>
              </Pressable>
            </View>

            <Text style={[styles.hintText, { color: colors.textMuted }]}>
              {NUMBER_BASES.find((b) => b.base === fromBase)?.allowedDescription}
            </Text>

            <View style={styles.precisionRow}>
              <Text style={[styles.hintText, { color: colors.textSecondary }]}>
                Fraction Precision:
              </Text>
              {[
                { label: `Settings (${decimalPrecision})`, val: null },
                { label: '4', val: 4 },
                { label: '8', val: 8 },
                { label: '12', val: 12 },
                { label: '16', val: 16 },
              ].map((opt) => {
                const active = fractionPrecisionOverride === opt.val;
                return (
                  <Pressable
                    key={opt.label}
                    onPress={() => setFractionPrecisionOverride(opt.val)}
                    style={[
                      styles.precisionChip,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.backgroundElement,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.precisionChipText,
                        { color: active ? colors.primary : colors.textSecondary },
                      ]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Primary Output / Error */}
          {!conversionOutcome.ok ? (
            <View
              style={[
                styles.errorCard,
                { backgroundColor: colors.warningSoft, borderColor: colors.warning },
              ]}>
              <Text style={[styles.errorText, { color: colors.warning }]}>
                {conversionOutcome.error}
              </Text>
            </View>
          ) : (
            <>
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}>
                <View style={styles.resultHeader}>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                    {`${getBaseName(fromBase)} → ${getBaseName(toBase)} Result`}
                  </Text>
                  <View style={styles.resultActions}>
                    <Pressable
                      onPress={() => void handleCopy('primary', conversionOutcome.outputFormatted)}
                      style={[
                        styles.smallActionBtn,
                        {
                          backgroundColor:
                            copiedKey === 'primary'
                              ? colors.successSoft
                              : colors.backgroundElement,
                        },
                      ]}>
                      {copiedKey === 'primary' ? (
                        <Check size={14} color={colors.success} />
                      ) : (
                        <Copy size={14} color={colors.textSecondary} />
                      )}
                      <Text
                        style={[
                          styles.smallActionText,
                          {
                            color:
                              copiedKey === 'primary' ? colors.success : colors.textSecondary,
                          },
                        ]}>
                        {copiedKey === 'primary' ? 'Copied' : 'Copy'}
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={handleSaveConversion}
                      style={[styles.smallActionBtn, { backgroundColor: colors.primarySoft }]}>
                      <Text style={[styles.smallActionText, { color: colors.primary }]}>
                        Save History
                      </Text>
                    </Pressable>
                  </View>
                </View>

                <Text style={[styles.bigOutput, { color: colors.text }]} selectable>
                  {conversionOutcome.outputFormatted}
                </Text>
                {conversionOutcome.limitationNote ? (
                  <Text style={[styles.hintText, { color: colors.textSecondary }]}>
                    {conversionOutcome.limitationNote}
                  </Text>
                ) : null}
              </View>

              {/* All 4 Bases Breakdown */}
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>All Number Systems</Text>
                {NUMBER_BASES.map((b, idx) => {
                  const val = conversionOutcome.allBases[b.base];
                  const isLast = idx === NUMBER_BASES.length - 1;
                  return (
                    <View
                      key={b.base}
                      style={[
                        styles.allBaseRow,
                        !isLast && {
                          borderBottomWidth: StyleSheet.hairlineWidth,
                          borderBottomColor: colors.border,
                        },
                      ]}>
                      <Text style={[styles.allBaseLabel, { color: colors.textSecondary }]}>
                        {`${b.name} (${b.shortLabel})`}
                      </Text>
                      <Text style={[styles.allBaseValue, { color: colors.text }]} selectable>
                        {val}
                      </Text>
                    </View>
                  );
                })}
              </View>

              {/* Conversion Steps */}
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>Conversion Steps</Text>
                {conversionOutcome.steps.map((step, idx) => (
                  <Text key={`step-${idx}`} style={[styles.stepText, { color: colors.textSecondary }]}>
                    {`${idx + 1}. ${step}`}
                  </Text>
                ))}
              </View>
            </>
          )}
        </View>
      ) : (
        /* Binary Arithmetic */
        <View style={styles.section}>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              First Binary Operand (Base 2)
            </Text>
            <TextInput
              value={binA}
              onChangeText={(text) => {
                setBinA(text);
                setBinResultError(null);
              }}
              placeholder="e.g. 1010 or -101"
              placeholderTextColor={colors.textMuted}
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

            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Operation</Text>
            <View style={styles.opRow}>
              {BINARY_OPERATORS.map((op) => {
                const active = binOp === op;
                return (
                  <Pressable
                    key={op}
                    onPress={() => {
                      setBinOp(op);
                      setBinResultError(null);
                    }}
                    style={[
                      styles.opBtn,
                      {
                        backgroundColor: active ? colors.primary : colors.backgroundElement,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.opBtnText,
                        { color: active ? colors.primaryText : colors.text },
                      ]}>
                      {op}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.resultHeader}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                Second Binary Operand (Base 2)
              </Text>
              <View style={styles.resultActions}>
                <Pressable
                  onPress={() => {
                    setBinA(binB);
                    setBinB(binA);
                    setBinResultError(null);
                  }}
                  style={[styles.smallActionBtn, { backgroundColor: colors.backgroundElement }]}>
                  <Text style={[styles.smallActionText, { color: colors.textSecondary }]}>
                    Swap A/B
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setBinA('');
                    setBinB('');
                    setBinResultError(null);
                  }}
                  style={[styles.smallActionBtn, { backgroundColor: colors.backgroundElement }]}>
                  <Text style={[styles.smallActionText, { color: colors.textSecondary }]}>
                    Clear
                  </Text>
                </Pressable>
              </View>
            </View>
            <TextInput
              value={binB}
              onChangeText={(text) => {
                setBinB(text);
                setBinResultError(null);
              }}
              placeholder="e.g. 0101"
              placeholderTextColor={colors.textMuted}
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

            <CalculateButton label="Calculate & Save to History" onPress={handleComputeBinary} />
          </View>

          {binResultError || !binaryOutcome.ok ? (
            <View
              style={[
                styles.errorCard,
                { backgroundColor: colors.warningSoft, borderColor: colors.warning },
              ]}>
              <Text style={[styles.errorText, { color: colors.warning }]}>
                {binResultError ?? (!binaryOutcome.ok ? binaryOutcome.error : '')}
              </Text>
            </View>
          ) : (
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}>
              <View style={styles.resultHeader}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>Binary Result</Text>
                <Pressable
                  onPress={() => void handleCopy('bin', binaryOutcome.resultBinary)}
                  style={[
                    styles.smallActionBtn,
                    {
                      backgroundColor:
                        copiedKey === 'bin' ? colors.successSoft : colors.backgroundElement,
                    },
                  ]}>
                  {copiedKey === 'bin' ? (
                    <Check size={14} color={colors.success} />
                  ) : (
                    <Copy size={14} color={colors.textSecondary} />
                  )}
                  <Text
                    style={[
                      styles.smallActionText,
                      { color: copiedKey === 'bin' ? colors.success : colors.textSecondary },
                    ]}>
                    {copiedKey === 'bin' ? 'Copied' : 'Copy'}
                  </Text>
                </Pressable>
              </View>

              <Text style={[styles.bigOutput, { color: colors.text }]} selectable>
                {`${binaryOutcome.resultBinary}₂`}
              </Text>
              <Text style={[styles.decimalSubText, { color: colors.textSecondary }]}>
                {`Decimal equivalent: ${binaryOutcome.resultDecimal}₁₀`}
                {binaryOutcome.remainderBinary
                  ? `   |   Remainder: ${binaryOutcome.remainderBinary}₂ (${binaryOutcome.remainderDecimal}₁₀)`
                  : ''}
              </Text>

              <View style={styles.stepsDivider} />
              {binaryOutcome.steps.map((step, idx) => (
                <Text key={`bstep-${idx}`} style={[styles.stepText, { color: colors.textSecondary }]}>
                  {`${idx + 1}. ${step}`}
                </Text>
              ))}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  segmentedWrap: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  section: {
    gap: 12,
  },
  card: {
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 10,
  },
  baseSelectors: {
    gap: 10,
  },
  baseCol: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  baseChipRow: {
    flexDirection: 'row',
    gap: 6,
  },
  baseChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  baseChipText: {
    fontSize: 12,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
  swapBtn: {
    alignSelf: 'flex-end',
    width: 34,
    height: 34,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    minHeight: 46,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  signBtn: {
    height: 46,
    paddingHorizontal: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
  hintText: {
    fontSize: 11.5,
  },
  precisionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  precisionChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  precisionChipText: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: Fonts.mono,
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
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
  resultActions: {
    flexDirection: 'row',
    gap: 6,
  },
  smallActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  smallActionText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  bigOutput: {
    fontSize: 24,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  allBaseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    gap: Spacing.two,
  },
  allBaseLabel: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  allBaseValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  stepText: {
    fontSize: 12.5,
    lineHeight: 18,
    fontFamily: Fonts.mono,
  },
  opRow: {
    flexDirection: 'row',
    gap: 8,
  },
  opBtn: {
    flex: 1,
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  opBtnText: {
    fontSize: 18,
    fontWeight: '800',
  },
  primaryActionBtn: {
    paddingVertical: 13,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  primaryActionText: {
    fontSize: 14,
    fontWeight: '700',
  },
  decimalSubText: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: Fonts.mono,
  },
  stepsDivider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 2,
  },
});
