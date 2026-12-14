import * as Clipboard from 'expo-clipboard';
import { Check, CheckCircle2, Copy } from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { CountUpText } from '@/components/ui/count-up-text';
import { MOTION_TIMING, useMotionEnabled } from '@/constants/motion';
import { Fonts, Radius } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { formatNumberDisplay } from '@/engines/number-format';
import type { PhysicsOutcome } from '@/engines/physics-engine';
import { useTransientFlag } from '@/hooks/use-transient-flag';

export function FormulaResultCard({ outcome }: { outcome: PhysicsOutcome | null }) {
  const {
    colors,
    formulaDisplay,
    scientificNotation,
    decimalPrecision,
    thousandsGrouping,
    triggerFeedback,
  } = useAppContext();
  const motionEnabled = useMotionEnabled();
  const { activeKey: copiedMode, trigger: triggerCopied } = useTransientFlag(1400);
  const lastOutcomeRef = useRef<PhysicsOutcome | null>(null);

  useEffect(() => {
    if (outcome && outcome !== lastOutcomeRef.current && !outcome.ok) {
      triggerFeedback('warning', 'warning');
    }
    lastOutcomeRef.current = outcome;
  }, [outcome, triggerFeedback]);

  if (!outcome) return null;

  if (!outcome.ok) {
    return (
      <Animated.View
        entering={motionEnabled ? FadeIn.duration(MOTION_TIMING.quickMs) : undefined}
        style={[
          styles.errorCard,
          { backgroundColor: colors.warningSoft, borderColor: colors.warning },
        ]}>
        <Text style={[styles.errorText, { color: colors.warning }]}>{outcome.error}</Text>
      </Animated.View>
    );
  }

  const isPureNumericStr = /^-?\d+(\.\d+)?$/.test(outcome.formattedResult.trim());

  const baseFormatted =
    scientificNotation && isPureNumericStr
      ? formatNumberDisplay(outcome.formattedResult, {
          decimalPrecision,
          scientificNotation: true,
          trimTrailingZeros: true,
        })
      : scientificNotation && Number.isFinite(outcome.resultValue) && outcome.resultValue !== 0
        ? outcome.resultValue.toExponential(Math.min(decimalPrecision, 8)).replace(/\.?0+e/, 'e')
        : isPureNumericStr
          ? formatNumberDisplay(outcome.formattedResult, {
              decimalPrecision,
              thousandsSeparator: thousandsGrouping,
              trimTrailingZeros: true,
            })
          : outcome.formattedResult;

  const fullNumericBase = isPureNumericStr
    ? formatNumberDisplay(outcome.formattedResult, {
        decimalPrecision: 14,
        thousandsSeparator: false,
        trimTrailingZeros: true,
      })
    : outcome.formattedResult;

  const formatWithUnit = (val: string) =>
    outcome.unit === 'SUVAT' || outcome.unit === 'ratio' || !outcome.unit
      ? val
      : val.includes(outcome.unit)
        ? val
        : `${val} ${outcome.unit}`;

  const displayResult = formatWithUnit(baseFormatted);
  const fullDisplayResult = formatWithUnit(fullNumericBase);
  const hasFullVariant = fullDisplayResult !== displayResult;

  const dynamicResultFontSize =
    displayResult.length > 28 ? 15.5 : displayResult.length > 18 ? 18 : 21;

  const handleCopy = async (mode: 'short' | 'full') => {
    const text = mode === 'full' ? fullDisplayResult : `${outcome.formula}: ${displayResult}`;
    await Clipboard.setStringAsync(text);
    triggerCopied(mode);
  };

  return (
    <Animated.View
      entering={motionEnabled ? FadeIn.duration(MOTION_TIMING.quickMs) : undefined}
      layout={motionEnabled ? LinearTransition.duration(MOTION_TIMING.cardMs) : undefined}
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.success },
      ]}>
      <View
        style={[
          styles.resultBanner,
          { backgroundColor: colors.successSoft, borderColor: colors.success },
        ]}>
        <View style={styles.resultBannerLeft}>
          <CheckCircle2 size={22} color={colors.success} strokeWidth={2.3} />
          <View style={styles.resultBannerText}>
            <Text style={[styles.resultBannerLabel, { color: colors.success }]}>Result</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.resultScrollContent}>
              <CountUpText
                display={displayResult}
                numericValue={scientificNotation ? undefined : outcome.resultValue}
                style={[
                  styles.resultValue,
                  { color: colors.text, fontSize: dynamicResultFontSize },
                ]}
              />
            </ScrollView>
          </View>
        </View>

        <View style={styles.copyActions}>
          {hasFullVariant ? (
            <AnimatedPressable
              onPress={() => void handleCopy('full')}
              soundEvent="success"
              haptic="success"
              pressedScale={0.94}
              accessibilityRole="button"
              accessibilityLabel="Copy full unrounded calculation result"
              style={[
                styles.copyBtn,
                { backgroundColor: copiedMode === 'full' ? colors.success : colors.surface },
              ]}>
              {copiedMode === 'full' ? (
                <Check size={13} color="#FFFFFF" />
              ) : (
                <Copy size={13} color={colors.textSecondary} />
              )}
              <Text
                style={[
                  styles.copyText,
                  { color: copiedMode === 'full' ? '#FFFFFF' : colors.textSecondary },
                ]}>
                {copiedMode === 'full' ? 'Copied' : 'Full'}
              </Text>
            </AnimatedPressable>
          ) : null}

          <AnimatedPressable
            onPress={() => void handleCopy('short')}
            soundEvent="success"
            haptic="success"
            pressedScale={0.94}
            accessibilityRole="button"
            accessibilityLabel="Copy calculation result"
            style={[
              styles.copyBtn,
              { backgroundColor: copiedMode === 'short' ? colors.success : colors.surface },
            ]}>
            {copiedMode === 'short' ? (
              <Check size={14} color="#FFFFFF" />
            ) : (
              <Copy size={14} color={colors.textSecondary} />
            )}
            <Text
              style={[
                styles.copyText,
                { color: copiedMode === 'short' ? '#FFFFFF' : colors.textSecondary },
              ]}>
              {copiedMode === 'short' ? 'Copied' : 'Copy'}
            </Text>
          </AnimatedPressable>
        </View>
      </View>

      {formulaDisplay === 'full' ? (
        <View style={[styles.stepsBox, { backgroundColor: colors.backgroundElement }]}>
          <Text style={[styles.stepsHeading, { color: colors.text }]}>Step-by-Step Solution</Text>
          <Text style={[styles.stepLine, { color: colors.textSecondary }]} selectable>
            {`1. Formula: ${outcome.formula}`}
          </Text>
          <Text style={[styles.stepLine, { color: colors.textSecondary }]} selectable>
            {`2. Substitute: ${outcome.substituted}`}
          </Text>
          <Text style={[styles.stepFinal, { color: colors.success }]} selectable>
            {`3. Calculate: ${displayResult}`}
          </Text>
        </View>
      ) : null}

      {formulaDisplay === 'full' && outcome.extras && outcome.extras.length > 0 ? (
        <View style={[styles.extrasWrap, { borderTopColor: colors.border }]}>
          {outcome.extras.map((extra) => (
            <View key={extra.label} style={styles.extraRow}>
              <Text style={[styles.extraLabel, { color: colors.textSecondary }]}>
                {extra.label}
              </Text>
              <Text style={[styles.extraValue, { color: colors.text }]} selectable>
                {extra.value}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  errorCard: {
    padding: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    padding: 12,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 10,
  },
  resultBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  resultBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  resultBannerText: {
    flex: 1,
    gap: 2,
  },
  resultBannerLabel: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  copyActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  copyText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  resultScrollContent: {
    alignItems: 'center',
    paddingRight: 6,
  },
  resultValue: {
    fontSize: 21,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
  stepsBox: {
    padding: 11,
    borderRadius: Radius.md,
    gap: 4,
  },
  stepsHeading: {
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 2,
  },
  stepLine: {
    fontSize: 12.5,
    lineHeight: 18,
    fontFamily: Fonts.mono,
  },
  stepFinal: {
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 19,
    fontFamily: Fonts.mono,
  },
  extrasWrap: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 8,
    gap: 6,
  },
  extraRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  extraLabel: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  extraValue: {
    fontSize: 13,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
});
