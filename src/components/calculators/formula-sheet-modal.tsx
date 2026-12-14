import * as Clipboard from 'expo-clipboard';
import { BookOpen, Check, ChevronRight, Copy, Info, Lightbulb, X } from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';

import { TactilePressable } from '@/components/ui/tactile-pressable';

import type { FormulaEntry } from '@/constants/formulas';
import { MOTION_TIMING, useMotionEnabled } from '@/constants/motion';
import { Fonts, Radius } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { useTransientFlag } from '@/hooks/use-transient-flag';

interface FormulaSheetModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  formulaBanner: string;
  formulaCaption: string;
  formulas: readonly FormulaEntry[];
  relatedFormulas: readonly FormulaEntry[];
  onOpenFormulaPage: (formulaId: string) => void;
}

export function FormulaSheetModal({
  visible,
  onClose,
  title,
  formulaBanner,
  formulaCaption,
  formulas,
  relatedFormulas,
  onOpenFormulaPage,
}: FormulaSheetModalProps) {
  const { colors, playSound, triggerFeedback } = useAppContext();
  const motionEnabled = useMotionEnabled();
  const { activeKey: copiedId, trigger: triggerCopied } = useTransientFlag(1400);
  const wasVisibleRef = useRef(visible);

  useEffect(() => {
    if (visible && !wasVisibleRef.current) {
      playSound('modalOpen');
    }
    wasVisibleRef.current = visible;
  }, [playSound, visible]);

  const handleClose = () => {
    triggerFeedback('modalClose', 'light');
    onClose();
  };

  const handleCopy = async (id: string, expr: string) => {
    triggerFeedback('success', 'success');
    await Clipboard.setStringAsync(expr);
    triggerCopied(id);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
      statusBarTranslucent>
      <View style={styles.modalRoot}>
        <Animated.View
          entering={motionEnabled ? FadeIn.duration(MOTION_TIMING.quickMs) : undefined}
          exiting={motionEnabled ? FadeOut.duration(MOTION_TIMING.quickMs) : undefined}
          style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} accessibilityLabel="Close formula reference" />
        </Animated.View>

        <Animated.View
          entering={motionEnabled ? SlideInDown.duration(MOTION_TIMING.cardMs) : undefined}
          exiting={motionEnabled ? SlideOutDown.duration(MOTION_TIMING.quickMs) : undefined}
          style={[
            styles.sheet,
            { backgroundColor: colors.background, borderColor: colors.border },
          ]}>
          {/* Handle & Header */}
          <View style={styles.handleWrap}>
            <View style={[styles.handleBar, { backgroundColor: colors.border }]} />
          </View>

          <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
            <View style={styles.sheetHeaderLeft}>
              <View style={[styles.sheetIconBox, { backgroundColor: colors.primarySoft }]}>
                <BookOpen size={17} color={colors.primary} strokeWidth={2.2} />
              </View>
              <View style={styles.sheetHeaderText}>
                <Text style={[styles.sheetTitle, { color: colors.text }]} numberOfLines={1}>
                  Formula Reference
                </Text>
                <Text style={[styles.sheetSubtitle, { color: colors.textSecondary }]} numberOfLines={1}>
                  {title}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={handleClose}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Close formula reference"
              style={({ pressed }) => [
                styles.closeBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}>
              <X size={17} color={colors.text} strokeWidth={2.2} />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}>
            {formulas.length === 0 ? (
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}>
                <Text style={[styles.exprText, { color: colors.primary }]}>{formulaBanner}</Text>
                <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
                  {formulaCaption}
                </Text>
              </View>
            ) : (
              formulas.map((formula, idx) => {
                const copied = copiedId === formula.id;
                return (
                  <View
                    key={formula.id}
                    style={[
                      styles.card,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}>
                    <View style={styles.cardHeader}>
                      <View style={styles.cardTitleWrap}>
                        <Text style={[styles.formulaName, { color: colors.text }]}>
                          {formula.name}
                        </Text>
                        <Text style={[styles.formulaMeta, { color: colors.textMuted }]}>
                          {`${formula.subject} • ${formula.topic} • ${formula.difficulty}`}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => void handleCopy(formula.id, formula.expression)}
                        style={[
                          styles.copyBtn,
                          { backgroundColor: copied ? colors.successSoft : colors.backgroundElement },
                        ]}>
                        {copied ? (
                          <Check size={13} color={colors.success} />
                        ) : (
                          <Copy size={13} color={colors.textSecondary} />
                        )}
                        <Text
                          style={[
                            styles.copyText,
                            { color: copied ? colors.success : colors.textSecondary },
                          ]}>
                          {copied ? 'Copied' : 'Copy'}
                        </Text>
                      </Pressable>
                    </View>

                    {/* Expression */}
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={[
                        styles.exprBox,
                        { backgroundColor: colors.primarySoft, borderColor: colors.primary },
                      ]}
                      contentContainerStyle={styles.exprBoxInner}>
                      <Text style={[styles.exprText, { color: colors.primary }]} selectable>
                        {formula.expression}
                      </Text>
                    </ScrollView>

                    {/* Simple Explanation */}
                    <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
                      {formula.explanation}
                    </Text>

                    {/* Variables & Units */}
                    <View style={styles.subSection}>
                      <Text style={[styles.subHeading, { color: colors.text }]}>
                        Variables & Units
                      </Text>
                      {formula.variables.map((v, vIdx) => (
                        <View key={`${formula.id}-${v.symbol}-${vIdx}`} style={styles.varRow}>
                          <Text style={[styles.varSymbol, { color: colors.primary }]}>
                            {v.symbol}
                          </Text>
                          <Text style={[styles.varText, { color: colors.textSecondary }]}>
                            {`${v.name}${v.unit ? ` (${v.unit})` : ''} — ${v.description}`}
                          </Text>
                        </View>
                      ))}
                      <Text style={[styles.unitsNote, { color: colors.textMuted }]}>
                        {`Standard units: ${formula.units}`}
                      </Text>
                    </View>

                    {/* Conditions & Limitations */}
                    <View style={[styles.infoBox, { backgroundColor: colors.backgroundElement }]}>
                      <View style={styles.iconTitleRow}>
                        <Info size={14} color={colors.primary} />
                        <Text style={[styles.subHeading, { color: colors.text }]}>
                          Conditions & Limitations
                        </Text>
                      </View>
                      <Text style={[styles.smallBody, { color: colors.textSecondary }]}>
                        {formula.notes}
                      </Text>
                    </View>

                    {/* Worked Example */}
                    <View style={[styles.exampleBox, { backgroundColor: colors.backgroundElement }]}>
                      <View style={styles.iconTitleRow}>
                        <Lightbulb size={14} color={colors.modules.formulas.accent} />
                        <Text style={[styles.subHeading, { color: colors.text }]}>
                          {`Worked Example ${formulas.length > 1 ? `#${idx + 1}` : ''}`}
                        </Text>
                      </View>
                      <Text style={[styles.exampleProblem, { color: colors.text }]}>
                        {formula.example.problem}
                      </Text>
                      <Text style={[styles.monoStep, { color: colors.textSecondary }]} selectable>
                        {`Substitute: ${formula.example.substitution}`}
                      </Text>
                      <Text style={[styles.monoAnswer, { color: colors.success }]} selectable>
                        {`Answer: ${formula.example.answer}`}
                      </Text>
                    </View>
                  </View>
                );
              })
            )}

            {/* Related Formulas */}
            {relatedFormulas.length > 0 ? (
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}>
                <Text style={[styles.subHeading, { color: colors.text }]}>Related Formulas</Text>
                {relatedFormulas.map((rel, idx) => (
                  <TactilePressable
                    key={rel.id}
                    soundEvent="navigationTap"
                    haptic="light"
                    onPress={() => {
                      onClose();
                      onOpenFormulaPage(rel.id);
                    }}
                    style={[
                      styles.relatedRow,
                      idx > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
                    ]}>
                    <View style={styles.relatedBody}>
                      <Text style={[styles.relatedTitle, { color: colors.text }]}>{rel.name}</Text>
                      <Text style={[styles.relatedExpr, { color: colors.primary }]} numberOfLines={1}>
                        {rel.expression}
                      </Text>
                    </View>
                    <ChevronRight size={15} color={colors.textMuted} />
                  </TactilePressable>
                ))}
              </View>
            ) : null}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(2, 6, 23, 0.68)',
  },
  sheet: {
    maxHeight: '86%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    overflow: 'hidden',
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 4,
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 999,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  sheetHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  sheetIconBox: {
    width: 34,
    height: 34,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetHeaderText: {
    flex: 1,
    gap: 1,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  sheetSubtitle: {
    fontSize: 12,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  card: {
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitleWrap: {
    flex: 1,
    gap: 2,
  },
  formulaName: {
    fontSize: 15.5,
    fontWeight: '800',
  },
  formulaMeta: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  copyText: {
    fontSize: 11,
    fontWeight: '700',
  },
  exprBox: {
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  exprBoxInner: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  exprText: {
    fontSize: 16,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
  bodyText: {
    fontSize: 13,
    lineHeight: 19,
  },
  subSection: {
    gap: 5,
  },
  subHeading: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  varRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  varSymbol: {
    minWidth: 38,
    fontSize: 12.5,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
  varText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 17.5,
  },
  unitsNote: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 2,
  },
  infoBox: {
    padding: 10,
    borderRadius: Radius.md,
    gap: 4,
  },
  exampleBox: {
    padding: 11,
    borderRadius: Radius.md,
    gap: 5,
  },
  iconTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  smallBody: {
    fontSize: 12.2,
    lineHeight: 17.5,
  },
  exampleProblem: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  monoStep: {
    fontSize: 12.2,
    fontFamily: Fonts.mono,
    lineHeight: 17.5,
  },
  monoAnswer: {
    fontSize: 13,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
  relatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    gap: 8,
  },
  relatedBody: {
    flex: 1,
    gap: 2,
  },
  relatedTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  relatedExpr: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
});
