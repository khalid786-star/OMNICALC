import { useRouter } from 'expo-router';
import {
  ChevronRight,
  SearchX,
  Star,
  Trash2,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { BackChip } from '@/components/ui/back-chip';
import { EmptyStateCard } from '@/components/ui/empty-state-card';
import { EnterItem } from '@/components/ui/enter-item';
import { CategoryIcon, ModuleIcon } from '@/components/ui/icon-mapper';
import { OmniIcon } from '@/components/ui/omni-icon';
import { ScreenContainer } from '@/components/ui/screen-container';
import { SearchBar } from '@/components/ui/search-bar';
import { SectionHeader } from '@/components/ui/section-header';
import { getCategoryById, getModuleById } from '@/constants/catalog';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { getFormulaById } from '@/services/formula-service';
import {
  filterAndSearchFavourites,
  type FavouriteFilterType,
  type FavouriteItemType,
  type FavouriteRecord,
} from '@/services/favourites-service';

const FILTER_TABS: { id: FavouriteFilterType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'module', label: 'Modules' },
  { id: 'category', label: 'Categories' },
  { id: 'calculator', label: 'Calculators' },
  { id: 'formula', label: 'Formulas' },
];

const TYPE_LABELS: Record<FavouriteItemType, string> = {
  module: 'Module',
  category: 'Category',
  calculator: 'Calculator',
  formula: 'Formula',
};

export default function FavouritesScreen() {
  const router = useRouter();
  const {
    colors,
    favourites,
    favouritesLoaded,
    removeFavouriteItem,
    clearAllFavourites,
    recordCategoryVisit,
  } = useAppContext();

  const [selectedFilter, setSelectedFilter] = useState<FavouriteFilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFavourites = useMemo(
    () => filterAndSearchFavourites(favourites, selectedFilter, searchQuery),
    [favourites, selectedFilter, searchQuery]
  );

  const countByFilter = useMemo(() => {
    const counts: Record<FavouriteFilterType, number> = {
      all: favourites.length,
      module: 0,
      category: 0,
      calculator: 0,
      formula: 0,
    };
    for (const item of favourites) {
      counts[item.itemType] += 1;
    }
    return counts;
  }, [favourites]);

  const handleOpenItem = useCallback(
    (item: FavouriteRecord) => {
      if (item.itemType === 'calculator' && item.itemId.includes(':')) {
        const [catId, topId] = item.itemId.split(':');
        if (catId && topId) {
          recordCategoryVisit(catId);
          router.push({
            pathname: '/calculator/[categoryId]/[topicId]',
            params: { categoryId: catId, topicId: topId },
          });
          return;
        }
      }
      if (item.itemType === 'formula' && getFormulaById(item.itemId)) {
        router.push({ pathname: '/formula/[id]', params: { id: item.itemId } });
        return;
      }
      if (item.itemType === 'module' && getModuleById(item.itemId)) {
        router.push({ pathname: '/module/[id]', params: { id: item.itemId } });
        return;
      }
      if (item.itemType === 'category' && getCategoryById(item.itemId)) {
        recordCategoryVisit(item.itemId);
        router.push({ pathname: '/category/[id]', params: { id: item.itemId } });
        return;
      }
      if (item.categoryId && getCategoryById(item.categoryId)) {
        recordCategoryVisit(item.categoryId);
        router.push({ pathname: '/category/[id]', params: { id: item.categoryId } });
      }
    },
    [recordCategoryVisit, router]
  );

  const handleRemoveSingle = useCallback(
    (item: FavouriteRecord) => {
      void removeFavouriteItem(item.itemType, item.itemId);
    },
    [removeFavouriteItem]
  );

  const handleConfirmRemoveAll = () => {
    if (favourites.length === 0) return;

    if (Platform.OS === 'web') {
      const confirmed =
        typeof window !== 'undefined'
          ? window.confirm(
              `Remove all ${favourites.length} saved favourites from local storage?`
            )
          : true;
      if (confirmed) {
        void clearAllFavourites();
      }
      return;
    }

    Alert.alert(
      'Remove All Favourites?',
      `This will remove all ${favourites.length} saved favourites from your device. This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove All',
          style: 'destructive',
          onPress: () => {
            void clearAllFavourites();
          },
        },
      ]
    );
  };

  const renderTypeIcon = useCallback(
    (item: FavouriteRecord) => {
      const mod = item.moduleId ? getModuleById(item.moduleId) : undefined;
      const cat = item.categoryId ? getCategoryById(item.categoryId) : undefined;
      switch (item.itemType) {
        case 'module':
          return (
            <ModuleIcon
              name={mod?.iconName ?? 'Cpu'}
              size={36}
              color={colors.primary}
            />
          );
        case 'category':
          return (
            <CategoryIcon
              name={cat?.iconName ?? 'Calculator'}
              size={36}
              color={colors.primary}
            />
          );
        case 'calculator':
          return cat ? (
            <CategoryIcon name={cat.iconName} size={36} color={colors.success} />
          ) : (
            <OmniIcon kind="basic-arithmetic" size={36} secondaryColor={colors.success} />
          );
        case 'formula':
          return (
            <OmniIcon
              kind="module-formulas"
              size={36}
              accentColor="#FCD34D"
              secondaryColor={colors.modules.formulas.accent}
            />
          );
      }
    },
    [colors.modules.formulas.accent, colors.primary, colors.success]
  );

  const getTypeBadgeColors = useCallback(
    (itemType: FavouriteItemType) => {
      switch (itemType) {
        case 'module':
          return { bg: colors.primarySoft, fg: colors.primary };
        case 'category':
          return { bg: colors.starSoft, fg: colors.warning };
        case 'calculator':
          return { bg: colors.successSoft, fg: colors.success };
        case 'formula':
          return { bg: colors.modules.formulas.soft, fg: colors.modules.formulas.accent };
      }
    },
    [
      colors.modules.formulas.accent,
      colors.modules.formulas.soft,
      colors.primary,
      colors.primarySoft,
      colors.starSoft,
      colors.success,
      colors.successSoft,
      colors.warning,
    ]
  );

  const listHeader = (
    <View style={styles.listHeaderBlock}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <BackChip label="Back" />

        {favourites.length > 0 ? (
          <AnimatedPressable
            onPress={handleConfirmRemoveAll}
            accessibilityRole="button"
            accessibilityLabel="Remove all favourites"
            style={[
              styles.removeAllButton,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}>
            <Trash2 size={15} color={colors.warning} strokeWidth={2.1} />
            <Text style={[styles.removeAllText, { color: colors.warning }]}>Remove All</Text>
          </AnimatedPressable>
        ) : null}
      </View>

      <EnterItem index={0}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: colors.text }]}>My Favourites</Text>
            <View style={[styles.countPill, { backgroundColor: colors.starSoft }]}>
              <Star size={12} color={colors.star} fill={colors.star} strokeWidth={2} />
              <Text style={[styles.countText, { color: colors.warning }]}>
                {`${favourites.length} Saved`}
              </Text>
            </View>
          </View>
        </View>
      </EnterItem>

      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search saved favourites..."
      />

      {/* Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}>
        {FILTER_TABS.map((tab) => {
          const active = selectedFilter === tab.id;
          return (
            <AnimatedPressable
              key={tab.id}
              onPress={() => setSelectedFilter(tab.id)}
              pressedScale={0.95}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}>
              <Text
                style={[
                  styles.filterChipText,
                  { color: active ? colors.primaryText : colors.textSecondary },
                ]}>
                {`${tab.label} (${countByFilter[tab.id]})`}
              </Text>
            </AnimatedPressable>
          );
        })}
      </ScrollView>

      <SectionHeader title="Saved Items" badgeText={`${filteredFavourites.length}`} />
    </View>
  );

  const listEmpty = !favouritesLoaded ? (
    <EmptyStateCard
      icon={Star}
      title="Loading favourites..."
      description="Reading saved shortcuts."
    />
  ) : favourites.length === 0 ? (
    <EmptyStateCard
      icon={Star}
      title="No favourites yet"
      description="Tap the star on any module, calculator, or formula."
      actionLabel="Explore"
      onActionPress={() => router.push('/(tabs)/explore')}
    />
  ) : (
    <EmptyStateCard
      icon={SearchX}
      title="No matching favourites"
      description="Try a different filter or search query."
      actionLabel="Reset Filters"
      onActionPress={() => {
        setSelectedFilter('all');
        setSearchQuery('');
      }}
    />
  );

  const renderFavouriteItem = useCallback(
    ({ item, index }: { item: FavouriteRecord; index: number }) => {
      const badgeColors = getTypeBadgeColors(item.itemType);
      const card = (
        <AnimatedPressable
          onPress={() => handleOpenItem(item)}
          pressedScale={0.985}
          pressedOpacity={0.9}
          accessibilityRole="button"
          accessibilityLabel={`Open ${item.title}`}
          style={[
            styles.itemCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}>
          <View style={[styles.itemIconBox, { backgroundColor: colors.backgroundElement }]}>
            {renderTypeIcon(item)}
          </View>

          <View style={styles.itemBody}>
            <View style={styles.itemTopMeta}>
              <View style={[styles.typeBadge, { backgroundColor: badgeColors.bg }]}>
                <Text style={[styles.typeBadgeText, { color: badgeColors.fg }]}>
                  {TYPE_LABELS[item.itemType]}
                </Text>
              </View>
            </View>

            <Text style={[styles.itemTitle, { color: colors.text }]} numberOfLines={1}>
              {item.title}
            </Text>
          </View>

          <View style={styles.itemActions}>
            <AnimatedPressable
              onPress={(event) => {
                event.stopPropagation();
                handleRemoveSingle(item);
              }}
              hitSlop={10}
              pressedScale={0.92}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${item.title} from favourites`}
              style={[
                styles.removeButton,
                {
                  backgroundColor: colors.backgroundElement,
                },
              ]}>
              <Trash2 size={15} color={colors.textSecondary} strokeWidth={2} />
            </AnimatedPressable>
            <ChevronRight size={17} color={colors.textMuted} strokeWidth={2} />
          </View>
        </AnimatedPressable>
      );

      return index < 8 ? <EnterItem index={index}>{card}</EnterItem> : card;
    },
    [
      colors.backgroundElement,
      colors.border,
      colors.surface,
      colors.text,
      colors.textMuted,
      colors.textSecondary,
      getTypeBadgeColors,
      handleOpenItem,
      handleRemoveSingle,
      renderTypeIcon,
    ]
  );

  return (
    <ScreenContainer
      edges={['top', 'bottom', 'left', 'right']}
      scrollable={false}
      bottomPadding={0}>
      <FlatList
        data={filteredFavourites}
        keyExtractor={(item) => item.id}
        renderItem={renderFavouriteItem}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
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
  flatContent: {
    paddingBottom: Spacing.five,
  },
  listHeaderBlock: {
    gap: Spacing.three,
    marginBottom: 12,
  },
  separator: {
    height: 10,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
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
    fontWeight: '700',
  },
  removeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  removeAllText: {
    fontSize: 13,
    fontWeight: '700',
  },
  header: {
    gap: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  countPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  filterRow: {
    gap: 8,
    paddingRight: Spacing.two,
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  section: {
    gap: 12,
  },
  list: {
    gap: 10,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  itemIconBox: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemBody: {
    flex: 1,
    gap: 3,
  },
  itemTopMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  typeBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  typeBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  dateText: {
    fontSize: 11,
    fontWeight: '500',
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  itemSubtitle: {
    fontSize: 12.5,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
