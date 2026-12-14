import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import {
  Check,
  ChevronRight,
  Clock,
  Copy,
  Database,
  History as HistoryIcon,
  SearchX,
  Share2,
  Trash2,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, Platform, Share, StyleSheet, Text, View } from 'react-native';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { CategoryCard } from '@/components/ui/category-card';
import { EmptyStateCard } from '@/components/ui/empty-state-card';
import { EnterItem } from '@/components/ui/enter-item';
import { CategoryIcon } from '@/components/ui/icon-mapper';
import { OmniIcon } from '@/components/ui/omni-icon';
import { ScreenContainer } from '@/components/ui/screen-container';
import { SearchBar } from '@/components/ui/search-bar';
import { SectionHeader } from '@/components/ui/section-header';
import { getCategoryById } from '@/constants/catalog';
import { getChildSubmodule } from '@/constants/hierarchy';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { useTransientFlag } from '@/hooks/use-transient-flag';
import {
  filterHistoryEntries,
  formatHistoryExport,
  type HistoryRecord,
} from '@/services/history-service';

function formatHistoryTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Saved locally';
  }
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatRelativeVisit(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 0) return 'Recently';
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? '' : 's'} ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function HistoryScreen() {
  const router = useRouter();
  const {
    colors,
    history,
    historyLoaded,
    deleteHistoryItem,
    clearAllHistory,
    recentCalculators,
    recentCategories,
    recordCategoryVisit,
  } = useAppContext();

  const [searchQuery, setSearchQuery] = useState('');
  const { activeKey: copiedId, trigger: triggerCopied } = useTransientFlag(1500);

  const filteredHistory = useMemo(
    () => filterHistoryEntries(history, searchQuery),
    [history, searchQuery]
  );

  const openCategory = useCallback(
    (categoryId: string) => {
      recordCategoryVisit(categoryId);
      router.push({ pathname: '/category/[id]', params: { id: categoryId } });
    },
    [recordCategoryVisit, router]
  );

  const handleCopyResult = useCallback(
    async (id: string, expression: string, result: string) => {
      await Clipboard.setStringAsync(`${expression} = ${result}`);
      triggerCopied(id);
    },
    [triggerCopied]
  );

  const handleExportHistory = async () => {
    if (history.length === 0) return;
    const payload = formatHistoryExport(history);
    try {
      await Share.share({
        title: 'OMNICALC Calculation History',
        message: payload,
      });
    } catch {
      await Clipboard.setStringAsync(payload);
      Alert.alert('History Copied', 'Calculation history CSV has been copied to clipboard.');
    }
  };

  const handleClearAll = () => {
    if (history.length === 0) return;

    if (Platform.OS === 'web') {
      const confirmed =
        typeof window !== 'undefined'
          ? window.confirm(`Delete all ${history.length} saved calculation entries?`)
          : true;
      if (confirmed) {
        void clearAllHistory();
      }
      return;
    }

    Alert.alert(
      'Clear Calculation History?',
      `This will permanently delete all ${history.length} saved calculation entries from local storage.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            void clearAllHistory();
          },
        },
      ]
    );
  };

  const listHeader = (
    <View style={styles.listHeaderBlock}>
      <EnterItem index={0}>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: colors.text }]}>History</Text>
            <View style={styles.headerRight}>
              <View style={[styles.statusBadge, { backgroundColor: colors.successSoft }]}>
                <Database size={12} color={colors.success} strokeWidth={2.2} />
                <Text style={[styles.statusText, { color: colors.success }]}>Offline Saved</Text>
              </View>
              {history.length > 0 ? (
                <>
                  <AnimatedPressable
                    onPress={() => void handleExportHistory()}
                    soundEvent="success"
                    haptic="medium"
                    accessibilityRole="button"
                    accessibilityLabel="Export calculation history"
                    style={[
                      styles.clearAllBtn,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                      },
                    ]}>
                    <Share2 size={13} color={colors.primary} strokeWidth={2.2} />
                    <Text style={[styles.clearAllText, { color: colors.primary }]}>Export</Text>
                  </AnimatedPressable>
                  <AnimatedPressable
                    onPress={handleClearAll}
                    soundEvent="warning"
                    haptic="warning"
                    accessibilityRole="button"
                    accessibilityLabel="Clear all calculation history"
                    style={[
                      styles.clearAllBtn,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                      },
                    ]}>
                    <Trash2 size={13} color={colors.warning} strokeWidth={2.2} />
                    <Text style={[styles.clearAllText, { color: colors.warning }]}>Clear All</Text>
                  </AnimatedPressable>
                </>
              ) : null}
            </View>
          </View>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Offline calculation log saved locally on your device.
          </Text>
        </View>
      </EnterItem>

      {history.length > 0 ? (
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search expressions, results, or categories..."
        />
      ) : null}

      <SectionHeader title="Calculation Log" badgeText={`${filteredHistory.length}`} />
    </View>
  );

  const listEmpty = !historyLoaded ? (
    <EmptyStateCard
      icon={HistoryIcon}
      title="Loading calculation history..."
      description="Reading saved calculations from local storage."
    />
  ) : history.length === 0 ? (
    <EmptyStateCard
      icon={HistoryIcon}
      title="No saved calculations yet"
      description="Calculations from Basic, Scientific, Number System, and Special Calculators will appear here automatically."
      actionLabel="Open Basic Calculator"
      onActionPress={() => openCategory('cat-1-basic-calculator')}
    />
  ) : (
    <EmptyStateCard
      icon={SearchX}
      title="No matching history entries"
      description={`No calculations matched "${searchQuery.trim()}".`}
      actionLabel="Clear Search"
      onActionPress={() => setSearchQuery('')}
    />
  );

  const listFooter = (
    <View style={[styles.section, styles.footerSection]}>
      <SectionHeader
        title="Recent Calculators"
        subtitle="Recently opened tools for quick 1-tap resume"
        badgeText={`${recentCalculators.length}`}
      />
      {recentCalculators.length > 0 ? (
        <View style={styles.list}>
          {recentCalculators.map((entry, idx) => {
            const cat = getCategoryById(entry.categoryId);
            const child = entry.topicId
              ? getChildSubmodule(entry.categoryId, entry.topicId)
              : undefined;
            if (!cat) return null;
            const title = child ? child.title : cat.name;
            const timeLabel = formatRelativeVisit(entry.visitedAt);

            return (
              <AnimatedPressable
                key={`hist-rec-${entry.categoryId}-${entry.topicId ?? 'root'}-${idx}`}
                onPress={() => {
                  if (child) {
                    recordCategoryVisit(cat.id);
                    router.push({
                      pathname: '/calculator/[categoryId]/[topicId]',
                      params: { categoryId: cat.id, topicId: child.id },
                    });
                  } else if (cat.id === 'cat-2-scientific-calculator') {
                    recordCategoryVisit(cat.id);
                    router.push('/scientific-calculator');
                  } else {
                    openCategory(cat.id);
                  }
                }}
                pressedScale={0.985}
                pressedOpacity={0.9}
                style={[
                  styles.historyCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                  },
                ]}>
                {child ? (
                  <OmniIcon
                    kind={child.iconKind}
                    size={36}
                    accentColor={colors.primary}
                    secondaryColor={colors.primary}
                  />
                ) : (
                  <CategoryIcon name={cat.iconName} size={36} color={colors.primary} />
                )}
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[styles.resultText, { color: colors.text }]} numberOfLines={1}>
                    {title}
                  </Text>
                  <Text style={[styles.expressionText, { color: colors.textSecondary }]} numberOfLines={1}>
                    {`${cat.name} • ${timeLabel}`}
                  </Text>
                </View>
                <ChevronRight size={17} color={colors.textMuted} strokeWidth={2} />
              </AnimatedPressable>
            );
          })}
        </View>
      ) : (
        <EmptyStateCard
          compact
          icon={Clock}
          title="No recent calculators yet"
          description="Calculators you open appear here automatically for quick 1-tap resume."
        />
      )}

      <SectionHeader
        title="Recently Visited Categories"
        subtitle="Tracked in memory for this session"
        badgeText={`${recentCategories.length}`}
      />
      {recentCategories.length > 0 ? (
        <View style={styles.list}>
          {recentCategories.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              showDescription={false}
              onPress={() => openCategory(cat.id)}
            />
          ))}
        </View>
      ) : (
        <EmptyStateCard
          compact
          icon={Clock}
          title="No categories visited yet"
          description="Open any category card to see your session trail here."
        />
      )}
    </View>
  );

  const renderHistoryItem = useCallback(
    ({ item, index }: { item: HistoryRecord; index: number }) => {
      const isCopied = copiedId === item.id;
      const card = (
        <AnimatedPressable
          onPress={() => openCategory(item.categoryId)}
          pressedScale={0.985}
          pressedOpacity={0.9}
          style={[
            styles.historyCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}>
          <View style={styles.historyTopRow}>
            <View style={[styles.categoryPill, { backgroundColor: colors.primarySoft }]}>
              <Text style={[styles.categoryPillText, { color: colors.primary }]}>
                {item.categoryName}
              </Text>
            </View>
            <Text style={[styles.timestampText, { color: colors.textMuted }]}>
              {formatHistoryTimestamp(item.createdAt)}
            </Text>
          </View>

          <Text style={[styles.expressionText, { color: colors.textSecondary }]}>
            {item.expression}
          </Text>

          <View style={styles.historyBottomRow}>
            <Text style={[styles.resultText, { color: colors.text }]} numberOfLines={2}>
              {`= ${item.result}`}
            </Text>

            <View style={styles.entryActions}>
              <AnimatedPressable
                onPress={(e) => {
                  e.stopPropagation();
                  void handleCopyResult(item.id, item.expression, item.result);
                }}
                soundEvent="success"
                haptic="success"
                hitSlop={8}
                pressedScale={0.92}
                accessibilityRole="button"
                accessibilityLabel={`Copy calculation ${item.expression}`}
                style={[
                  styles.iconBtn,
                  {
                    backgroundColor: isCopied ? colors.successSoft : colors.backgroundElement,
                  },
                ]}>
                {isCopied ? (
                  <Check size={15} color={colors.success} strokeWidth={2.3} />
                ) : (
                  <Copy size={15} color={colors.textSecondary} strokeWidth={2} />
                )}
              </AnimatedPressable>

              <AnimatedPressable
                onPress={(e) => {
                  e.stopPropagation();
                  void deleteHistoryItem(item.id);
                }}
                soundEvent="warning"
                haptic="light"
                hitSlop={8}
                pressedScale={0.92}
                accessibilityRole="button"
                accessibilityLabel={`Delete calculation ${item.expression}`}
                style={[
                  styles.iconBtn,
                  {
                    backgroundColor: colors.backgroundElement,
                  },
                ]}>
                <Trash2 size={15} color={colors.textSecondary} strokeWidth={2} />
              </AnimatedPressable>
            </View>
          </View>
        </AnimatedPressable>
      );

      return index < 6 ? <EnterItem index={index}>{card}</EnterItem> : card;
    },
    [
      colors.backgroundElement,
      colors.border,
      colors.primary,
      colors.primarySoft,
      colors.success,
      colors.successSoft,
      colors.surface,
      colors.text,
      colors.textMuted,
      colors.textSecondary,
      copiedId,
      deleteHistoryItem,
      handleCopyResult,
      openCategory,
    ]
  );

  return (
    <ScreenContainer scrollable={false} bottomPadding={0}>
      <FlatList
        data={filteredHistory}
        keyExtractor={(item) => item.id}
        renderItem={renderHistoryItem}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        ListFooterComponent={listFooter}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
        contentContainerStyle={styles.flatContent}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  statusText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  clearAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  clearAllText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  flatContent: {
    paddingBottom: Spacing.five,
  },
  listHeaderBlock: {
    gap: Spacing.three,
    marginBottom: 12,
  },
  footerSection: {
    marginTop: Spacing.four,
  },
  separator: {
    height: 10,
  },
  section: {
    gap: 12,
  },
  list: {
    gap: 10,
  },
  historyCard: {
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 8,
  },
  historyTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  categoryPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  timestampText: {
    fontSize: 11,
    fontWeight: '500',
  },
  expressionText: {
    fontSize: 13.5,
    fontFamily: Fonts.mono,
  },
  historyBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  resultText: {
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
  entryActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
