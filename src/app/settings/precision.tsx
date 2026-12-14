import { Hash } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';

import {
  SettingsSection,
  SettingsSubpageHeader,
  SettingsSwitchRow,
} from '@/components/settings/settings-ui';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TactilePressable as Pressable } from '@/components/ui/tactile-pressable';
import { Fonts, Radius } from '@/constants/theme';
import {
  ALLOWED_PRECISIONS,
  useAppContext,
  type FormulaDisplayPreference,
} from '@/context/app-context';
import { evaluateExpression } from '@/engines/calculator-engine';

const FORMULA_MODES: { id: FormulaDisplayPreference; label: string }[] = [
  { id: 'full', label: 'Full Steps & Notes' },
  { id: 'compact', label: 'Compact Result' },
];

export default function PrecisionSettingsScreen() {
  const {
    colors,
    decimalPrecision,
    setDecimalPrecision,
    scientificNotation,
    setScientificNotation,
    thousandsGrouping,
    setThousandsGrouping,
    formulaDisplay,
    setFormulaDisplay,
  } = useAppContext();

  const [customPrecision, setCustomPrecision] = useState(String(decimalPrecision));

  const applyCustomPrecision = () => {
    const parsed = Number(customPrecision.trim());
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 12) {
      Alert.alert('Invalid Precision', 'Enter a whole number between 0 and 12.');
      return;
    }
    setDecimalPrecision(parsed);
  };

  const samplePi = evaluateExpression('pi', {
    decimalPrecision,
    scientificNotation,
    thousandsGrouping,
  });
  const sampleLarge = evaluateExpression('125000 / 3', {
    decimalPrecision,
    scientificNotation,
    thousandsGrouping,
  });

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <SettingsSubpageHeader
        icon={Hash}
        title="Decimal Precision & Display"
        subtitle="Configure rounding precision (0–12 digits), scientific notation, and formula output detail"
        colors={colors}
      />

      <SettingsSection label="Rounding Precision" colors={colors}>
        <View style={styles.block}>
          <Text style={[styles.blockTitle, { color: colors.text }]}>
            Decimal Places: {decimalPrecision} {decimalPrecision === 1 ? 'digit' : 'digits'}
          </Text>
          <View style={styles.chipRow}>
            {ALLOWED_PRECISIONS.map((precision) => {
              const active = decimalPrecision === precision;
              return (
                <Pressable
                  key={precision}
                  onPress={() => {
                    setDecimalPrecision(precision);
                    setCustomPrecision(String(precision));
                  }}
                  style={[
                    styles.precisionChip,
                    {
                      backgroundColor: active ? colors.primary : colors.backgroundElement,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? colors.primaryText : colors.textSecondary },
                    ]}>
                    {precision}
                  </Text>
                </Pressable>
              );
            })}
            <View style={styles.customPrecisionWrap}>
              <TextInput
                value={customPrecision}
                onChangeText={setCustomPrecision}
                keyboardType="number-pad"
                maxLength={2}
                placeholder="0-12"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.customInput,
                  {
                    color: colors.text,
                    backgroundColor: colors.backgroundElement,
                    borderColor: colors.border,
                  },
                ]}
              />
              <Pressable
                onPress={applyCustomPrecision}
                style={[styles.customApplyBtn, { backgroundColor: colors.primarySoft }]}>
                <Text style={[styles.customApplyText, { color: colors.primary }]}>Apply</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </SettingsSection>

      <SettingsSection label="Formatting" colors={colors}>
        <SettingsSwitchRow
          title="Number Formatting (Thousands Separator)"
          description="Group large integers with commas (e.g. 41,666.67 vs 41666.67)"
          value={thousandsGrouping}
          onValueChange={setThousandsGrouping}
          colors={colors}
        />

        <SettingsSwitchRow
          title="Scientific Notation"
          description="Format non-zero results in scientific exponential form (e.g. 4.1667e+4)"
          value={scientificNotation}
          onValueChange={setScientificNotation}
          colors={colors}
        />

        <View style={styles.block}>
          <Text style={[styles.blockTitle, { color: colors.text }]}>Formula Display</Text>
          <View style={styles.chipRow}>
            {FORMULA_MODES.map((m) => {
              const active = formulaDisplay === m.id;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => setFormulaDisplay(m.id)}
                  style={[
                    styles.choiceChip,
                    {
                      backgroundColor: active ? colors.primary : colors.backgroundElement,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? colors.primaryText : colors.textSecondary },
                    ]}>
                    {m.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </SettingsSection>

      <SettingsSection label="Live Output Preview" colors={colors}>
        <View style={styles.previewBox}>
          <View style={styles.previewRow}>
            <Text style={[styles.previewExpr, { color: colors.textSecondary }]}>π</Text>
            <Text style={[styles.previewVal, { color: colors.primary }]}>
              {samplePi.ok ? samplePi.displayFormatted : '3.141593'}
            </Text>
          </View>
          <View style={styles.previewRow}>
            <Text style={[styles.previewExpr, { color: colors.textSecondary }]}>125000 / 3</Text>
            <Text style={[styles.previewVal, { color: colors.primary }]}>
              {sampleLarge.ok ? sampleLarge.displayFormatted : '41,666.666667'}
            </Text>
          </View>
        </View>
      </SettingsSection>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  block: {
    padding: 14,
    gap: 10,
  },
  blockTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  precisionChip: {
    minWidth: 44,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
  },
  choiceChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  customPrecisionWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  customInput: {
    width: 54,
    height: 36,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: 8,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  customApplyBtn: {
    paddingHorizontal: 12,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customApplyText: {
    fontSize: 12,
    fontWeight: '700',
  },
  previewBox: {
    padding: 14,
    gap: 8,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewExpr: {
    fontSize: 13,
    fontFamily: Fonts.mono,
  },
  previewVal: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
});
