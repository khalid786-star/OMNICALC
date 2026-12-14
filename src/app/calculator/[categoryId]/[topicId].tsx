import { BookOpen, ChevronRight, Info, Layers, Lightbulb } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { CategoryCalculatorRenderer } from '@/components/calculators/category-calculator-renderer';
import { FormulaSheetModal } from '@/components/calculators/formula-sheet-modal';
import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { BackChip } from '@/components/ui/back-chip';
import { EmptyStateCard } from '@/components/ui/empty-state-card';
import { EnterItem } from '@/components/ui/enter-item';
import { FavouriteButton } from '@/components/ui/favourite-button';
import { ScreenContainer } from '@/components/ui/screen-container';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { getCategoryById } from '@/constants/catalog';
import type { FormulaEntry } from '@/constants/formulas';
import { getChildSubmodule } from '@/constants/hierarchy';
import { MOTION_TIMING, useMotionEnabled } from '@/constants/motion';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { getFormulaById, getRelatedFormulas } from '@/services/formula-service';
import { resolveRouteParam } from '@/utils/route-params';
import { useLocalSearchParams, useRouter } from 'expo-router';

type WorkspaceTab = 'calculator' | 'formula' | 'examples';

export default function ChildTopicWorkspaceScreen() {
  const params = useLocalSearchParams<{
    categoryId?: string | string[];
    topicId?: string | string[];
  }>();
  const categoryId = resolveRouteParam(params.categoryId);
  const topicId = resolveRouteParam(params.topicId);
  const router = useRouter();
  const { colors, colorScheme, recordCalculatorVisit } = useAppContext();
  const motionEnabled = useMotionEnabled();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('calculator');
  const [formulaModalOpen, setFormulaModalOpen] = useState(false);

  const category = getCategoryById(categoryId);
  const child = getChildSubmodule(categoryId, topicId);

  useEffect(() => {
    if (category && child) {
      recordCalculatorVisit(category.id, child.id);
    }
  }, [category, child, recordCalculatorVisit]);

  const topicFormulas = useMemo<FormulaEntry[]>(() => {
    if (!child) return [];
    return child.formulaIds
      .map((id) => getFormulaById(id))
      .filter((f): f is FormulaEntry => Boolean(f));
  }, [child]);

  const relatedFormulas = useMemo<FormulaEntry[]>(() => {
    const map = new Map<string, FormulaEntry>();
    for (const f of topicFormulas) {
      for (const rel of getRelatedFormulas(f)) {
        if (!child?.formulaIds.includes(rel.id)) {
          map.set(rel.id, rel);
        }
      }
    }
    return Array.from(map.values()).slice(0, 4);
  }, [child, topicFormulas]);

  if (!category || !child) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        <BackChip label="Back" />
        <EmptyStateCard
          icon={Layers}
          title="Calculator topic not found"
          description="The requested calculator could not be located."
          actionLabel="Return Home"
          onActionPress={() => router.replace('/')}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      {/* Compact Universal Calculator Top Bar */}
      <EnterItem index={0}>
        <View style={styles.topBar}>
          <BackChip label="Back" />

          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {child.title}
          </Text>

          <View style={styles.topRight}>
            <AnimatedPressable
              onPress={() => setFormulaModalOpen(true)}
              pressedScale={0.93}
              accessibilityRole="button"
              accessibilityLabel={`Open Formula Reference for ${child.title}`}
              style={[
                styles.formulaBtn,
                {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.primary,
                },
              ]}>
              <BookOpen size={15} color={colors.primary} strokeWidth={2.2} />
            </AnimatedPressable>

            <FavouriteButton
              variant="icon"
              item={{
                itemId: `${category.id}:${child.id}`,
                itemType: 'calculator',
                title: child.title,
                subtitle: `${category.name} • ${child.formulaBanner}`,
                moduleId: category.moduleId,
                categoryId: category.id,
              }}
            />
          </View>
        </View>
      </EnterItem>

      {/* Compact 3-Tab Switcher matching Reference Image 1 */}
      <EnterItem index={1}>
        <SegmentedTabs
          tabs={[
            { id: 'calculator', label: 'Calculator' },
            { id: 'formula', label: 'Formula' },
            { id: 'examples', label: 'Examples' },
          ]}
          value={activeTab}
          onChange={setActiveTab}
        />
      </EnterItem>

      {/* Calculator Tab (kept mounted so inputs never reset on Formula/Examples preview) */}
      <View style={activeTab !== 'calculator' ? styles.hiddenTab : styles.tabPanel}>
        {/* Illuminated Formula Hero Banner matching Reference Image 1 */}
        <EnterItem index={2}>
          <View
            style={[
              styles.formulaBannerCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.primary,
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
                  <LinearGradient id="heroFormulaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <Stop offset="0%" stopColor="#087BFF" stopOpacity="0.45" />
                    <Stop offset="55%" stopColor="#0E265B" stopOpacity="0.95" />
                    <Stop offset="100%" stopColor="#12D9FF" stopOpacity="0.22" />
                  </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#heroFormulaGrad)" />
              </Svg>
            ) : null}
            <Text style={[styles.formulaBannerText, { color: colors.text }]} selectable>
              {child.formulaBanner}
            </Text>
            <Text style={[styles.formulaBannerCaption, { color: colors.textSecondary }]}>
              {child.formulaCaption}
            </Text>
          </View>
        </EnterItem>

        <EnterItem index={3}>
          <CategoryCalculatorRenderer
            categoryId={category.id}
            categoryName={category.name}
            initialTopic={child.initialTopic}
            lockTopic
          />
        </EnterItem>

        {/* Related Formulas Bar */}
        <AnimatedPressable
          onPress={() => setFormulaModalOpen(true)}
          pressedScale={0.985}
          accessibilityRole="button"
          accessibilityLabel="View Related Formulas"
          style={[
            styles.relatedBar,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <View style={styles.relatedLeft}>
            <BookOpen size={16} color={colors.primary} strokeWidth={2.2} />
            <Text style={[styles.relatedBarTitle, { color: colors.text }]}>
              Related Formulas
            </Text>
          </View>
          <ChevronRight size={17} color={colors.textMuted} strokeWidth={2.2} />
        </AnimatedPressable>
      </View>

      {/* Formula Tab */}
      {activeTab === 'formula' ? (
        <Animated.View
          entering={motionEnabled ? FadeIn.duration(MOTION_TIMING.quickMs) : undefined}
          style={styles.tabPanel}>
          {topicFormulas.map((formula) => (
            <View
              key={formula.id}
              style={[
                styles.docCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}>
              <Text style={[styles.docSubject, { color: colors.textMuted }]}>
                {`${formula.subject} • ${formula.topic}`}
              </Text>
              <Text style={[styles.docTitle, { color: colors.text }]}>{formula.name}</Text>
              <View
                style={[
                  styles.docExprBox,
                  { backgroundColor: colors.backgroundElement, borderColor: colors.primary },
                ]}>
                <Text style={[styles.docExprText, { color: colors.primary }]} selectable>
                  {formula.expression}
                </Text>
              </View>
              <Text style={[styles.docBody, { color: colors.textSecondary }]}>
                {formula.explanation}
              </Text>
              {formula.variables.length > 0 ? (
                <View style={styles.docBlock}>
                  <Text style={[styles.docHeading, { color: colors.textMuted }]}>Variables</Text>
                  {formula.variables.map((v, idx) => (
                    <Text key={`${v.symbol}-${idx}`} style={[styles.varLine, { color: colors.text }]}>
                      {`${v.symbol} = ${v.name}${v.unit ? ` (${v.unit})` : ''} — ${v.description}`}
                    </Text>
                  ))}
                </View>
              ) : null}
              <Text style={[styles.docMetaLine, { color: colors.textSecondary }]}>
                {`Units: ${formula.units}`}
              </Text>
              <View style={[styles.noteBox, { backgroundColor: colors.backgroundElement }]}>
                <Info size={14} color={colors.primary} />
                <Text style={[styles.noteText, { color: colors.textSecondary }]}>{formula.notes}</Text>
              </View>
            </View>
          ))}
        </Animated.View>
      ) : null}

      {/* Examples Tab */}
      {activeTab === 'examples' ? (
        <Animated.View
          entering={motionEnabled ? FadeIn.duration(MOTION_TIMING.quickMs) : undefined}
          style={styles.tabPanel}>
          {topicFormulas.map((formula) => (
            <View
              key={`ex-${formula.id}`}
              style={[
                styles.docCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}>
              <View style={styles.exampleHeadingRow}>
                <Lightbulb size={16} color={colors.primary} />
                <Text style={[styles.docTitle, { color: colors.text }]}>{formula.name}</Text>
              </View>
              <Text style={[styles.docBody, { color: colors.textSecondary }]}>
                {formula.example.problem}
              </Text>
              <View style={[styles.subBox, { backgroundColor: colors.backgroundElement }]}>
                <Text style={[styles.docHeading, { color: colors.textMuted }]}>
                  Step-by-Step Substitution
                </Text>
                <Text style={[styles.subText, { color: colors.text }]} selectable>
                  {formula.example.substitution}
                </Text>
              </View>
              <View style={[styles.answerBox, { backgroundColor: colors.successSoft }]}>
                <Text style={[styles.answerText, { color: colors.success }]} selectable>
                  {`Final Answer: ${formula.example.answer}`}
                </Text>
              </View>
            </View>
          ))}

          {relatedFormulas.length > 0 ? (
            <View
              style={[
                styles.docCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}>
              <Text style={[styles.docHeading, { color: colors.textMuted }]}>Related Formulas</Text>
              {relatedFormulas.map((rel) => (
                <AnimatedPressable
                  key={rel.id}
                  onPress={() => router.push({ pathname: '/formula/[id]', params: { id: rel.id } })}
                  pressedScale={0.985}
                  style={[styles.relRow, { borderTopColor: colors.border }]}>
                  <View style={styles.relBody}>
                    <Text style={[styles.relTitle, { color: colors.text }]}>{rel.name}</Text>
                    <Text style={[styles.relExpr, { color: colors.primary }]}>{rel.expression}</Text>
                  </View>
                  <ChevronRight size={16} color={colors.textMuted} />
                </AnimatedPressable>
              ))}
            </View>
          ) : null}
        </Animated.View>
      ) : null}

      {/* Separate Slide-Up Formula Reference Modal */}
      <FormulaSheetModal
        visible={formulaModalOpen}
        onClose={() => setFormulaModalOpen(false)}
        title={child.title}
        formulaBanner={child.formulaBanner}
        formulaCaption={child.formulaCaption}
        formulas={topicFormulas}
        relatedFormulas={relatedFormulas}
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
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
    textAlign: 'center',
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  formulaBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabPanel: {
    gap: Spacing.three,
  },
  hiddenTab: {
    display: 'none',
  },
  formulaBannerCard: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: Radius.xl,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    overflow: 'hidden',
  },
  formulaBannerText: {
    fontSize: 22,
    fontWeight: '800',
    fontFamily: Fonts.mono,
    textAlign: 'center',
  },
  formulaBannerCaption: {
    fontSize: 12.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  relatedBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  relatedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  relatedBarTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  docCard: {
    padding: 15,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 10,
  },
  docSubject: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  docTitle: {
    fontSize: 16.5,
    fontWeight: '800',
  },
  docExprBox: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  docExprText: {
    fontSize: 16,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
  docBody: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  docBlock: {
    gap: 4,
  },
  docHeading: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  varLine: {
    fontSize: 13,
    lineHeight: 19,
  },
  docMetaLine: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 10,
    borderRadius: Radius.md,
  },
  noteText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
  },
  exampleHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  subBox: {
    padding: 11,
    borderRadius: Radius.md,
    gap: 4,
  },
  subText: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: Fonts.mono,
  },
  answerBox: {
    padding: 11,
    borderRadius: Radius.md,
  },
  answerText: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  relRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  relBody: {
    flex: 1,
    gap: 2,
  },
  relTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  relExpr: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
});
