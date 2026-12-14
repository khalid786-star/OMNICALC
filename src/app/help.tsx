import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  BookOpen,
  Calculator,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  SearchX,
} from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { BackChip } from '@/components/ui/back-chip';
import { EmptyStateCard } from '@/components/ui/empty-state-card';
import { EnterItem } from '@/components/ui/enter-item';
import { ScreenContainer } from '@/components/ui/screen-container';
import { SearchBar } from '@/components/ui/search-bar';
import { SectionHeader } from '@/components/ui/section-header';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import {
  FAQ_TOPICS,
  GUIDE_SECTIONS,
  getRelatedFaqItems,
  searchFaqItems,
  type FaqItem,
  type FaqTopic,
  type GuideSection,
} from '@/constants/faq';
import { MOTION_EASING, MOTION_TIMING, useMotionEnabled } from '@/constants/motion';
import { Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';

export default function HelpFaqScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string }>();
  const { colors, recordCategoryVisit } = useAppContext();

  const initialMode = params.tab === 'guide' ? 'guide' : 'faq';
  const [mode, setMode] = useState<'faq' | 'guide'>(initialMode);
  const [prevParamTab, setPrevParamTab] = useState(params.tab);
  const [query, setQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<FaqTopic | 'All'>('All');
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>('faq-gs-how-use');
  const [expandedGuideId, setExpandedGuideId] = useState<string | null>('getting-started');

  if (params.tab !== prevParamTab) {
    setPrevParamTab(params.tab);
    if (params.tab === 'guide' || params.tab === 'faq') {
      setMode(params.tab);
    }
  }

  const faqItems = useMemo(
    () => searchFaqItems(query, selectedTopic),
    [query, selectedTopic]
  );

  const guideItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GUIDE_SECTIONS.filter((sec) => {
      if (selectedTopic !== 'All' && sec.title !== selectedTopic) return false;
      if (!q) return true;
      const hay = [sec.title, sec.summary, ...sec.howToUse].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }, [query, selectedTopic]);

  const handleOpenRelatedFaq = (related: FaqItem) => {
    setMode('faq');
    setSelectedTopic('All');
    setQuery('');
    setExpandedFaqId(related.id);
  };

  const handleOpenCategory = (categoryId: string) => {
    recordCategoryVisit(categoryId);
    router.push({ pathname: '/category/[id]', params: { id: categoryId } });
  };

  const resetSearchAndFilter = () => {
    setQuery('');
    setSelectedTopic('All');
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <BackChip label="Back" />

      <EnterItem index={0}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <HelpCircle size={22} color={colors.primary} strokeWidth={2.2} />
            <Text style={[styles.title, { color: colors.text }]}>Help, Guide & FAQ</Text>
          </View>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Offline App Guide and Q&A covering all 16 categories, Formula Reference, History, Favourites, and Themes.
          </Text>
        </View>
      </EnterItem>

      {/* Mode Switcher: Questions & Answers vs Complete App Guide */}
      <EnterItem index={1}>
        <SegmentedTabs
          tabs={[
            { id: 'faq', label: 'Questions & Answers' },
            { id: 'guide', label: `App Guide (${GUIDE_SECTIONS.length})` },
          ]}
          value={mode}
          onChange={setMode}
        />
      </EnterItem>

      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder="Search questions, answers, categories, HEX, DEG/RAD..."
      />

      {/* Category Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}>
        {(['All', ...FAQ_TOPICS] as const).map((topic) => {
          const active = selectedTopic === topic;
          return (
            <Pressable
              key={topic}
              onPress={() => setSelectedTopic(topic)}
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
                {topic}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {mode === 'faq' ? (
        <>
          <SectionHeader
            title="Frequently Asked Questions"
            badgeText={`${faqItems.length}`}
            actionLabel={query.trim() || selectedTopic !== 'All' ? 'Reset' : undefined}
            onActionPress={
              query.trim() || selectedTopic !== 'All' ? resetSearchAndFilter : undefined
            }
          />

          {faqItems.length === 0 ? (
            <EmptyStateCard
              icon={SearchX}
              title="No matching questions found"
              description="Try keywords like theme, HEX, DEG, formula, history, or reset the category filter."
              actionLabel="Reset Search & Filter"
              onActionPress={resetSearchAndFilter}
            />
          ) : (
            <View style={styles.list}>
              {faqItems.map((item) => (
                <ExpandableFaqCard
                  key={item.id}
                  item={item}
                  expanded={expandedFaqId === item.id || query.trim().length > 0}
                  onToggle={() =>
                    setExpandedFaqId((prev) => (prev === item.id ? null : item.id))
                  }
                  onSelectRelated={handleOpenRelatedFaq}
                />
              ))}
            </View>
          )}
        </>
      ) : (
        <>
          <SectionHeader
            title="Complete App Guide"
            badgeText={`${guideItems.length}`}
            actionLabel={query.trim() || selectedTopic !== 'All' ? 'Reset' : undefined}
            onActionPress={
              query.trim() || selectedTopic !== 'All' ? resetSearchAndFilter : undefined
            }
          />

          {guideItems.length === 0 ? (
            <EmptyStateCard
              icon={SearchX}
              title="No matching guide sections"
              description="Try searching another calculator or reset the active filter."
              actionLabel="Reset Search & Filter"
              onActionPress={resetSearchAndFilter}
            />
          ) : (
            <View style={styles.list}>
              {guideItems.map((sec) => (
                <ExpandableGuideCard
                  key={sec.id}
                  section={sec}
                  expanded={expandedGuideId === sec.id || query.trim().length > 0}
                  onToggle={() =>
                    setExpandedGuideId((prev) => (prev === sec.id ? null : sec.id))
                  }
                  onOpenCategory={handleOpenCategory}
                  onOpenFormulas={() =>
                    router.push({ pathname: '/module/[id]', params: { id: 'formula-reference' } })
                  }
                />
              ))}
            </View>
          )}
        </>
      )}
    </ScreenContainer>
  );
}

function ExpandableFaqCard({
  item,
  expanded,
  onToggle,
  onSelectRelated,
}: {
  item: FaqItem;
  expanded: boolean;
  onToggle: () => void;
  onSelectRelated: (related: FaqItem) => void;
}) {
  const { colors } = useAppContext();
  const motionEnabled = useMotionEnabled();
  const chevronDeg = useSharedValue(expanded ? 180 : 0);

  useEffect(() => {
    const target = expanded ? 180 : 0;
    chevronDeg.value = motionEnabled
      ? withTiming(target, { duration: MOTION_TIMING.quickMs, easing: MOTION_EASING })
      : target;
  }, [chevronDeg, expanded, motionEnabled]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${chevronDeg.value}deg` }],
  }));

  const related = getRelatedFaqItems(item);

  return (
    <Animated.View
      layout={motionEnabled ? LinearTransition.duration(MOTION_TIMING.cardMs) : undefined}
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}>
      <Pressable onPress={onToggle} style={styles.headerPress}>
        <View style={styles.titleWrap}>
          <View style={[styles.topicBadge, { backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.topicBadgeText, { color: colors.primary }]}>{item.topic}</Text>
          </View>
          <Text style={[styles.questionText, { color: colors.text }]}>{item.question}</Text>
        </View>
        <Animated.View style={chevronStyle}>
          <ChevronDown size={18} color={colors.textSecondary} />
        </Animated.View>
      </Pressable>

      {expanded ? (
        <Animated.View
          entering={motionEnabled ? FadeIn.duration(MOTION_TIMING.cardMs) : undefined}
          exiting={motionEnabled ? FadeOut.duration(MOTION_TIMING.quickMs) : undefined}
          style={styles.expandedBody}>
          <Text style={[styles.answerText, { color: colors.textSecondary }]}>{item.answer}</Text>

          {related.length > 0 ? (
            <View style={[styles.relatedBox, { borderTopColor: colors.borderSubtle }]}>
              <Text style={[styles.relatedTitle, { color: colors.textMuted }]}>
                Related Help Articles
              </Text>
              {related.map((rel) => (
                <Pressable
                  key={rel.id}
                  onPress={() => onSelectRelated(rel)}
                  style={styles.relatedLinkRow}>
                  <Text style={[styles.relatedLinkText, { color: colors.primary }]} numberOfLines={1}>
                    {rel.question}
                  </Text>
                  <ChevronRight size={14} color={colors.primary} />
                </Pressable>
              ))}
            </View>
          ) : null}
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

function ExpandableGuideCard({
  section,
  expanded,
  onToggle,
  onOpenCategory,
  onOpenFormulas,
}: {
  section: GuideSection;
  expanded: boolean;
  onToggle: () => void;
  onOpenCategory: (categoryId: string) => void;
  onOpenFormulas: () => void;
}) {
  const { colors } = useAppContext();
  const motionEnabled = useMotionEnabled();
  const chevronDeg = useSharedValue(expanded ? 180 : 0);

  useEffect(() => {
    const target = expanded ? 180 : 0;
    chevronDeg.value = motionEnabled
      ? withTiming(target, { duration: MOTION_TIMING.quickMs, easing: MOTION_EASING })
      : target;
  }, [chevronDeg, expanded, motionEnabled]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${chevronDeg.value}deg` }],
  }));

  return (
    <Animated.View
      layout={motionEnabled ? LinearTransition.duration(MOTION_TIMING.cardMs) : undefined}
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}>
      <Pressable onPress={onToggle} style={styles.headerPress}>
        <View style={styles.titleWrap}>
          <Text style={[styles.questionText, { color: colors.text }]}>{section.title}</Text>
          <Text style={[styles.guideSummary, { color: colors.textSecondary }]}>
            {section.summary}
          </Text>
        </View>
        <Animated.View style={chevronStyle}>
          <ChevronDown size={18} color={colors.textSecondary} />
        </Animated.View>
      </Pressable>

      {expanded ? (
        <Animated.View
          entering={motionEnabled ? FadeIn.duration(MOTION_TIMING.cardMs) : undefined}
          exiting={motionEnabled ? FadeOut.duration(MOTION_TIMING.quickMs) : undefined}
          style={styles.expandedBody}>
          {section.howToUse.map((step, i) => (
            <Text key={i} style={[styles.answerText, { color: colors.textSecondary }]}>
              {`• ${step}`}
            </Text>
          ))}
          {section.categoryId ? (
            <Pressable
              onPress={() => onOpenCategory(section.categoryId!)}
              style={[styles.guideActionBtn, { backgroundColor: colors.primarySoft }]}>
              <Calculator size={14} color={colors.primary} />
              <Text style={[styles.guideActionText, { color: colors.primary }]}>
                {`Open ${section.title}`}
              </Text>
            </Pressable>
          ) : section.id === 'formula-reference' ? (
            <Pressable
              onPress={onOpenFormulas}
              style={[styles.guideActionBtn, { backgroundColor: colors.primarySoft }]}>
              <BookOpen size={14} color={colors.primary} />
              <Text style={[styles.guideActionText, { color: colors.primary }]}>
                Open Formula Reference
              </Text>
            </Pressable>
          ) : null}
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  header: {
    gap: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13.5,
    lineHeight: 19,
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
    fontSize: 13,
    fontWeight: '700',
  },
  filterRow: {
    gap: 8,
    paddingRight: Spacing.two,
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
  card: {
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 8,
  },
  headerPress: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  titleWrap: {
    flex: 1,
    gap: 5,
  },
  topicBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  topicBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  questionText: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
  },
  guideSummary: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  expandedBody: {
    gap: 6,
    paddingTop: 2,
  },
  answerText: {
    fontSize: 13,
    lineHeight: 19,
  },
  relatedBox: {
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 4,
  },
  relatedTitle: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  relatedLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 3,
    gap: 6,
  },
  relatedLinkText: {
    fontSize: 12.5,
    fontWeight: '600',
    flex: 1,
  },
  guideActionBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Radius.md,
    marginTop: 4,
  },
  guideActionText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
