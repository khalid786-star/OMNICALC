import { useRouter } from 'expo-router';
import { Layers, Star } from 'lucide-react-native';
import React, { useCallback, useDeferredValue, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { CategoryCard } from '@/components/ui/category-card';
import { EnterItem } from '@/components/ui/enter-item';
import {
  GlobalSearchResults,
  RecentSearchesBar,
} from '@/components/ui/global-search-results';
import { ModuleIcon } from '@/components/ui/icon-mapper';
import { ModuleCard } from '@/components/ui/module-card';
import { ScreenContainer } from '@/components/ui/screen-container';
import { SearchBar } from '@/components/ui/search-bar';
import { SectionHeader } from '@/components/ui/section-header';
import {
  MAIN_MODULES,
  getAllCategoriesSortedByNumber,
  getCategoriesForModule,
  type ModuleId,
} from '@/constants/catalog';
import { Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import {
  searchGlobalCatalog,
  type GlobalSearchResult,
} from '@/services/global-search';

type ExploreFilter = 'all' | ModuleId;

export default function ExploreScreen() {
  const router = useRouter();
  const {
    colors,
    favourites,
    recentSearches,
    recordCategoryVisit,
    recordSearchQuery,
    clearSearchHistory,
  } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [selectedFilter, setSelectedFilter] = useState<ExploreFilter>('all');

  const allCategories = useMemo(() => getAllCategoriesSortedByNumber(), []);

  const visibleCategories = useMemo(
    () =>
      selectedFilter === 'all' ? allCategories : getCategoriesForModule(selectedFilter),
    [allCategories, selectedFilter]
  );

  const isSearching = searchQuery.trim().length > 0;
  const globalResults = useMemo(
    () => searchGlobalCatalog(deferredSearchQuery, 30, selectedFilter),
    [deferredSearchQuery, selectedFilter]
  );

  const openCategory = useCallback(
    (categoryId: string) => {
      recordCategoryVisit(categoryId);
      router.push({ pathname: '/category/[id]', params: { id: categoryId } });
    },
    [recordCategoryVisit, router]
  );

  const openModule = useCallback(
    (moduleId: string) => {
      router.push({ pathname: '/module/[id]', params: { id: moduleId } });
    },
    [router]
  );

  const handleSelectSearchResult = useCallback(
    (item: GlobalSearchResult) => {
      recordSearchQuery(searchQuery);
      if (item.categoryId && (item.kind === 'category' || item.kind === 'child')) {
        recordCategoryVisit(item.categoryId);
      }
      router.push({
        pathname: item.pathname,
        params: item.params,
      } as never);
    },
    [recordCategoryVisit, recordSearchQuery, router, searchQuery]
  );

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
  }, []);

  const formulaModule = MAIN_MODULES.find((m) => m.id === 'formula-reference');

  return (
    <ScreenContainer>
      <EnterItem index={0}>
        <View style={styles.header}>
          <View style={styles.headerTitleRow}>
            <Text style={[styles.title, { color: colors.text }]}>Explore</Text>
            <AnimatedPressable
              onPress={() => router.push('/favourites')}
              pressedScale={0.95}
              accessibilityRole="button"
              accessibilityLabel="Open My Favourites"
              style={[
                styles.favouritesLinkPill,
                {
                  backgroundColor: colors.starSoft,
                  borderColor: colors.border,
                },
              ]}>
              <Star size={13} color={colors.star} fill={colors.star} strokeWidth={2} />
              <Text style={[styles.favouritesLinkText, { color: colors.warning }]}>
                {`My Favourites (${favourites.length})`}
              </Text>
            </AnimatedPressable>
          </View>
          <View style={styles.metaRow}>
            <View style={[styles.countPill, { backgroundColor: colors.primarySoft }]}>
              <Layers size={12} color={colors.primary} strokeWidth={2.2} />
              <Text style={[styles.countText, { color: colors.primary }]}>4 Modules • 16 Categories</Text>
            </View>
          </View>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Browse every OMNICALC module, all 16 numbered categories, child calculators, and formulas.
          </Text>
        </View>
      </EnterItem>

      <EnterItem index={1}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search calculators, categories, formulas, or topics..."
        />
      </EnterItem>

      {/* Module Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}>
        <AnimatedPressable
          onPress={() => setSelectedFilter('all')}
          pressedScale={0.95}
          style={[
            styles.filterChip,
            {
              backgroundColor: selectedFilter === 'all' ? colors.primary : colors.surface,
              borderColor: selectedFilter === 'all' ? colors.primary : colors.border,
            },
          ]}>
          <Text
            style={[
              styles.filterChipText,
              { color: selectedFilter === 'all' ? colors.primaryText : colors.textSecondary },
            ]}>
            All 16
          </Text>
        </AnimatedPressable>

        {MAIN_MODULES.map((mod) => {
          const active = selectedFilter === mod.id;
          return (
            <AnimatedPressable
              key={mod.id}
              onPress={() => setSelectedFilter(mod.id)}
              pressedScale={0.95}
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
                {mod.shortTitle}
              </Text>
            </AnimatedPressable>
          );
        })}
      </ScrollView>

      {/* Global Search Results OR Browsing Categories */}
      {isSearching ? (
        <GlobalSearchResults
          query={searchQuery}
          results={globalResults}
          onSelectResult={handleSelectSearchResult}
          onSelectRecentSearch={setSearchQuery}
          onClearSearch={handleClearSearch}
        />
      ) : (
        <>
          {recentSearches.length > 0 ? (
            <RecentSearchesBar
              items={recentSearches}
              onSelect={setSearchQuery}
              onClear={clearSearchHistory}
              colors={colors}
            />
          ) : null}

          {/* Formula Reference Highlight when Formula filter is chosen */}
          {selectedFilter === 'formula-reference' && formulaModule ? (
            <View style={styles.section}>
              <ModuleCard module={formulaModule} onPressModule={openModule} />
              <View
                style={[
                  styles.infoBanner,
                  { backgroundColor: colors.modules.formulas.soft, borderColor: colors.border },
                ]}>
                <ModuleIcon name="BookOpen" size={18} color={colors.modules.formulas.accent} />
                <Text style={[styles.infoBannerText, { color: colors.text }]}>
                  Formula Reference covers all 16 categories below. Tap any category to view its
                  reference scope.
                </Text>
              </View>
            </View>
          ) : null}

          {/* Categories List */}
          <View style={styles.section}>
            <SectionHeader
              title={
                selectedFilter === 'all'
                  ? 'All 16 Categories'
                  : MAIN_MODULES.find((m) => m.id === selectedFilter)?.title ?? 'Categories'
              }
              badgeText={`${visibleCategories.length}`}
              actionLabel={selectedFilter !== 'all' ? 'View Module' : undefined}
              onActionPress={
                selectedFilter !== 'all' ? () => openModule(selectedFilter) : undefined
              }
            />

            <View style={styles.list}>
              {visibleCategories.map((cat, idx) => (
                idx < 10 ? (
                  <EnterItem key={cat.id} index={idx}>
                    <CategoryCard category={cat} onPressCategory={openCategory} />
                  </EnterItem>
                ) : (
                  <CategoryCard key={cat.id} category={cat} onPressCategory={openCategory} />
                )
              ))}
            </View>
          </View>
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 6,
  },
  headerTitleRow: {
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
  metaRow: {
    flexDirection: 'row',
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
    fontSize: 11.5,
    fontWeight: '700',
  },
  favouritesLinkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  favouritesLinkText: {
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
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  section: {
    gap: 12,
  },
  list: {
    gap: 10,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  infoBannerText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    fontWeight: '500',
  },
});
