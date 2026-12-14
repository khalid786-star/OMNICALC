import * as Clipboard from 'expo-clipboard';
import { Check, Copy, Delete } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import Animated, { FadeIn } from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { CountUpText } from '@/components/ui/count-up-text';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { MOTION_TIMING, useMotionEnabled } from '@/constants/motion';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import {
  evaluateExpression,
  formatCalculatedNumber,
  toggleLastNumberSign,
} from '@/engines/calculator-engine';
import { useTransientFlag } from '@/hooks/use-transient-flag';
import type { SoundEventName } from '@/services/sound-events';

interface ExpressionCalculatorViewProps {
  mode: 'basic' | 'scientific';
  categoryId: string;
  categoryName: string;
  initialTopic?: string;
  allowModeSwitch?: boolean;
  showMemoryBar?: boolean;
  externalExpression?: { text: string; version: number } | null;
}

interface KeypadButton {
  label: string;
  insert?: string;
  action?: 'clear' | 'backspace' | 'equals' | 'negate' | 'ans';
  tone?: 'default' | 'operator' | 'accent' | 'danger' | 'fn' | 'backspace';
  span?: number;
}

const SCIENTIFIC_ROWS: KeypadButton[][] = [
  [
    { label: 'sin', insert: 'sin(', tone: 'fn' },
    { label: 'cos', insert: 'cos(', tone: 'fn' },
    { label: 'tan', insert: 'tan(', tone: 'fn' },
    { label: 'log', insert: 'log(', tone: 'fn' },
    { label: 'ln', insert: 'ln(', tone: 'fn' },
  ],
  [
    { label: 'sin⁻¹', insert: 'sin⁻¹(', tone: 'fn' },
    { label: 'cos⁻¹', insert: 'cos⁻¹(', tone: 'fn' },
    { label: 'tan⁻¹', insert: 'tan⁻¹(', tone: 'fn' },
    { label: '√', insert: '√(', tone: 'fn' },
    { label: 'xʸ', insert: '^', tone: 'fn' },
  ],
  [
    { label: 'sinh', insert: 'sinh(', tone: 'fn' },
    { label: 'cosh', insert: 'cosh(', tone: 'fn' },
    { label: 'tanh', insert: 'tanh(', tone: 'fn' },
    { label: 'ⁿ√', insert: '^(1/', tone: 'fn' },
    { label: 'n!', insert: '!', tone: 'fn' },
  ],
  [
    { label: 'π', insert: 'π', tone: 'fn' },
    { label: 'e', insert: 'e', tone: 'fn' },
    { label: '|x|', insert: 'abs(', tone: 'fn' },
    { label: 'mod', insert: ' mod ', tone: 'fn' },
    { label: '%', insert: '%', tone: 'fn' },
  ],
  [
    { label: 'x²', insert: '^2', tone: 'fn' },
    { label: '10ˣ', insert: '10^', tone: 'fn' },
    { label: 'eˣ', insert: 'e^', tone: 'fn' },
    { label: '1/x', insert: '1/(', tone: 'fn' },
    { label: 'EXP', insert: 'e+', tone: 'fn' },
  ],
];

const UTILITY_ROW: KeypadButton[] = [
  { label: '(', insert: '(', tone: 'fn' },
  { label: ')', insert: ')', tone: 'fn' },
  { label: '%', insert: '%', tone: 'fn' },
  { label: 'Ans', action: 'ans', tone: 'fn' },
];

const BASIC_ROWS: KeypadButton[][] = [
  [
    { label: 'AC', action: 'clear', tone: 'danger' },
    { label: 'DEL', action: 'backspace', tone: 'backspace', span: 2 },
    { label: '÷', insert: '÷', tone: 'operator' },
  ],
  [
    { label: '7', insert: '7' },
    { label: '8', insert: '8' },
    { label: '9', insert: '9' },
    { label: '×', insert: '×', tone: 'operator' },
  ],
  [
    { label: '4', insert: '4' },
    { label: '5', insert: '5' },
    { label: '6', insert: '6' },
    { label: '−', insert: '-', tone: 'operator' },
  ],
  [
    { label: '1', insert: '1' },
    { label: '2', insert: '2' },
    { label: '3', insert: '3' },
    { label: '+', insert: '+', tone: 'operator' },
  ],
  [
    { label: '+/-', action: 'negate', tone: 'operator' },
    { label: '0', insert: '0' },
    { label: '.', insert: '.' },
    { label: '=', action: 'equals', tone: 'accent' },
  ],
];

function getKeypadButtonSound(btn: KeypadButton): SoundEventName | 'none' {
  switch (btn.action) {
    case 'clear':
      return 'clear';
    case 'backspace':
      return 'backspace';
    case 'equals':
      return 'none';
    case 'negate':
    case 'ans':
      return 'operatorTap';
    default:
      break;
  }
  if (btn.label === '.') return 'decimalTap';
  if (btn.label === '(' || btn.label === ')') return 'parenTap';
  if (btn.tone === 'operator') return 'operatorTap';
  if (btn.tone === 'fn') return 'scientificFunctionTap';
  return 'numberTap';
}

const BINARY_OPERATORS = new Set(['+', '-', '×', '÷', '*', '/', '^']);

export function ExpressionCalculatorView({
  mode: initialMode,
  categoryId,
  categoryName,
  initialTopic,
  allowModeSwitch = false,
  showMemoryBar = false,
  externalExpression,
}: ExpressionCalculatorViewProps) {
  const {
    colors,
    angleMode,
    setAngleMode,
    decimalPrecision,
    scientificNotation,
    setScientificNotation,
    thousandsGrouping,
    triggerFeedback,
    recordCalculation,
  } = useAppContext();
  const motionEnabled = useMotionEnabled();

  const [activeMode, setActiveMode] = useState<'basic' | 'scientific'>(initialMode);
  const mode = allowModeSwitch ? activeMode : initialMode;

  const [expression, setExpression] = useState('');
  const [prevExpression, setPrevExpression] = useState<string | null>(null);
  const [lastAns, setLastAns] = useState<string | null>(null);
  const [resultText, setResultText] = useState<string | null>(null);
  const [displayResultText, setDisplayResultText] = useState<string | null>(null);
  const [fullResultText, setFullResultText] = useState<string | null>(null);
  const [isExactResult, setIsExactResult] = useState<boolean>(true);
  const [memoryValue, setMemoryValue] = useState<number>(0);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const { activeKey: copiedMode, trigger: triggerCopied } = useTransientFlag(1400);
  const [prevExternalExpression, setPrevExternalExpression] = useState(externalExpression);

  if (externalExpression !== prevExternalExpression) {
    setPrevExternalExpression(externalExpression);
    if (externalExpression?.text) {
      setExpression(externalExpression.text);
      setResultText(null);
      setDisplayResultText(null);
      setFullResultText(null);
      setErrorText(null);
      setJustEvaluated(false);
    }
  }

  const livePreview = useMemo(() => {
    if (!expression.trim() || justEvaluated) {
      return null;
    }
    const outcome = evaluateExpression(expression, {
      angleMode,
      decimalPrecision,
      scientificNotation,
      thousandsGrouping,
    });
    return outcome.ok
      ? {
          formatted: outcome.formatted,
          displayFormatted: outcome.displayFormatted,
          fullResult: outcome.fullResult,
          isExact: outcome.isExact,
        }
      : null;
  }, [angleMode, decimalPrecision, expression, justEvaluated, scientificNotation, thousandsGrouping]);

  const handleClear = () => {
    setExpression('');
    setPrevExpression(null);
    setResultText(null);
    setDisplayResultText(null);
    setFullResultText(null);
    setErrorText(null);
    setJustEvaluated(false);
  };

  const resolveActiveNumeric = (): number | null => {
    const src = resultText ?? livePreview?.formatted ?? expression;
    if (!src.trim()) return null;
    const outcome = evaluateExpression(src, { angleMode, decimalPrecision: 12 });
    return outcome.ok && Number.isFinite(outcome.value) ? outcome.value : null;
  };

  const handleMemoryAction = (op: 'MC' | 'MR' | 'M+' | 'M-') => {
    if (op === 'MC') {
      setMemoryValue(0);
      return;
    }
    if (op === 'MR') {
      const memStr = formatCalculatedNumber(memoryValue, decimalPrecision, false);
      if (justEvaluated) {
        setExpression(memStr);
        setResultText(null);
        setDisplayResultText(null);
        setFullResultText(null);
        setJustEvaluated(false);
      } else {
        setExpression((prev) => prev + memStr);
      }
      return;
    }
    const val = resolveActiveNumeric();
    if (val === null) return;
    setMemoryValue((prev) => (op === 'M+' ? prev + val : prev - val));
  };

  const handleBackspace = () => {
    setErrorText(null);
    if (justEvaluated) {
      setJustEvaluated(false);
    }
    setExpression((prev) => {
      const tokens = [
        'sin⁻¹(',
        'cos⁻¹(',
        'tan⁻¹(',
        'sinh(',
        'cosh(',
        'tanh(',
        ' mod ',
        'sqrt(',
        'asin(',
        'acos(',
        'atan(',
        'abs(',
        'sin(',
        'cos(',
        'tan(',
        'log(',
        'ln(',
        '√(',
      ];
      for (const tok of tokens) {
        if (prev.endsWith(tok)) {
          return prev.slice(0, prev.length - tok.length);
        }
      }
      return prev.slice(0, -1);
    });
  };

  const handleInsert = (token: string) => {
    setErrorText(null);

    if (justEvaluated && resultText !== null) {
      const startsWithBinary =
        BINARY_OPERATORS.has(token) || token === '%' || token === '!' || token === '^2' || token === ' mod ';
      if (startsWithBinary) {
        setExpression(resultText + token);
      } else {
        setExpression(token);
      }
      setResultText(null);
      setDisplayResultText(null);
      setFullResultText(null);
      setJustEvaluated(false);
      return;
    }

    setExpression((prev) => {
      // Prevent consecutive binary operators (except replacing operator cleanly)
      const lastChar = prev[prev.length - 1];
      if (
        prev.length > 0 &&
        BINARY_OPERATORS.has(token) &&
        BINARY_OPERATORS.has(lastChar) &&
        !(token === '-' && lastChar !== '-')
      ) {
        return prev.slice(0, -1) + token;
      }
      return prev + token;
    });
  };

  const handleNegate = () => {
    setErrorText(null);
    if (justEvaluated && resultText !== null) {
      const toggled = toggleLastNumberSign(resultText);
      setExpression(toggled);
      setResultText(null);
      setDisplayResultText(null);
      setFullResultText(null);
      setJustEvaluated(false);
      return;
    }
    setExpression((prev) => toggleLastNumberSign(prev));
  };

  const handleEquals = () => {
    if (!expression.trim()) {
      return;
    }
    const outcome = evaluateExpression(expression, {
      angleMode,
      decimalPrecision,
      scientificNotation,
      thousandsGrouping,
    });
    if (outcome.ok) {
      setPrevExpression(expression);
      setLastAns(outcome.formatted);
      setResultText(outcome.formatted);
      setDisplayResultText(outcome.displayFormatted);
      setFullResultText(outcome.fullResult);
      setIsExactResult(outcome.isExact);
      setErrorText(null);
      setJustEvaluated(true);
      triggerFeedback('equals', 'medium');
      void recordCalculation({
        expression,
        result: outcome.displayFormatted,
        categoryId,
        categoryName,
      });
    } else {
      setErrorText(outcome.error);
      setResultText(null);
      setDisplayResultText(null);
      setFullResultText(null);
      setJustEvaluated(false);
      triggerFeedback('warning', 'warning');
    }
  };

  const handleButtonPress = (btn: KeypadButton) => {
    const soundEvent = getKeypadButtonSound(btn);
    if (soundEvent !== 'none') {
      triggerFeedback(soundEvent, 'light');
    }
    switch (btn.action) {
      case 'clear':
        handleClear();
        break;
      case 'backspace':
        handleBackspace();
        break;
      case 'negate':
        handleNegate();
        break;
      case 'equals':
        handleEquals();
        break;
      case 'ans':
        if (lastAns) {
          handleInsert(lastAns);
        }
        break;
      default:
        if (btn.insert) {
          handleInsert(btn.insert);
        }
    }
  };

  const handleCopy = async (mode: 'short' | 'full') => {
    const valueToCopy =
      mode === 'full'
        ? (fullResultText ?? livePreview?.fullResult ?? displayResultText ?? expression)
        : (displayResultText ?? livePreview?.displayFormatted ?? expression);
    if (!valueToCopy) return;
    await Clipboard.setStringAsync(valueToCopy);
    triggerCopied(mode);
  };

  const getButtonStyle = (tone: KeypadButton['tone'] = 'default') => {
    switch (tone) {
      case 'accent':
        return { bg: colors.primary, fg: colors.primaryText, border: colors.primary };
      case 'backspace':
        return { bg: colors.primarySoft, fg: colors.primary, border: colors.primary };
      case 'operator':
        return { bg: colors.primarySoft, fg: colors.primary, border: colors.borderSubtle };
      case 'danger':
        return { bg: colors.warningSoft, fg: colors.warning, border: colors.borderSubtle };
      case 'fn':
        return { bg: colors.backgroundElement, fg: colors.text, border: colors.borderSubtle };
      default:
        return { bg: colors.surface, fg: colors.text, border: colors.border };
    }
  };

  const topicHint =
    initialTopic === 'percent-tape'
      ? 'Percentage & Memory Tape Mode — tap % for quick percentages'
      : initialTopic === 'trigonometry'
        ? `Trigonometry Focus (${angleMode}) — use sin, cos, tan & inverse keys`
        : initialTopic === 'logs-exp'
          ? 'Logarithms, Powers & Roots — use log, ln, √, xʸ, eˣ & n!'
          : null;

  return (
    <View style={styles.container}>
      {allowModeSwitch ? (
        <SegmentedTabs
          tabs={[
            { id: 'scientific', label: 'Scientific' },
            { id: 'basic', label: 'Basic' },
          ]}
          value={mode}
          onChange={setActiveMode}
        />
      ) : null}

      {topicHint && !allowModeSwitch ? (
        <View
          style={[
            styles.topicFocusBanner,
            { backgroundColor: colors.backgroundElement, borderColor: colors.border },
          ]}>
          <Text style={[styles.topicFocusText, { color: colors.textSecondary }]}>
            {topicHint}
          </Text>
        </View>
      ) : null}
      {/* Display Panel */}
      <View
        style={[
          styles.displayCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        <View style={styles.displayToolbar}>
          <View style={styles.toolbarLeft}>
            {mode === 'scientific' ? (
              <AnimatedPressable
                onPress={() => setAngleMode(angleMode === 'DEG' ? 'RAD' : 'DEG')}
                soundEvent="degRadToggle"
                haptic="selection"
                pressedScale={0.94}
                accessibilityRole="button"
                accessibilityLabel={`Angle mode ${angleMode}. Tap to switch.`}
                style={[
                  styles.modePill,
                  { backgroundColor: colors.primarySoft },
                ]}>
                <Text style={[styles.modePillText, { color: colors.primary }]}>{angleMode}</Text>
              </AnimatedPressable>
            ) : null}
            <AnimatedPressable
              onPress={() => setScientificNotation(!scientificNotation)}
              soundEvent="toggle"
              haptic="selection"
              pressedScale={0.94}
              accessibilityRole="button"
              accessibilityLabel={`Toggle scientific notation. Currently ${scientificNotation ? 'on' : 'off'}.`}
              style={[
                styles.precisionPill,
                {
                  backgroundColor: scientificNotation
                    ? colors.primarySoft
                    : colors.backgroundElement,
                },
              ]}>
              <Text
                style={[
                  styles.precisionText,
                  { color: scientificNotation ? colors.primary : colors.textSecondary },
                ]}>
                {scientificNotation ? 'SCI' : `DEC ${decimalPrecision}`}
              </Text>
            </AnimatedPressable>
            {displayResultText !== null ? (
              <View
                style={[
                  styles.precisionPill,
                  {
                    backgroundColor: isExactResult ? colors.successSoft : colors.backgroundElement,
                  },
                ]}>
                <Text
                  style={[
                    styles.precisionText,
                    { color: isExactResult ? colors.success : colors.textSecondary },
                  ]}>
                  {isExactResult ? 'Exact' : 'Rounded'}
                </Text>
              </View>
            ) : null}
            {showMemoryBar && memoryValue !== 0 ? (
              <View style={[styles.precisionPill, { backgroundColor: colors.primarySoft }]}>
                <Text style={[styles.precisionText, { color: colors.primary }]}>M</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.toolbarRight}>
            {fullResultText && displayResultText && fullResultText !== displayResultText ? (
              <AnimatedPressable
                onPress={() => void handleCopy('full')}
                soundEvent="success"
                haptic="success"
                pressedScale={0.92}
                accessibilityRole="button"
                accessibilityLabel="Copy full unformatted result"
                style={[
                  styles.toolbarTextBtn,
                  {
                    backgroundColor:
                      copiedMode === 'full' ? colors.successSoft : colors.backgroundElement,
                  },
                ]}>
                <Text
                  style={[
                    styles.toolbarCopyLabel,
                    { color: copiedMode === 'full' ? colors.success : colors.textSecondary },
                  ]}>
                  {copiedMode === 'full' ? 'Copied' : 'Full'}
                </Text>
              </AnimatedPressable>
            ) : null}

            <AnimatedPressable
              onPress={() => void handleCopy('short')}
              soundEvent="success"
              haptic="success"
              pressedScale={0.92}
              accessibilityRole="button"
              accessibilityLabel="Copy result"
              style={[
                styles.toolbarBtn,
                {
                  backgroundColor:
                    copiedMode === 'short' ? colors.successSoft : colors.backgroundElement,
                },
              ]}>
              {copiedMode === 'short' ? (
                <Check size={15} color={colors.success} strokeWidth={2.2} />
              ) : (
                <Copy size={15} color={colors.textSecondary} strokeWidth={2} />
              )}
            </AnimatedPressable>
          </View>
        </View>

        {prevExpression ? (
          <Text
            style={[styles.prevExpressionText, { color: colors.textMuted }]}
            numberOfLines={1}>
            {`Ans of: ${prevExpression}`}
          </Text>
        ) : null}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.displayScrollContent}>
          <Text
            style={[
              styles.expressionText,
              {
                color: expression ? colors.textSecondary : colors.textMuted,
                fontSize: expression.length > 28 ? 16 : 20,
              },
            ]}
            selectable>
            {expression || '0'}
          </Text>
        </ScrollView>

        {errorText ? (
          <Animated.View
            entering={motionEnabled ? FadeIn.duration(MOTION_TIMING.quickMs) : undefined}
            style={[styles.errorBox, { backgroundColor: colors.warningSoft }]}>
            <Text style={[styles.errorText, { color: colors.warning }]}>{errorText}</Text>
          </Animated.View>
        ) : (() => {
          const shown =
            displayResultText !== null
              ? `= ${displayResultText}`
              : livePreview !== null
                ? `= ${livePreview.displayFormatted}`
                : ' ';
          const responsiveSize = shown.length > 28 ? 18 : shown.length > 18 ? 22 : 28;
          return (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.displayScrollContent}>
              {displayResultText !== null ? (
                <CountUpText
                  display={shown}
                  style={[
                    styles.resultText,
                    {
                      color: colors.text,
                      fontSize: responsiveSize,
                    },
                  ]}
                />
              ) : (
                <Text
                  style={[
                    styles.resultText,
                    {
                      color: colors.textMuted,
                      fontSize: responsiveSize,
                    },
                  ]}
                  selectable>
                  {shown}
                </Text>
              )}
            </ScrollView>
          );
        })()}
      </View>

      {/* Memory Strip */}
      {showMemoryBar ? (
        <View style={styles.memoryRow}>
          {(['MC', 'MR', 'M+', 'M-'] as const).map((op) => (
            <AnimatedPressable
              key={op}
              onPress={() => handleMemoryAction(op)}
              soundEvent="memoryTap"
              haptic="light"
              pressedScale={0.94}
              style={[
                styles.memoryBtn,
                {
                  backgroundColor: colors.backgroundElement,
                  borderColor: colors.borderSubtle,
                },
              ]}>
              <Text style={[styles.memoryBtnText, { color: colors.textSecondary }]}>{op}</Text>
            </AnimatedPressable>
          ))}
        </View>
      ) : null}

      {/* Scientific Rows */}
      {mode === 'scientific' ? (
        <View style={styles.keypadBlock}>
          {SCIENTIFIC_ROWS.map((row, rowIdx) => (
            <View key={`sci-row-${rowIdx}`} style={styles.row}>
              {row.map((btn) => {
                const palette = getButtonStyle(btn.tone);
                return (
                  <AnimatedPressable
                    key={btn.label}
                    onPress={() => handleButtonPress(btn)}
                    soundEvent="none"
                    haptic="none"
                    pressedScale={0.94}
                    pressedOpacity={0.82}
                    accessibilityRole="button"
                    accessibilityLabel={btn.label}
                    style={[
                      styles.sciKey,
                      {
                        backgroundColor: palette.bg,
                        borderColor: palette.border,
                      },
                    ]}>
                    <Text style={[styles.sciKeyText, { color: palette.fg }]}>{btn.label}</Text>
                  </AnimatedPressable>
                );
              })}
            </View>
          ))}
        </View>
      ) : null}

      {/* Brackets & Ans Utility Row */}
      <View style={styles.row}>
        {UTILITY_ROW.map((btn) => {
          const palette = getButtonStyle(btn.tone);
          return (
            <AnimatedPressable
              key={btn.label}
              onPress={() => handleButtonPress(btn)}
              soundEvent="none"
              haptic="none"
              pressedScale={0.94}
              pressedOpacity={0.82}
              accessibilityRole="button"
              accessibilityLabel={btn.label}
              style={[
                styles.utilityKey,
                {
                  backgroundColor: palette.bg,
                  borderColor: palette.border,
                },
              ]}>
              <Text style={[styles.sciKeyText, { color: palette.fg }]}>{btn.label}</Text>
            </AnimatedPressable>
          );
        })}
      </View>

      {/* Basic Keypad Rows (with 2-Column Highlighted Backspace) */}
      <View style={styles.keypadBlock}>
        {BASIC_ROWS.map((row, rowIdx) => (
          <View key={`basic-row-${rowIdx}`} style={styles.row}>
            {row.map((btn) => {
              const palette = getButtonStyle(btn.tone);
              const isBackspace = btn.action === 'backspace';
              const keySpan = btn.span ?? 1;
              return (
                <AnimatedPressable
                  key={btn.label}
                  onPress={() => handleButtonPress(btn)}
                  soundEvent="none"
                  haptic="none"
                  pressedScale={isBackspace ? 0.96 : 0.94}
                  pressedOpacity={0.82}
                  accessibilityRole="button"
                  accessibilityLabel={isBackspace ? 'Backspace Delete' : btn.label}
                  style={[
                    styles.basicKey,
                    mode === 'scientific' && styles.basicKeyCompact,
                    keySpan > 1 && { flex: keySpan },
                    isBackspace && styles.backspaceKey,
                    {
                      backgroundColor: palette.bg,
                      borderColor: palette.border,
                    },
                  ]}>
                  {isBackspace ? (
                    <View style={styles.backspaceInner}>
                      <Delete size={22} color={palette.fg} strokeWidth={2.3} />
                      <Text style={[styles.backspaceLabel, { color: palette.fg }]}>DEL</Text>
                    </View>
                  ) : (
                    <Text
                      style={[
                        styles.basicKeyText,
                        btn.tone === 'operator' && styles.operatorKeyText,
                        { color: palette.fg },
                      ]}>
                      {btn.label}
                    </Text>
                  )}
                </AnimatedPressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  topicFocusBanner: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  topicFocusText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  displayCard: {
    padding: 16,
    borderRadius: Radius.xl,
    borderWidth: 1,
    gap: 10,
    minHeight: 146,
    justifyContent: 'space-between',
  },
  displayToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  toolbarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  toolbarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  modePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  modePillText: {
    fontSize: 11.5,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
  precisionPill: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  precisionText: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  toolbarBtn: {
    minWidth: 34,
    height: 32,
    paddingHorizontal: 9,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolbarTextBtn: {
    height: 32,
    paddingHorizontal: 9,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolbarCopyLabel: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  displayScrollContent: {
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  toolbarBtnText: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  prevExpressionText: {
    fontSize: 11.5,
    textAlign: 'right',
    fontFamily: Fonts.mono,
  },
  memoryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  memoryBtn: {
    flex: 1,
    height: 34,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memoryBtnText: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  expressionText: {
    fontSize: 20,
    lineHeight: 26,
    textAlign: 'right',
    fontFamily: Fonts.mono,
  },
  resultText: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    textAlign: 'right',
    fontFamily: Fonts.mono,
  },
  errorBox: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: Radius.sm,
  },
  errorText: {
    fontSize: 12.5,
    fontWeight: '700',
    textAlign: 'right',
  },
  keypadBlock: {
    gap: 7,
  },
  row: {
    flexDirection: 'row',
    gap: 7,
  },
  sciKey: {
    flex: 1,
    height: 40,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  utilityKey: {
    flex: 1,
    height: 35,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sciKeyText: {
    fontSize: 13.5,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  basicKey: {
    flex: 1,
    height: 54,
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  basicKeyCompact: {
    height: 47,
  },
  backspaceKey: {
    borderWidth: 1.5,
  },
  backspaceInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backspaceLabel: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.6,
    fontFamily: Fonts.mono,
  },
  basicKeyText: {
    fontSize: 19,
    fontWeight: '700',
  },
  operatorKeyText: {
    fontSize: 20,
    fontWeight: '800',
  },
});
