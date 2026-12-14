import { useRouter } from 'expo-router';
import { BookOpen, History as HistoryIcon, MoreVertical, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';

import { ExpressionCalculatorView } from '@/components/calculators/expression-calculator-view';
import { FormulaSheetModal } from '@/components/calculators/formula-sheet-modal';
import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { BackChip } from '@/components/ui/back-chip';
import { EnterItem } from '@/components/ui/enter-item';
import { FavouriteButton } from '@/components/ui/favourite-button';
import { ScreenContainer } from '@/components/ui/screen-container';
import { getCategoryById } from '@/constants/catalog';
import { MOTION_TIMING, useMotionEnabled } from '@/constants/motion';
import { Radius } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { getFormulasByCategory } from '@/services/formula-service';

export default function ScientificCalculatorScreen() {
  const router = useRouter();
  const { colors, history, defaultCalculatorMode } = useAppContext();
  const motionEnabled = useMotionEnabled();

  const [historyOpen, setHistoryOpen] = useState(false);
  const [formulaModalOpen, setFormulaModalOpen] = useState(false);
  const [reusedExpression, setReusedExpression] = useState<{ text: string; version: number } | null>(
    null
  );

  const category = getCategoryById('cat-2-scientific-calculator');
  const formulas = useMemo(
    () => [
      ...getFormulasByCategory('cat-2-scientific-calculator'),
      ...getFormulasByCategory('cat-1-basic-calculator').slice(0, 2),
    ],
    []
  );

  const recentSciHistory = useMemo(() => history.slice(0, 12), [history]);

  const handleLoadHistoryExpression = (expr: string) => {
    setReusedExpression((prev) => ({ text: expr, version: (prev?.version ?? 0) + 1 }));
    setHistoryOpen(false);
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      {/* Header */}
      <EnterItem index={0}>
        <View style={styles.topBar}>
          <BackChip label="Back" />

          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            Scientific Calculator
          </Text>

          <View style={styles.topRight}>
            <AnimatedPressable
              onPress={() => setHistoryOpen(true)}
              soundEvent="modalOpen"
              haptic="light"
              pressedScale={0.92}
              accessibilityRole="button"
              accessibilityLabel="Calculation History"
              style={[
                styles.iconBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}>
              <HistoryIcon size={16} color={colors.textSecondary} strokeWidth={2.1} />
            </AnimatedPressable>

            <AnimatedPressable
              onPress={() => setFormulaModalOpen(true)}
              soundEvent="modalOpen"
              haptic="light"
              pressedScale={0.92}
              accessibilityRole="button"
              accessibilityLabel="Open Formula Reference"
              style={[
                styles.iconBtn,
                { backgroundColor: colors.primarySoft, borderColor: colors.primary },
              ]}>
              <BookOpen size={15} color={colors.primary} strokeWidth={2.2} />
            </AnimatedPressable>

            <AnimatedPressable
              onPress={() =>
                router.push({ pathname: '/module/[id]', params: { id: 'scientific-calculator' } })
              }
              pressedScale={0.92}
              accessibilityRole="button"
              accessibilityLabel="More Scientific & Number Tools"
              style={[
                styles.iconBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}>
              <MoreVertical size={16} color={colors.textSecondary} strokeWidth={2.1} />
            </AnimatedPressable>

            {category ? (
              <FavouriteButton
                variant="icon"
                item={{
                  itemId: category.id,
                  itemType: 'category',
                  title: category.name,
                  subtitle: category.description,
                  moduleId: category.moduleId,
                  categoryId: category.id,
                }}
              />
            ) : null}
          </View>
        </View>
      </EnterItem>

      {/* Main Scientific & Basic Calculator Workspace */}
      <EnterItem index={1}>
        <ExpressionCalculatorView
          mode={defaultCalculatorMode}
          allowModeSwitch
          showMemoryBar
          categoryId="cat-2-scientific-calculator"
          categoryName="Scientific Calculator"
          externalExpression={reusedExpression}
        />
      </EnterItem>

      {/* Inline History Picker Modal */}
      <Modal
        visible={historyOpen}
        transparent
        animationType="none"
        onRequestClose={() => setHistoryOpen(false)}>
        <View style={styles.modalRoot}>
          <Animated.View
            entering={motionEnabled ? FadeIn.duration(MOTION_TIMING.quickMs) : undefined}
            exiting={motionEnabled ? FadeOut.duration(MOTION_TIMING.quickMs) : undefined}
            style={styles.backdrop}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setHistoryOpen(false)} />
          </Animated.View>

          <Animated.View
            entering={motionEnabled ? SlideInDown.duration(MOTION_TIMING.cardMs) : undefined}
            exiting={motionEnabled ? SlideOutDown.duration(MOTION_TIMING.quickMs) : undefined}
            style={[
              styles.sheet,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: colors.text }]}>Recent Calculations</Text>
              <View style={styles.sheetActions}>
                <AnimatedPressable
                  onPress={() => {
                    setHistoryOpen(false);
                    router.push('/(tabs)/history');
                  }}
                  pressedScale={0.94}
                  style={[styles.fullHistoryBtn, { backgroundColor: colors.primarySoft }]}>
                  <Text style={[styles.fullHistoryText, { color: colors.primary }]}>Full Log</Text>
                </AnimatedPressable>
                <AnimatedPressable
                  onPress={() => setHistoryOpen(false)}
                  soundEvent="modalClose"
                  haptic="light"
                  pressedScale={0.92}
                  style={[styles.closeBtn, { backgroundColor: colors.backgroundElement }]}>
                  <X size={16} color={colors.textSecondary} />
                </AnimatedPressable>
              </View>
            </View>

            <ScrollView style={styles.historyList} contentContainerStyle={styles.historyListContent}>
              {recentSciHistory.length === 0 ? (
                <Text style={[styles.emptyHistory, { color: colors.textSecondary }]}>
                  No saved calculations yet. Evaluate an expression with = to save it here.
                </Text>
              ) : (
                recentSciHistory.map((item) => (
                  <AnimatedPressable
                    key={item.id}
                    onPress={() => handleLoadHistoryExpression(item.expression)}
                    pressedScale={0.985}
                    style={[
                      styles.historyItem,
                      {
                        backgroundColor: colors.backgroundElement,
                        borderColor: colors.borderSubtle,
                      },
                    ]}>
                    <Text style={[styles.historyExpr, { color: colors.textSecondary }]} numberOfLines={1}>
                      {item.expression}
                    </Text>
                    <Text style={[styles.historyRes, { color: colors.primary }]} numberOfLines={1}>
                      {`= ${item.result}`}
                    </Text>
                  </AnimatedPressable>
                ))
              )}
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>

      {/* Formula Reference Modal */}
      <FormulaSheetModal
        visible={formulaModalOpen}
        onClose={() => setFormulaModalOpen(false)}
        title="Scientific Formulas"
        formulaBanner="sin²θ + cos²θ = 1 ,  log_b(x) = ln(x)/ln(b)"
        formulaCaption="Trigonometric identities, logarithms, powers & factorials"
        formulas={formulas}
        relatedFormulas={[]}
        onOpenFormulaPage={(formulaId) =>
          router.push({ pathname: '/formula/[id]', params: { id: formulaId } })
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 16.5,
    fontWeight: '800',
    letterSpacing: -0.2,
    textAlign: 'center',
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(5, 11, 32, 0.72)',
  },
  sheet: {
    maxHeight: '68%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    paddingBottom: 24,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  sheetTitle: {
    fontSize: 16.5,
    fontWeight: '800',
  },
  sheetActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fullHistoryBtn: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  fullHistoryText: {
    fontSize: 12,
    fontWeight: '700',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyList: {
    paddingHorizontal: 18,
  },
  historyListContent: {
    gap: 8,
    paddingBottom: 16,
  },
  emptyHistory: {
    fontSize: 13.5,
    paddingVertical: 20,
    textAlign: 'center',
  },
  historyItem: {
    padding: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
    gap: 3,
  },
  historyExpr: {
    fontSize: 13,
  },
  historyRes: {
    fontSize: 16,
    fontWeight: '800',
  },
});
