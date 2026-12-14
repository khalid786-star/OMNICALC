import * as Clipboard from 'expo-clipboard';
import { ArrowLeftRight, Check, Copy } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { CountUpText } from '@/components/ui/count-up-text';
import { TactilePressable as Pressable } from '@/components/ui/tactile-pressable';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { useTransientFlag } from '@/hooks/use-transient-flag';
import {
  UNIT_CATEGORIES,
  convertUnitValue,
  getUnitCategoryById,
  type UnitCategoryId,
} from '@/engines/unit-converter-engine';

interface UnitConverterViewProps {
  categoryId: string;
  categoryName: string;
  initialTopic?: string;
  lockTopic?: boolean;
}

export function UnitConverterView({
  categoryId,
  categoryName,
  initialTopic,
  lockTopic = false,
}: UnitConverterViewProps) {
  const { colors, decimalPrecision, recordCalculation } = useAppContext();

  const resolvedUnitCat = (
    UNIT_CATEGORIES.some((u) => u.id === initialTopic) ? initialTopic : 'length'
  ) as UnitCategoryId;
  const [unitCategoryId, setUnitCategoryId] = useState<UnitCategoryId>(resolvedUnitCat);
  const activeCategory = getUnitCategoryById(unitCategoryId);

  const [fromUnitId, setFromUnitId] = useState<string>(activeCategory.units[0]?.id ?? 'm');
  const [toUnitId, setToUnitId] = useState<string>(
    activeCategory.units[Math.min(1, activeCategory.units.length - 1)]?.id ?? 'km'
  );
  const [inputValue, setInputValue] = useState('1000');
  const { activeKey: copiedKey, trigger: triggerCopied } = useTransientFlag(1400);
  const copied = copiedKey !== null;

  const selectCategory = (nextId: UnitCategoryId) => {
    const nextCat = getUnitCategoryById(nextId);
    setUnitCategoryId(nextId);
    setFromUnitId(nextCat.units[0].id);
    setToUnitId(nextCat.units[Math.min(1, nextCat.units.length - 1)].id);
  };

  const handleSwap = () => {
    const oldFrom = fromUnitId;
    const oldTo = toUnitId;
    setFromUnitId(oldTo);
    setToUnitId(oldFrom);
  };

  const outcome = useMemo(
    () =>
      convertUnitValue(
        unitCategoryId,
        inputValue,
        fromUnitId,
        toUnitId,
        decimalPrecision
      ),
    [decimalPrecision, fromUnitId, inputValue, toUnitId, unitCategoryId]
  );

  const handleCopy = async () => {
    if (!outcome.ok) return;
    await Clipboard.setStringAsync(`${outcome.formattedOutput} ${outcome.toUnit.symbol}`);
    triggerCopied('unit');
  };

  const handleSaveToHistory = () => {
    if (!outcome.ok) return;
    void recordCalculation({
      expression: `${outcome.formattedInput} ${outcome.fromUnit.symbol} → ${outcome.toUnit.symbol}`,
      result: `${outcome.formattedOutput} ${outcome.toUnit.symbol}`,
      categoryId,
      categoryName,
    });
  };

  return (
    <View style={styles.container}>
      {/* 12 Unit Category Chips */}
      {!lockTopic ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}>
          {UNIT_CATEGORIES.map((cat) => {
            const active = cat.id === unitCategoryId;
            return (
              <Pressable
                key={cat.id}
                onPress={() => selectCategory(cat.id)}
                style={[
                  styles.catChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.catChipText,
                    { color: active ? colors.primaryText : colors.textSecondary },
                  ]}>
                  {cat.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      {/* Input & Unit Pickers */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        <View style={styles.inputHeader}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
            {`${activeCategory.name} Value`}
          </Text>
          <Text style={[styles.precisionTag, { color: colors.textMuted }]}>
            {`Precision: ${decimalPrecision} dec`}
          </Text>
        </View>

        <View style={styles.inputRow}>
          <TextInput
            value={inputValue}
            onChangeText={setInputValue}
            keyboardType="numeric"
            placeholder="Enter value"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.textInput,
              {
                color: colors.text,
                backgroundColor: colors.backgroundElement,
                borderColor: outcome.ok ? colors.border : colors.warning,
              },
            ]}
          />
          <Pressable
            onPress={() => setInputValue('')}
            style={[
              styles.clearBtn,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}>
            <Text style={[styles.clearBtnText, { color: colors.textSecondary }]}>CLR</Text>
          </Pressable>
        </View>

        {/* Source Unit */}
        <View style={styles.unitGroup}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>From Unit</Text>
          <View style={styles.unitWrap}>
            {activeCategory.units.map((u) => {
              const active = u.id === fromUnitId;
              return (
                <Pressable
                  key={`from-${u.id}`}
                  onPress={() => setFromUnitId(u.id)}
                  style={[
                    styles.unitPill,
                    {
                      backgroundColor: active ? colors.primary : colors.backgroundElement,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.unitPillText,
                      { color: active ? colors.primaryText : colors.textSecondary },
                    ]}>
                    {`${u.label} (${u.symbol})`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Swap Button */}
        <AnimatedPressable
          onPress={handleSwap}
          pressedScale={0.96}
          accessibilityRole="button"
          accessibilityLabel="Swap source and destination units"
          style={[
            styles.swapButton,
            { backgroundColor: colors.primarySoft },
          ]}>
          <ArrowLeftRight size={15} color={colors.primary} strokeWidth={2.2} />
          <Text style={[styles.swapText, { color: colors.primary }]}>Swap Units</Text>
        </AnimatedPressable>

        {/* Destination Unit */}
        <View style={styles.unitGroup}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>To Unit</Text>
          <View style={styles.unitWrap}>
            {activeCategory.units.map((u) => {
              const active = u.id === toUnitId;
              return (
                <Pressable
                  key={`to-${u.id}`}
                  onPress={() => setToUnitId(u.id)}
                  style={[
                    styles.unitPill,
                    {
                      backgroundColor: active ? colors.primary : colors.backgroundElement,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.unitPillText,
                      { color: active ? colors.primaryText : colors.textSecondary },
                    ]}>
                    {`${u.label} (${u.symbol})`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      {/* Conversion Result or Error */}
      {!outcome.ok ? (
        <View
          style={[
            styles.errorCard,
            { backgroundColor: colors.warningSoft, borderColor: colors.warning },
          ]}>
          <Text style={[styles.errorText, { color: colors.warning }]}>{outcome.error}</Text>
        </View>
      ) : (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <View style={styles.resultHeader}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              Converted Result
            </Text>
            <View style={styles.resultActions}>
              <AnimatedPressable
                onPress={() => void handleCopy()}
                pressedScale={0.94}
                style={[
                  styles.smallBtn,
                  { backgroundColor: copied ? colors.successSoft : colors.backgroundElement },
                ]}>
                {copied ? (
                  <Check size={14} color={colors.success} />
                ) : (
                  <Copy size={14} color={colors.textSecondary} />
                )}
                <Text
                  style={[
                    styles.smallBtnText,
                    { color: copied ? colors.success : colors.textSecondary },
                  ]}>
                  {copied ? 'Copied' : 'Copy'}
                </Text>
              </AnimatedPressable>
              <AnimatedPressable
                onPress={handleSaveToHistory}
                pressedScale={0.94}
                style={[styles.smallBtn, { backgroundColor: colors.primarySoft }]}>
                <Text style={[styles.smallBtnText, { color: colors.primary }]}>Save History</Text>
              </AnimatedPressable>
            </View>
          </View>

          <CountUpText
            display={`${outcome.formattedOutput} ${outcome.toUnit.symbol}`}
            style={[styles.resultValue, { color: colors.text }]}
          />

          <View style={[styles.formulaBox, { backgroundColor: colors.backgroundElement }]}>
            <Text style={[styles.formulaLabel, { color: colors.textMuted }]}>
              Conversion Formula
            </Text>
            <Text style={[styles.formulaText, { color: colors.textSecondary }]} selectable>
              {outcome.formula}
            </Text>
          </View>
        </View>
      )}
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
  catChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  catChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  card: {
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 12,
  },
  inputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  precisionTag: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  textInput: {
    flex: 1,
    minHeight: 46,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 17,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  clearBtn: {
    height: 46,
    paddingHorizontal: 14,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    fontSize: 12,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
  unitGroup: {
    gap: 6,
  },
  unitWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  unitPill: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  unitPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  swapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: Radius.full,
  },
  swapText: {
    fontSize: 12.5,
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
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
  resultActions: {
    flexDirection: 'row',
    gap: 6,
  },
  smallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  smallBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  resultValue: {
    fontSize: 24,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
  formulaBox: {
    padding: 10,
    borderRadius: Radius.md,
    gap: 2,
  },
  formulaLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  formulaText: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: Fonts.mono,
  },
});
