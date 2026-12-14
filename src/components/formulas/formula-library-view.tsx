import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import {
  Calculator,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Copy,
  GraduationCap,
  SearchX,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { EmptyStateCard } from '@/components/ui/empty-state-card';
import { EnterItem } from '@/components/ui/enter-item';
import { FavouriteButton } from '@/components/ui/favourite-button';
import { CategoryIcon, ModuleIcon } from '@/components/ui/icon-mapper';
import { SearchBar } from '@/components/ui/search-bar';
import { SectionHeader } from '@/components/ui/section-header';
import {
  CALCULATOR_CATEGORIES,
  MAIN_MODULES,
  formatCategoryNumber,
  getCategoryById,
} from '@/constants/catalog';
import {
  EDUCATION_LEVEL_CATEGORIES,
  PRIMARY_FORMULA_SECTIONS,
  UNIFIED_FORMULAS,
  inferEducationLevelsForFormula,
  isCalculatorImplementedForFormula,
  type FormulaDifficulty,
  type FormulaEntry,
} from '@/constants/formulas';
import { getChildSubmodulesForCategory } from '@/constants/hierarchy';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { useTransientFlag } from '@/hooks/use-transient-flag';
import {
  getAvailableSubjects,
  getAvailableTopics,
  getFormulaById,
  searchAndFilterFormulas,
  type FormulaDifficultyFilter,
  type FormulaEducationLevelFilter,
  type FormulaModuleFilter,
  type FormulaSectionFilter,
} from '@/services/formula-service';

const CALCULATOR_MODULES = MAIN_MODULES.filter((m) => !m.isFormulaLibrary);
const DIFFICULTIES: readonly FormulaDifficultyFilter[] = [
  'all',
  'Basic',
  'Intermediate',
  'Advanced',
];

interface FormulaLibraryViewProps {
  initialCategoryId?: string;
  headerPrefix?: React.ReactNode;
}

export function FormulaLibraryView({
  initialCategoryId,
  headerPrefix,
}: FormulaLibraryViewProps = {}) {
  const router = useRouter();
  const { colors, recentFormulaIds, recordCategoryVisit } = useAppContext();

  const initialCat = initialCategoryId ? getCategoryById(initialCategoryId) : undefined;
  const [query, setQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState<FormulaModuleFilter>(
    initialCat && initialCat.moduleId !== 'formula-reference' ? initialCat.moduleId : 'all'
  );
  const [sectionFilter, setSectionFilter] = useState<FormulaSectionFilter>('all');
  const [educationLevelFilter, setEducationLevelFilter] =
    useState<FormulaEducationLevelFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>(initialCat ? initialCat.id : 'all');
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<FormulaDifficultyFilter>('all');
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const { activeKey: copiedId, trigger: triggerCopied } = useTransientFlag(1400);
  const [prevInitialCategoryId, setPrevInitialCategoryId] = useState(initialCategoryId);

  if (initialCategoryId !== prevInitialCategoryId) {
    setPrevInitialCategoryId(initialCategoryId);
    if (initialCategoryId) {
      const cat = getCategoryById(initialCategoryId);
      if (cat) {
        setModuleFilter(cat.moduleId !== 'formula-reference' ? cat.moduleId : 'all');
        setCategoryFilter(cat.id);
        setTopicFilter('all');
      }
    }
  }

  const recentFormulas = useMemo(
    () =>
      recentFormulaIds
        .map((id) => getFormulaById(id))
        .filter((f): f is FormulaEntry => Boolean(f)),
    [recentFormulaIds]
  );

  const categoryFilterOptions = useMemo(() => {
    const base =
      moduleFilter === 'all'
        ? CALCULATOR_CATEGORIES
        : CALCULATOR_CATEGORIES.filter((c) => c.moduleId === moduleFilter);
    return [...base].sort((a, b) => a.number - b.number);
  }, [moduleFilter]);

  const subjectFilterOptions = useMemo(
    () => getAvailableSubjects(UNIFIED_FORMULAS, sectionFilter, educationLevelFilter),
    [educationLevelFilter, sectionFilter]
  );

  const topicFilterOptions = useMemo(
    () =>
      getAvailableTopics(
        UNIFIED_FORMULAS,
        moduleFilter,
        categoryFilter,
        sectionFilter,
        educationLevelFilter,
        subjectFilter
      ),
    [categoryFilter, educationLevelFilter, moduleFilter, sectionFilter, subjectFilter]
  );

  const filteredFormulas = useMemo(
    () =>
      searchAndFilterFormulas(UNIFIED_FORMULAS, {
        query,
        moduleId: moduleFilter,
        categoryId: categoryFilter,
        section: sectionFilter,
        educationLevel: educationLevelFilter,
        subject: subjectFilter,
        topic: topicFilter,
        difficulty: difficultyFilter,
      }),
    [
      categoryFilter,
      difficultyFilter,
      educationLevelFilter,
      moduleFilter,
      query,
      sectionFilter,
      subjectFilter,
      topicFilter,
    ]
  );

  const handleSelectModule = (next: FormulaModuleFilter) => {
    setModuleFilter(next);
    if (next !== 'all' && categoryFilter !== 'all') {
      const cat = getCategoryById(categoryFilter);
      if (cat && cat.moduleId !== next) {
        setCategoryFilter('all');
      }
    }
    setTopicFilter('all');
  };

  const handleSelectSection = (nextSection: FormulaSectionFilter) => {
    setSectionFilter(nextSection);
    setSubjectFilter('all');
    setTopicFilter('all');
  };

  const handleSelectEducationLevel = (nextLevel: FormulaEducationLevelFilter) => {
    setEducationLevelFilter(nextLevel);
    setSubjectFilter('all');
    setTopicFilter('all');
  };

  const handleSelectSubject = (nextSubject: string) => {
    setSubjectFilter(nextSubject);
    setTopicFilter('all');
  };

  const handleSelectCategory = (nextCat: string) => {
    setCategoryFilter(nextCat);
    setTopicFilter('all');
  };

  const hasActiveFilters =
    query.trim().length > 0 ||
    moduleFilter !== 'all' ||
    sectionFilter !== 'all' ||
    educationLevelFilter !== 'all' ||
    subjectFilter !== 'all' ||
    categoryFilter !== 'all' ||
    topicFilter !== 'all' ||
    difficultyFilter !== 'all';

  const resetAll = () => {
    setQuery('');
    setModuleFilter('all');
    setSectionFilter('all');
    setEducationLevelFilter('all');
    setSubjectFilter('all');
    setCategoryFilter('all');
    setTopicFilter('all');
    setDifficultyFilter('all');
  };

  const openFormula = useCallback(
    (formulaId: string) => {
      router.push({ pathname: '/formula/[id]', params: { id: formulaId } });
    },
    [router]
  );

  const openCalculator = useCallback(
    (categoryId: string, formulaId?: string) => {
      recordCategoryVisit(categoryId);
      const matchingChild = formulaId
        ? getChildSubmodulesForCategory(categoryId).find((c) => c.formulaIds.includes(formulaId))
        : undefined;
      if (matchingChild) {
        router.push({
          pathname: '/calculator/[categoryId]/[topicId]',
          params: { categoryId, topicId: matchingChild.id },
        });
      } else {
        router.push({ pathname: '/category/[id]', params: { id: categoryId } });
      }
    },
    [recordCategoryVisit, router]
  );

  const handleCopyFormula = useCallback(
    async (formula: FormulaEntry) => {
      await Clipboard.setStringAsync(`${formula.name}: ${formula.expression}`);
      triggerCopied(formula.id);
    },
    [triggerCopied]
  );

  const getDifficultyStyle = useCallback(
    (diff: FormulaDifficulty) => {
      switch (diff) {
        case 'Basic':
          return { bg: colors.successSoft, fg: colors.success };
        case 'Intermediate':
          return { bg: colors.primarySoft, fg: colors.primary };
        case 'Advanced':
          return { bg: colors.warningSoft, fg: colors.warning };
      }
    },
    [colors]
  );

  const listHeader = (
    <View style={styles.headerBlock}>
      {headerPrefix}

      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder="Search formulas, topics, symbols (σ, π, Δ), or keywords..."
      />

      {/* Recently Viewed Formulas */}
      {recentFormulas.length > 0 && !hasActiveFilters ? (
        <View style={styles.filterSection}>
          <View style={styles.recentHeader}>
            <Clock size={12} color={colors.textSecondary} />
            <Text style={[styles.filterHeading, { color: colors.textSecondary }]}>
              Recently Viewed Formulas
            </Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}>
            {recentFormulas.map((f) => (
              <AnimatedPressable
                key={`recent-${f.id}`}
                onPress={() => openFormula(f.id)}
                pressedScale={0.96}
                style={[
                  styles.recentCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}>
                <Text style={[styles.recentName, { color: colors.text }]} numberOfLines={1}>
                  {f.name}
                </Text>
                <Text style={[styles.recentExpr, { color: colors.primary }]} numberOfLines={1}>
                  {f.expression}
                </Text>
              </AnimatedPressable>
            ))}
          </ScrollView>
        </View>
      ) : null}

      {/* Primary Sections */}
      <View style={styles.filterSection}>
        <Text style={[styles.filterHeading, { color: colors.textSecondary }]}>
          Primary Sections
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}>
          <AnimatedPressable
            onPress={() => handleSelectSection('all')}
            pressedScale={0.95}
            style={[
              styles.chip,
              {
                backgroundColor: sectionFilter === 'all' ? colors.primary : colors.surface,
                borderColor: sectionFilter === 'all' ? colors.primary : colors.border,
              },
            ]}>
            <Text
              style={[
                styles.chipText,
                { color: sectionFilter === 'all' ? colors.primaryText : colors.textSecondary },
              ]}>
              All Sections
            </Text>
          </AnimatedPressable>
          {PRIMARY_FORMULA_SECTIONS.map((sec) => {
            const active = sectionFilter === sec;
            return (
              <AnimatedPressable
                key={sec}
                onPress={() => handleSelectSection(sec)}
                pressedScale={0.95}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? colors.primaryText : colors.textSecondary },
                  ]}>
                  {sec}
                </Text>
              </AnimatedPressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Expandable Educational Levels & Subject Filters */}
      <AnimatedPressable
        onPress={() => setFiltersExpanded((prev) => !prev)}
        soundEvent="toggle"
        haptic="selection"
        pressedScale={0.98}
        style={[
          styles.expandToggle,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        <View style={styles.expandToggleLeft}>
          <GraduationCap size={15} color={colors.primary} />
          <Text style={[styles.expandToggleText, { color: colors.text }]}>
            {filtersExpanded
              ? 'Hide Level, Subject & Category Filters'
              : 'Filter by Education Level, Subject & Difficulty'}
          </Text>
        </View>
        {filtersExpanded ? (
          <ChevronUp size={16} color={colors.textSecondary} />
        ) : (
          <ChevronDown size={16} color={colors.textSecondary} />
        )}
      </AnimatedPressable>

      {filtersExpanded ? (
        <>
          {/* Educational Level Filters */}
          <View style={styles.filterSection}>
            <Text style={[styles.filterHeading, { color: colors.textSecondary }]}>
              Educational Level
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}>
              <AnimatedPressable
                onPress={() => handleSelectEducationLevel('all')}
                pressedScale={0.95}
                style={[
                  styles.chip,
                  {
                    backgroundColor:
                      educationLevelFilter === 'all' ? colors.primarySoft : colors.surface,
                    borderColor:
                      educationLevelFilter === 'all' ? colors.primary : colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    {
                      color:
                        educationLevelFilter === 'all' ? colors.primary : colors.textSecondary,
                    },
                  ]}>
                  All Levels
                </Text>
              </AnimatedPressable>
              {EDUCATION_LEVEL_CATEGORIES.map((lvl) => {
                const active = educationLevelFilter === lvl;
                return (
                  <AnimatedPressable
                    key={lvl}
                    onPress={() => handleSelectEducationLevel(lvl)}
                    pressedScale={0.95}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.surface,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? colors.primary : colors.textSecondary },
                      ]}>
                      {lvl}
                    </Text>
                  </AnimatedPressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Subject Filters */}
          <View style={styles.filterSection}>
            <Text style={[styles.filterHeading, { color: colors.textSecondary }]}>Subject</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}>
              <AnimatedPressable
                onPress={() => handleSelectSubject('all')}
                pressedScale={0.95}
                style={[
                  styles.chip,
                  {
                    backgroundColor: subjectFilter === 'all' ? colors.primarySoft : colors.surface,
                    borderColor: subjectFilter === 'all' ? colors.primary : colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: subjectFilter === 'all' ? colors.primary : colors.textSecondary },
                  ]}>
                  All Subjects
                </Text>
              </AnimatedPressable>
              {subjectFilterOptions.map((subj) => {
                const active = subjectFilter === subj;
                return (
                  <AnimatedPressable
                    key={subj}
                    onPress={() => handleSelectSubject(subj)}
                    pressedScale={0.95}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.surface,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? colors.primary : colors.textSecondary },
                      ]}>
                      {subj}
                    </Text>
                  </AnimatedPressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Module Filters */}
          <View style={styles.filterSection}>
            <Text style={[styles.filterHeading, { color: colors.textSecondary }]}>Module</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}>
          <AnimatedPressable
            onPress={() => handleSelectModule('all')}
            pressedScale={0.95}
            style={[
              styles.chip,
              {
                backgroundColor: moduleFilter === 'all' ? colors.primary : colors.surface,
                borderColor: moduleFilter === 'all' ? colors.primary : colors.border,
              },
            ]}>
            <Text
              style={[
                styles.chipText,
                { color: moduleFilter === 'all' ? colors.primaryText : colors.textSecondary },
              ]}>
              All Modules
            </Text>
          </AnimatedPressable>
          {CALCULATOR_MODULES.map((mod) => {
            const active = moduleFilter === mod.id;
            return (
              <AnimatedPressable
                key={mod.id}
                onPress={() =>
                  handleSelectModule(mod.id as Exclude<FormulaModuleFilter, 'all'>)
                }
                pressedScale={0.95}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? colors.primaryText : colors.textSecondary },
                  ]}>
                  {mod.shortTitle}
                </Text>
              </AnimatedPressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Category Filters */}
      <View style={styles.filterSection}>
        <Text style={[styles.filterHeading, { color: colors.textSecondary }]}>Category</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}>
          <AnimatedPressable
            onPress={() => handleSelectCategory('all')}
            pressedScale={0.95}
            style={[
              styles.chip,
              {
                backgroundColor: categoryFilter === 'all' ? colors.primarySoft : colors.surface,
                borderColor: categoryFilter === 'all' ? colors.primary : colors.border,
              },
            ]}>
            <Text
              style={[
                styles.chipText,
                { color: categoryFilter === 'all' ? colors.primary : colors.textSecondary },
              ]}>
              All Categories
            </Text>
          </AnimatedPressable>
          {categoryFilterOptions.map((cat) => {
            const active = categoryFilter === cat.id;
            return (
              <AnimatedPressable
                key={cat.id}
                onPress={() => handleSelectCategory(cat.id)}
                pressedScale={0.95}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primarySoft : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? colors.primary : colors.textSecondary },
                  ]}>
                  {`#${formatCategoryNumber(cat.number)} ${cat.name}`}
                </Text>
              </AnimatedPressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Topic Filters */}
      <View style={styles.filterSection}>
        <Text style={[styles.filterHeading, { color: colors.textSecondary }]}>Topic</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}>
          <AnimatedPressable
            onPress={() => setTopicFilter('all')}
            pressedScale={0.95}
            style={[
              styles.chip,
              {
                backgroundColor: topicFilter === 'all' ? colors.primarySoft : colors.surface,
                borderColor: topicFilter === 'all' ? colors.primary : colors.border,
              },
            ]}>
            <Text
              style={[
                styles.chipText,
                { color: topicFilter === 'all' ? colors.primary : colors.textSecondary },
              ]}>
              All Topics
            </Text>
          </AnimatedPressable>
          {topicFilterOptions.map((topic) => {
            const active = topicFilter === topic;
            return (
              <AnimatedPressable
                key={topic}
                onPress={() => setTopicFilter(topic)}
                pressedScale={0.95}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primarySoft : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? colors.primary : colors.textSecondary },
                  ]}>
                  {topic}
                </Text>
              </AnimatedPressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Difficulty Filters */}
      <View style={styles.filterSection}>
        <Text style={[styles.filterHeading, { color: colors.textSecondary }]}>Difficulty</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}>
          {DIFFICULTIES.map((diff) => {
            const active = difficultyFilter === diff;
            return (
              <AnimatedPressable
                key={diff}
                onPress={() => setDifficultyFilter(diff)}
                pressedScale={0.95}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? colors.primaryText : colors.textSecondary },
                  ]}>
                  {diff === 'all' ? 'All Levels' : diff}
                </Text>
              </AnimatedPressable>
            );
          })}
        </ScrollView>
      </View>
        </>
      ) : null}

      <SectionHeader
        title="Formula Encyclopedia"
        subtitle={`${PRIMARY_FORMULA_SECTIONS.length} sections • ${UNIFIED_FORMULAS.length} verified formulas`}
        badgeText={`${filteredFormulas.length}`}
        actionLabel={hasActiveFilters ? 'Clear All' : undefined}
        onActionPress={hasActiveFilters ? resetAll : undefined}
      />
    </View>
  );

  const listEmpty = (
    <EmptyStateCard
      icon={SearchX}
      title="No matching formulas found"
      description="Try another name, topic, variable symbol (σ, θ, π), or clear your active filters."
      actionLabel="Clear All Filters"
      onActionPress={resetAll}
    />
  );

  const renderFormulaItem = useCallback(
    ({ item: formula, index }: { item: FormulaEntry; index: number }) => {
      const cat = getCategoryById(formula.categoryId);
      const diffStyle = getDifficultyStyle(formula.difficulty);
      const isCopied = copiedId === formula.id;

      const card = (
        <AnimatedPressable
          onPress={() => openFormula(formula.id)}
          pressedScale={0.985}
          pressedOpacity={0.9}
          style={[
            styles.formulaCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}>
          <View style={styles.cardTopRow}>
            <View style={styles.badgesWrap}>
              <View
                style={[
                  styles.catBadge,
                  { backgroundColor: colors.modules.formulas.soft },
                ]}>
                {cat ? (
                  <CategoryIcon
                    name={cat.iconName}
                    size={13}
                    color={colors.modules.formulas.accent}
                  />
                ) : (
                  <ModuleIcon
                    name="BookOpen"
                    size={13}
                    color={colors.modules.formulas.accent}
                  />
                )}
                <Text
                  style={[
                    styles.catBadgeText,
                    { color: colors.modules.formulas.accent },
                  ]}>
                  {cat ? `#${formatCategoryNumber(cat.number)} ${cat.name}` : formula.categoryId}
                </Text>
              </View>
              <View style={[styles.diffBadge, { backgroundColor: diffStyle.bg }]}>
                <Text style={[styles.diffBadgeText, { color: diffStyle.fg }]}>
                  {formula.difficulty}
                </Text>
              </View>
            </View>

            <FavouriteButton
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

          <Text style={[styles.topicMetaText, { color: colors.textMuted }]}>
            {`${formula.subject} • ${formula.topic} • ${inferEducationLevelsForFormula(formula)[0]}`}
          </Text>

          <Text style={[styles.formulaName, { color: colors.text }]}>{formula.name}</Text>

          <View
            style={[
              styles.expressionBox,
              { backgroundColor: colors.backgroundElement, borderColor: colors.borderSubtle },
            ]}>
            <Text style={[styles.expressionText, { color: colors.primary }]} selectable>
              {formula.expression}
            </Text>
          </View>

          <Text
            style={[styles.explanationText, { color: colors.textSecondary }]}
            numberOfLines={2}>
            {formula.explanation}
          </Text>

          <View style={styles.cardFooter}>
            <View style={styles.footerActionsLeft}>
              {isCalculatorImplementedForFormula(formula) ? (
                <AnimatedPressable
                  onPress={(e) => {
                    e.stopPropagation();
                    openCalculator(formula.categoryId, formula.id);
                  }}
                  pressedScale={0.94}
                  style={[styles.calcShortcut, { backgroundColor: colors.primarySoft }]}>
                  <Calculator size={13} color={colors.primary} />
                  <Text style={[styles.calcShortcutText, { color: colors.primary }]}>
                    Calculator
                  </Text>
                </AnimatedPressable>
              ) : (
                <View style={[styles.calcShortcut, { backgroundColor: colors.backgroundElement }]}>
                  <Text style={[styles.calcShortcutText, { color: colors.textMuted }]}>
                    Reference Only
                  </Text>
                </View>
              )}
              <AnimatedPressable
                onPress={(e) => {
                  e.stopPropagation();
                  void handleCopyFormula(formula);
                }}
                soundEvent="success"
                haptic="success"
                pressedScale={0.94}
                style={[
                  styles.calcShortcut,
                  {
                    backgroundColor: isCopied ? colors.successSoft : colors.backgroundElement,
                  },
                ]}>
                {isCopied ? (
                  <Check size={12} color={colors.success} />
                ) : (
                  <Copy size={12} color={colors.textSecondary} />
                )}
                <Text
                  style={[
                    styles.calcShortcutText,
                    { color: isCopied ? colors.success : colors.textSecondary },
                  ]}>
                  {isCopied ? 'Copied' : 'Copy'}
                </Text>
              </AnimatedPressable>
            </View>

            <View style={styles.detailLink}>
              <Text style={[styles.detailLinkText, { color: colors.textSecondary }]}>
                Details
              </Text>
              <ChevronRight size={15} color={colors.textMuted} />
            </View>
          </View>
        </AnimatedPressable>
      );

      return index < 6 ? <EnterItem index={index}>{card}</EnterItem> : card;
    },
    [
      colors.backgroundElement,
      colors.border,
      colors.borderSubtle,
      colors.modules.formulas.accent,
      colors.modules.formulas.soft,
      colors.primary,
      colors.primarySoft,
      colors.success,
      colors.successSoft,
      colors.surface,
      colors.text,
      colors.textMuted,
      colors.textSecondary,
      copiedId,
      getDifficultyStyle,
      handleCopyFormula,
      openCalculator,
      openFormula,
    ]
  );

  return (
    <FlatList
      data={filteredFormulas}
      keyExtractor={(item) => item.id}
      renderItem={renderFormulaItem}
      ListHeaderComponent={listHeader}
      ListEmptyComponent={listEmpty}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      initialNumToRender={10}
      maxToRenderPerBatch={10}
      windowSize={5}
      removeClippedSubviews={Platform.OS === 'android'}
      contentContainerStyle={styles.flatContent}
    />
  );
}

const styles = StyleSheet.create({
  flatContent: {
    paddingBottom: Spacing.five,
  },
  headerBlock: {
    gap: Spacing.two + 4,
    marginBottom: 12,
  },
  separator: {
    height: 10,
  },
  container: {
    gap: Spacing.two + 4,
  },
  filterSection: {
    gap: 6,
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  filterHeading: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  filterRow: {
    gap: 8,
    paddingRight: Spacing.two,
  },
  expandToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  expandToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  expandToggleText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  recentCard: {
    width: 196,
    padding: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
    gap: 4,
  },
  recentName: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  recentExpr: {
    fontSize: 11.5,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  list: {
    gap: 10,
  },
  formulaCard: {
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 7,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  badgesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  catBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  catBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  diffBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  diffBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  topicMetaText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  formulaName: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  expressionBox: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  expressionText: {
    fontSize: 14.5,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  explanationText: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
    gap: 8,
  },
  footerActionsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  calcShortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.md,
  },
  calcShortcutText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  detailLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  detailLinkText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
