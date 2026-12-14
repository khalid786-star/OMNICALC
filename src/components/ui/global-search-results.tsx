import { ChevronRight, Clock, SearchX } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { EmptyStateCard } from '@/components/ui/empty-state-card';
import { HighlightedText } from '@/components/ui/highlighted-text';
import { OmniIcon } from '@/components/ui/omni-icon';
import { SectionHeader } from '@/components/ui/section-header';
import { TactilePressable as Pressable } from '@/components/ui/tactile-pressable';
import { MOTION_TIMING, useMotionEnabled } from '@/constants/motion';
import { Fonts, Radius } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import type { GlobalSearchResult } from '@/services/global-search';

interface GlobalSearchResultsProps {
  query: string;
  results: GlobalSearchResult[];
  onSelectResult: (result: GlobalSearchResult) => void;
  onSelectRecentSearch?: (query: string) => void;
  onClearSearch: () => void;
}

export const GlobalSearchResults = React.memo(function GlobalSearchResults({
  query,
  results,
  onSelectResult,
  onSelectRecentSearch,
  onClearSearch,
}: GlobalSearchResultsProps) {
  const { colors, recentSearches, clearSearchHistory } = useAppContext();
  const motionEnabled = useMotionEnabled();

  if (!query.trim()) {
    return null;
  }

  return (
    <Animated.View
      entering={motionEnabled ? FadeIn.duration(MOTION_TIMING.quickMs) : undefined}
      layout={motionEnabled ? LinearTransition.duration(MOTION_TIMING.cardMs) : undefined}
      style={styles.section}>
      <SectionHeader
        title="Search Results"
        badgeText={`${results.length}`}
        actionLabel="Clear"
        onActionPress={onClearSearch}
      />

      {results.length === 0 ? (
        <View style={styles.emptyWrap}>
          <EmptyStateCard
            icon={SearchX}
            title="No matching tools or formulas"
            description={`No calculators, topics, or formulas matched "${query.trim()}". Try Force, BMI, Quadratic Equation, Binary, or Molarity.`}
            actionLabel="Clear Search"
            onActionPress={onClearSearch}
          />
          {recentSearches.length > 0 && onSelectRecentSearch ? (
            <RecentSearchesBar
              items={recentSearches}
              onSelect={onSelectRecentSearch}
              onClear={clearSearchHistory}
              colors={colors}
            />
          ) : null}
        </View>
      ) : (
        <View style={styles.list}>
          {results.map((item, idx) => (
            <Animated.View
              key={item.key}
              entering={
                motionEnabled && idx < 10
                  ? FadeIn.delay(idx * 24).duration(MOTION_TIMING.quickMs)
                  : undefined
              }>
              <AnimatedPressable
                onPress={() => onSelectResult(item)}
                pressedScale={0.985}
                pressedOpacity={0.86}
                accessibilityRole="button"
                accessibilityLabel={`${item.title}. ${item.breadcrumb}`}
                style={[
                  styles.resultCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: idx === 0 ? colors.primary : colors.border,
                  },
                ]}>
                <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
                  <OmniIcon
                    kind={item.iconKind}
                    size={22}
                    accentColor={colors.primary}
                    secondaryColor={colors.primary}
                  />
                </View>

                <View style={styles.textWrap}>
                  <HighlightedText
                    text={item.title}
                    query={query}
                    style={[styles.title, { color: colors.text }]}
                    highlightColor={colors.primary}
                    highlightBgColor={colors.primarySoft}
                    numberOfLines={1}
                  />
                  <HighlightedText
                    text={item.breadcrumb}
                    query={query}
                    style={[styles.breadcrumb, { color: colors.textSecondary }]}
                    highlightColor={colors.primary}
                    highlightBgColor={colors.primarySoft}
                    numberOfLines={1}
                  />
                </View>

                <View style={[styles.typeBadge, { backgroundColor: colors.backgroundElement }]}>
                  <Text style={[styles.typeBadgeText, { color: colors.textMuted }]}>
                    {item.badge}
                  </Text>
                </View>
                <ChevronRight size={16} color={colors.textMuted} strokeWidth={2.2} />
              </AnimatedPressable>
            </Animated.View>
          ))}
        </View>
      )}
    </Animated.View>
  );
});

export const RecentSearchesBar = React.memo(function RecentSearchesBar({
  items,
  onSelect,
  onClear,
  colors,
}: {
  items: string[];
  onSelect: (term: string) => void;
  onClear: () => void;
  colors: ReturnType<typeof useAppContext>['colors'];
}) {
  if (items.length === 0) return null;

  return (
    <View style={styles.recentWrap}>
      <View style={styles.recentHeader}>
        <View style={styles.recentTitleRow}>
          <Clock size={13} color={colors.textMuted} />
          <Text style={[styles.recentHeading, { color: colors.textMuted }]}>Recent Searches</Text>
        </View>
        <Pressable onPress={onClear} hitSlop={8}>
          <Text style={[styles.recentClear, { color: colors.primary }]}>Clear</Text>
        </Pressable>
      </View>
      <View style={styles.recentChips}>
        {items.map((term) => (
          <Pressable
            key={term}
            onPress={() => onSelect(term)}
            style={({ pressed }) => [
              styles.recentChip,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: pressed ? 0.78 : 1,
              },
            ]}>
            <Text style={[styles.recentChipText, { color: colors.textSecondary }]}>{term}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  section: {
    gap: 12,
  },
  emptyWrap: {
    gap: 12,
  },
  list: {
    gap: 9,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 13,
    paddingVertical: 12,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  breadcrumb: {
    fontSize: 12,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  typeBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  recentWrap: {
    gap: 8,
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  recentTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  recentHeading: {
    fontSize: 12,
    fontWeight: '700',
  },
  recentClear: {
    fontSize: 12,
    fontWeight: '700',
  },
  recentChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  recentChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  recentChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
