import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  BookOpen,
  Calculator,
  Check,
  ChevronRight,
  Copy,
  Info,
  Lightbulb,
} from 'lucide-react-native';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { BackChip } from '@/components/ui/back-chip';
import { EmptyStateCard } from '@/components/ui/empty-state-card';
import { EnterItem } from '@/components/ui/enter-item';
import { FavouriteButton } from '@/components/ui/favourite-button';
import { ScreenContainer } from '@/components/ui/screen-container';
import { SectionHeader } from '@/components/ui/section-header';
import { formatCategoryNumber, getCategoryById, getModuleById } from '@/constants/catalog';
import {
  getFormulaDerivation,
  getFormulaSource,
  inferEducationLevelsForFormula,
  inferSectionsForFormula,
  isCalculatorImplementedForFormula,
} from '@/constants/formulas';
import { getChildSubmodulesForCategory } from '@/constants/hierarchy';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { useTransientFlag } from '@/hooks/use-transient-flag';
import { getFormulaById, getRelatedFormulas } from '@/services/formula-service';
import { resolveRouteParam } from '@/utils/route-params';

export default function FormulaDetailScreen() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const id = resolveRouteParam(params.id);
  const router = useRouter();
  const { colors, colorScheme, recordCategoryVisit, recordFormulaVisit } = useAppContext();
  const { activeKey: copiedKey, trigger: triggerCopied } = useTransientFlag(1400);
  const copied = copiedKey !== null;

  const formula = getFormulaById(id);

  useEffect(() => {
    if (formula) {
      recordFormulaVisit(formula.id);
    }
  }, [formula, recordFormulaVisit]);

  if (!formula) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        <BackChip label="Back" />
        <EmptyStateCard
          icon={BookOpen}
          title="Formula not found"
          description="The requested formula could not be located in the offline library."
          actionLabel="Open Formula Reference"
          onActionPress={() =>
            router.replace({ pathname: '/module/[id]', params: { id: 'formula-reference' } })
          }
        />
      </ScreenContainer>
    );
  }

  const category = getCategoryById(formula.categoryId);
  const moduleItem = getModuleById(formula.moduleId);
  const relatedFormulas = getRelatedFormulas(formula);
  const formulaSections = inferSectionsForFormula(formula);
  const formulaLevels = inferEducationLevelsForFormula(formula);
  const hasCalculator = isCalculatorImplementedForFormula(formula);
  const derivationText = getFormulaDerivation(formula);
  const sourceText = getFormulaSource(formula);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(`${formula.name}: ${formula.expression}`);
    triggerCopied('formula');
  };

  const openCalculator = () => {
    if (!category) return;
    const matchingChild = getChildSubmodulesForCategory(category.id).find((c) =>
      c.formulaIds.includes(formula.id)
    );
    recordCategoryVisit(category.id);
    if (matchingChild) {
      router.push({
        pathname: '/calculator/[categoryId]/[topicId]',
        params: { categoryId: category.id, topicId: matchingChild.id },
      });
    } else {
      router.push({ pathname: '/category/[id]', params: { id: category.id } });
    }
  };

  const difficultyPalette =
    formula.difficulty === 'Basic'
      ? { bg: colors.successSoft, fg: colors.success }
      : formula.difficulty === 'Intermediate'
        ? { bg: colors.primarySoft, fg: colors.primary }
        : { bg: colors.warningSoft, fg: colors.warning };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <BackChip label="Back" />

        <FavouriteButton
          variant="pill"
          item={{
            itemId: formula.id,
            itemType: 'formula',
            title: formula.name,
            subtitle: formula.expression,
            moduleId: formula.moduleId,
            categoryId: formula.categoryId,
          }}
        />
      </View>

      {/* Formula Hero */}
      <EnterItem index={0}>
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: colors.surface,
              borderColor: colorScheme === 'dark' ? colors.primary : colors.border,
              overflow: 'hidden',
            },
          ]}>
          {colorScheme === 'dark' ? (
            <Svg
              pointerEvents="none"
              width="100%"
              height="100%"
              preserveAspectRatio="none"
              style={StyleSheet.absoluteFill}>
              <Defs>
                <LinearGradient id="formulaHeroGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#14326B" stopOpacity="0.9" />
                  <Stop offset="55%" stopColor="#10254B" stopOpacity="0.96" />
                  <Stop offset="100%" stopColor="#261C5E" stopOpacity="0.88" />
                </LinearGradient>
              </Defs>
              <Rect x="0" y="0" width="100%" height="100%" fill="url(#formulaHeroGrad)" />
            </Svg>
          ) : null}
          <View style={styles.metaBadges}>
            {moduleItem ? (
              <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
                <Text style={[styles.badgeText, { color: colors.primary }]}>
                  {moduleItem.shortTitle}
                </Text>
              </View>
            ) : null}
            {category ? (
              <View style={[styles.badge, { backgroundColor: colors.modules.formulas.soft }]}>
                <Text style={[styles.badgeText, { color: colors.modules.formulas.accent }]}>
                  {`#${formatCategoryNumber(category.number)} ${category.name}`}
                </Text>
              </View>
            ) : null}
            <View style={[styles.badge, { backgroundColor: difficultyPalette.bg }]}>
              <Text style={[styles.badgeText, { color: difficultyPalette.fg }]}>
                {formula.difficulty}
              </Text>
            </View>
            {formulaLevels.map((lvl) => (
              <View key={lvl} style={[styles.badge, { backgroundColor: colors.backgroundElement }]}>
                <Text style={[styles.badgeText, { color: colors.textSecondary }]}>{lvl}</Text>
              </View>
            ))}
          </View>

          <Text style={[styles.subjectTopic, { color: colors.textMuted }]}>
            {`${formula.subject} • ${formula.topic} • ${formulaSections.join(' | ')}`}
          </Text>

          <Text style={[styles.title, { color: colors.text }]}>{formula.name}</Text>

          <View
            style={[
              styles.expressionCard,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}>
            <View style={styles.expressionHeader}>
              <Text style={[styles.expressionLabel, { color: colors.textMuted }]}>
                Mathematical Expression
              </Text>
              <AnimatedPressable
                onPress={() => void handleCopy()}
                soundEvent="success"
                haptic="success"
                pressedScale={0.94}
                style={[
                  styles.copyBtn,
                  { backgroundColor: copied ? colors.successSoft : colors.surface },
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
              </AnimatedPressable>
            </View>
            <Text style={[styles.expressionValue, { color: colors.primary }]} selectable>
              {formula.expression}
            </Text>
          </View>

          <Text style={[styles.explanation, { color: colors.textSecondary }]}>
            {formula.explanation}
          </Text>

          <View style={[styles.unitsRow, { borderTopColor: colors.borderSubtle }]}>
            <Text style={[styles.unitsLabel, { color: colors.textMuted }]}>Standard Units:</Text>
            <Text style={[styles.unitsValue, { color: colors.text }]} selectable>
              {formula.units}
            </Text>
          </View>
        </View>
      </EnterItem>

      {/* Variable Definitions */}
      <EnterItem index={1}>
        <View style={styles.section}>
          <SectionHeader
            title="Variables & Definitions"
            badgeText={`${formula.variables.length}`}
          />
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            {formula.variables.map((v, idx) => (
              <View
                key={`${v.symbol}-${idx}`}
                style={[
                  styles.varRow,
                  idx > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
                ]}>
                <View style={[styles.varSymbolPill, { backgroundColor: colors.primarySoft }]}>
                  <Text style={[styles.varSymbolText, { color: colors.primary }]}>{v.symbol}</Text>
                </View>
                <View style={styles.varBody}>
                  <View style={styles.varTitleLine}>
                    <Text style={[styles.varName, { color: colors.text }]}>{v.name}</Text>
                    {v.unit ? (
                      <Text style={[styles.varUnit, { color: colors.textMuted }]}>
                        {`(${v.unit})`}
                      </Text>
                    ) : null}
                  </View>
                  <Text style={[styles.varDesc, { color: colors.textSecondary }]}>
                    {v.description}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </EnterItem>

      {/* Solved Example */}
      <EnterItem index={2}>
        <View style={styles.section}>
          <SectionHeader title="Practical Solved Example" />
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <View style={styles.exampleBlock}>
              <View style={styles.iconHeadingRow}>
                <Lightbulb size={15} color={colors.modules.formulas.accent} />
                <Text style={[styles.subTitle, { color: colors.text }]}>Problem</Text>
              </View>
              <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
                {formula.example.problem}
              </Text>
            </View>

            <View style={[styles.subBox, { backgroundColor: colors.backgroundElement }]}>
              <Text style={[styles.subBoxLabel, { color: colors.textMuted }]}>
                Step-by-Step Substitution
              </Text>
              <Text style={[styles.subBoxValue, { color: colors.text }]} selectable>
                {formula.example.substitution}
              </Text>
            </View>

            <View style={[styles.answerBox, { backgroundColor: colors.successSoft }]}>
              <Text style={[styles.answerLabel, { color: colors.success }]}>Final Answer</Text>
              <Text style={[styles.answerValue, { color: colors.success }]} selectable>
                {formula.example.answer}
              </Text>
            </View>
          </View>
        </View>
      </EnterItem>

      {/* Notes, Conditions, Derivation & Source */}
      <EnterItem index={3}>
        <View
          style={[
            styles.noteCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <View style={styles.iconHeadingRow}>
            <Info size={16} color={colors.primary} />
            <Text style={[styles.subTitle, { color: colors.text }]}>Conditions & Limitations</Text>
          </View>
          <Text style={[styles.bodyText, { color: colors.textSecondary }]}>{formula.notes}</Text>
          <View style={[styles.unitsRow, { borderTopColor: colors.borderSubtle }]}>
            <Text style={[styles.unitsLabel, { color: colors.textMuted }]}>Derivation:</Text>
            <Text style={[styles.bodyText, { color: colors.textSecondary }]}>{derivationText}</Text>
          </View>
          <View style={[styles.unitsRow, { borderTopColor: colors.borderSubtle }]}>
            <Text style={[styles.unitsLabel, { color: colors.textMuted }]}>Source:</Text>
            <Text style={[styles.unitsValue, { color: colors.textSecondary }]}>{sourceText}</Text>
          </View>
        </View>
      </EnterItem>

      {/* Related Formulas */}
      {relatedFormulas.length > 0 ? (
        <EnterItem index={4}>
          <View style={styles.section}>
            <SectionHeader title="Related Formulas" badgeText={`${relatedFormulas.length}`} />
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}>
              {relatedFormulas.map((rel, idx) => (
                <AnimatedPressable
                  key={rel.id}
                  onPress={() => router.push({ pathname: '/formula/[id]', params: { id: rel.id } })}
                  pressedScale={0.985}
                  pressedOpacity={0.85}
                  style={[
                    styles.relatedRow,
                    idx > 0 && {
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: colors.border,
                    },
                  ]}>
                  <View style={styles.relatedBody}>
                    <Text style={[styles.relatedName, { color: colors.text }]}>{rel.name}</Text>
                    <Text style={[styles.relatedExpr, { color: colors.primary }]} numberOfLines={1}>
                      {rel.expression}
                    </Text>
                  </View>
                  <ChevronRight size={16} color={colors.textMuted} />
                </AnimatedPressable>
              ))}
            </View>
          </View>
        </EnterItem>
      ) : null}

      {/* Open Related Calculator (only when implemented) */}
      {category && hasCalculator ? (
        <AnimatedPressable
          onPress={openCalculator}
          pressedScale={0.97}
          style={[styles.ctaButton, { backgroundColor: colors.primary }]}>
          <Calculator size={18} color={colors.primaryText} strokeWidth={2.2} />
          <Text style={[styles.ctaButtonText, { color: colors.primaryText }]}>
            {`Open ${category.name} Calculator`}
          </Text>
        </AnimatedPressable>
      ) : (
        <View
          style={[
            styles.noteCard,
            { backgroundColor: colors.backgroundElement, borderColor: colors.borderSubtle },
          ]}>
          <Text style={[styles.bodyText, { color: colors.textSecondary, textAlign: 'center' }]}>
            Reference Encyclopedia Entry — No standalone automated solver is required or enabled for this formula.
          </Text>
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  backChipBare: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  backChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  backText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  heroCard: {
    padding: Spacing.three,
    borderRadius: Radius.xl,
    borderWidth: 1,
    gap: 10,
  },
  metaBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  badgeText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  subjectTopic: {
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  expressionCard: {
    padding: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
    gap: 6,
  },
  expressionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  expressionLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  copyText: {
    fontSize: 11,
    fontWeight: '700',
  },
  expressionValue: {
    fontSize: 17.5,
    fontWeight: '800',
    fontFamily: Fonts.mono,
    lineHeight: 24,
  },
  explanation: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  unitsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  unitsLabel: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  unitsValue: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  section: {
    gap: Spacing.two,
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  varRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
  },
  varSymbolPill: {
    minWidth: 44,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  varSymbolText: {
    fontSize: 13,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
  varBody: {
    flex: 1,
    gap: 2,
  },
  varTitleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  varName: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  varUnit: {
    fontSize: 12,
    fontWeight: '600',
  },
  varDesc: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  exampleBlock: {
    padding: 14,
    paddingBottom: 8,
    gap: 4,
  },
  iconHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  subTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  bodyText: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  subBox: {
    marginHorizontal: 14,
    padding: 11,
    borderRadius: Radius.md,
    gap: 4,
  },
  subBoxLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  subBoxValue: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: Fonts.mono,
    lineHeight: 19,
  },
  answerBox: {
    margin: 14,
    padding: 11,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  answerLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  answerValue: {
    fontSize: 15,
    fontWeight: '800',
    fontFamily: Fonts.mono,
    flexShrink: 1,
    textAlign: 'right',
  },
  noteCard: {
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 6,
  },
  relatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    gap: 10,
  },
  relatedBody: {
    flex: 1,
    gap: 2,
  },
  relatedName: {
    fontSize: 14,
    fontWeight: '700',
  },
  relatedExpr: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: Radius.md,
  },
  ctaButtonText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
});
