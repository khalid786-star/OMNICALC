import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import {
  ArrowUpRight,
  ChevronRight,
  Star,
  Zap,
} from 'lucide-react-native';
import React, { useCallback, useDeferredValue, useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { BrandHeader } from '@/components/ui/brand-header';
import { CategoryCard } from '@/components/ui/category-card';
import { EmptyStateCard } from '@/components/ui/empty-state-card';
import { EnterItem } from '@/components/ui/enter-item';
import { GlobalSearchResults } from '@/components/ui/global-search-results';
import { CategoryIcon, ModuleIcon } from '@/components/ui/icon-mapper';
import { ModuleCard } from '@/components/ui/module-card';
import { OmniIcon } from '@/components/ui/omni-icon';
import { ScreenContainer } from '@/components/ui/screen-container';
import { SearchBar } from '@/components/ui/search-bar';
import { SectionHeader } from '@/components/ui/section-header';
import {
  CALCULATOR_CATEGORIES,
  MAIN_MODULES,
  formatCategoryNumber,
  getCategoryById,
  getModuleById,
  type ModuleId,
} from '@/constants/catalog';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import {
  searchGlobalCatalog,
  type GlobalSearchResult,
} from '@/services/global-search';

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const {
    colors,
    favourites,
    favouritesLoaded,
    recordCategoryVisit,
    recordSearchQuery,
  } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const isTwoColumnModules = width >= 350;
  const quickAccessCategories = useMemo(
    () => CALCULATOR_CATEGORIES.filter((cat) => cat.quickAccess),
    []
  );
  const globalSearchResults = useMemo(
    () => searchGlobalCatalog(deferredSearchQuery, 24),
    [deferredSearchQuery]
  );
  const isSearching = searchQuery.trim().length > 0;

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

  const openCategory = useCallback(
    (categoryId: string) => {
      recordCategoryVisit(categoryId);
      router.push({ pathname: '/category/[id]', params: { id: categoryId } });
    },
    [recordCategoryVisit, router]
  );

  const openModule = useCallback(
    (moduleId: ModuleId) => {
      if (moduleId === 'scientific-calculator') {
        recordCategoryVisit('cat-2-scientific-calculator');
        router.push('/scientific-calculator');
        return;
      }
      router.push({ pathname: '/module/[id]', params: { id: moduleId } });
    },
    [recordCategoryVisit, router]
  );

  const handleOpenExplore = useCallback(() => {
    router.push('/(tabs)/explore');
  }, [router]);

  const handleOpenFavourites = useCallback(() => {
    router.push('/favourites');
  }, [router]);

  const handleOpenAssistant = useCallback(async () => {
    const url = 'https://chatgpt.com';
    try {
      await WebBrowser.openBrowserAsync(url);
    } catch {
      try {
        await Linking.openURL(url);
      } catch {
        Alert.alert('Unable to open link', 'Please open a web browser for online study assistance.');
      }
    }
  }, []);

  return (
    <ScreenContainer>
      <BrandHeader />

      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search calculators, formulas, topics..."
      />

      {isSearching ? (
        <GlobalSearchResults
          query={searchQuery}
          results={globalSearchResults}
          onSelectResult={handleSelectSearchResult}
          onClearSearch={handleClearSearch}
        />
      ) : (
        <>
          {/* Four Main Modules */}
          <EnterItem index={0}>
            <View style={styles.section}>
              <SectionHeader
                title="Core Modules"
                subtitle="4 modules covering 16 categories"
                badgeText="4 Modules"
                actionLabel="Explore"
                onActionPress={handleOpenExplore}
              />

              <View style={[styles.moduleGrid, !isTwoColumnModules && styles.moduleStack]}>
                {MAIN_MODULES.map((mod) => (
                  <ModuleCard
                    key={mod.id}
                    module={mod}
                    compact={isTwoColumnModules}
                    onPressModule={openModule}
                    style={isTwoColumnModules ? styles.moduleGridItem : undefined}
                  />
                ))}
              </View>
            </View>
          </EnterItem>

          {/* My Favourites */}
          <EnterItem index={1}>
            <View style={styles.section}>
              <SectionHeader
                title="Favourites"
                badgeText={`${favourites.length}`}
                actionLabel="See All"
                onActionPress={handleOpenFavourites}
              />
              {!favouritesLoaded ? (
                <EmptyStateCard
                  compact
                  icon={Star}
                  title="Loading saved favourites..."
                  description="Reading your pinned offline shortcuts from local SQLite."
                />
              ) : favourites.length > 0 ? (
                <View style={styles.stackList}>
                  {favourites.slice(0, 3).map((fav) => {
                    if (fav.itemType === 'module') {
                      const mod = getModuleById(fav.itemId);
                      if (mod) {
                        return (
                          <ModuleCard key={fav.id} module={mod} onPressModule={openModule} />
                        );
                      }
                    }
                    if (fav.itemType === 'category') {
                      const cat = getCategoryById(fav.itemId);
                      if (cat) {
                        return (
                          <CategoryCard
                            key={fav.id}
                            category={cat}
                            showDescription={false}
                            onPressCategory={openCategory}
                          />
                        );
                      }
                    }
                    return (
                      <AnimatedPressable
                        key={fav.id}
                        onPress={() => {
                          if (fav.itemType === 'calculator' && fav.itemId.includes(':')) {
                            const [catId, topId] = fav.itemId.split(':');
                            if (catId && topId) {
                              recordCategoryVisit(catId);
                              router.push({
                                pathname: '/calculator/[categoryId]/[topicId]',
                                params: { categoryId: catId, topicId: topId },
                              });
                              return;
                            }
                          }
                          if (fav.itemType === 'formula') {
                            router.push({ pathname: '/formula/[id]', params: { id: fav.itemId } });
                          } else {
                            router.push('/favourites');
                          }
                        }}
                        pressedScale={0.985}
                        pressedOpacity={0.9}
                        style={[
                          styles.fallbackFavCard,
                          {
                            backgroundColor: colors.surface,
                            borderColor: colors.border,
                          },
                        ]}>
                        <View style={[styles.favIconBox, { backgroundColor: colors.starSoft }]}>
                          <Star size={17} color={colors.star} fill={colors.star} />
                        </View>
                        <View style={styles.favBody}>
                          <Text
                            style={[styles.fallbackFavTitle, { color: colors.text }]}
                            numberOfLines={1}>
                            {fav.title}
                          </Text>
                          {fav.subtitle ? (
                            <Text
                              style={[styles.favMeta, { color: colors.textSecondary }]}
                              numberOfLines={1}>
                              {fav.subtitle}
                            </Text>
                          ) : null}
                        </View>
                        <ChevronRight size={17} color={colors.textMuted} strokeWidth={2} />
                      </AnimatedPressable>
                    );
                  })}
                </View>
              ) : (
                <EmptyStateCard
                  compact
                  icon={Star}
                  title="No favourites pinned yet"
                  description="Tap the star on any module, category, calculator, or formula to save quick shortcuts."
                  actionLabel="My Favourites"
                  onActionPress={handleOpenFavourites}
                />
              )}
            </View>
          </EnterItem>

          {/* Quick Access */}
          <EnterItem index={2}>
            <View style={styles.section}>
              <SectionHeader
                title="Quick Access"
                subtitle="High-frequency scientific & reference shortcuts"
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.quickAccessRow}>
                {quickAccessCategories.map((cat) => (
                  <AnimatedPressable
                    key={cat.id}
                    onPress={() => openCategory(cat.id)}
                    pressedScale={0.95}
                    accessibilityRole="button"
                    accessibilityLabel={`Quick access ${cat.name}`}
                    style={[
                      styles.quickChip,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                      },
                    ]}>
                    <View style={[styles.quickIconBox, { backgroundColor: 'transparent' }]}>
                      <CategoryIcon name={cat.iconName} size={30} color={colors.primary} />
                    </View>
                    <View style={styles.quickChipTextWrap}>
                      <Text style={[styles.quickChipNum, { color: colors.textMuted }]}>
                        #{formatCategoryNumber(cat.number)}
                      </Text>
                      <Text style={[styles.quickChipLabel, { color: colors.text }]} numberOfLines={1}>
                        {cat.name}
                      </Text>
                    </View>
                  </AnimatedPressable>
                ))}

                <AnimatedPressable
                  onPress={() => openModule('formula-reference')}
                  pressedScale={0.95}
                  accessibilityRole="button"
                  accessibilityLabel="Quick access Formula Reference"
                  style={[
                    styles.quickChip,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}>
                  <View
                    style={[
                      styles.quickIconBox,
                      { backgroundColor: 'transparent' },
                    ]}>
                    <ModuleIcon name="BookOpen" size={30} color={colors.modules.formulas.accent} />
                  </View>
                  <View style={styles.quickChipTextWrap}>
                    <Text style={[styles.quickChipNum, { color: colors.textMuted }]}>M04</Text>
                    <Text style={[styles.quickChipLabel, { color: colors.text }]} numberOfLines={1}>
                      Formula Reference
                    </Text>
                  </View>
                </AnimatedPressable>
              </ScrollView>
            </View>
          </EnterItem>

          {/* Ask with ChatGPT Shortcut */}
          <EnterItem index={3}>
            <View style={styles.section}>
              <SectionHeader title="Ask with ChatGPT" />
              <AnimatedPressable
                onPress={handleOpenAssistant}
                pressedScale={0.985}
                accessibilityRole="button"
                accessibilityLabel="Ask with ChatGPT in web browser"
                style={[
                  styles.chatgptCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}>
                <View style={[styles.chatgptIcon, { backgroundColor: 'transparent' }]}>
                  <OmniIcon
                    kind="assistant-spark"
                    size={42}
                    accentColor="#10B981"
                    secondaryColor="#12D9FF"
                  />
                </View>
                <View style={styles.chatgptBody}>
                  <View style={styles.chatgptTitleRow}>
                    <Text style={[styles.chatgptTitle, { color: colors.text }]}>
                      Ask with ChatGPT
                    </Text>
                    <View style={[styles.optionalBadge, { backgroundColor: colors.backgroundElement }]}>
                      <Zap size={10} color={colors.textSecondary} strokeWidth={2.2} />
                      <Text style={[styles.optionalText, { color: colors.textSecondary }]}>
                        Web Browser
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.chatgptSubtitle, { color: colors.textSecondary }]}>
                    Opens chatgpt.com externally
                  </Text>
                </View>
                <ArrowUpRight size={18} color={colors.textMuted} strokeWidth={2.2} />
              </AnimatedPressable>
            </View>
          </EnterItem>
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 12,
  },
  moduleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  moduleGridItem: {
    flexBasis: '47%',
    flexGrow: 1,
  },
  moduleStack: {
    flexDirection: 'column',
  },
  stackList: {
    gap: 10,
  },
  quickAccessRow: {
    gap: 10,
    paddingRight: Spacing.two,
  },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Radius.lg,
    borderWidth: 1,
    minWidth: 158,
    maxWidth: 210,
  },
  quickIconBox: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickChipTextWrap: {
    flex: 1,
    gap: 1,
  },
  quickChipNum: {
    fontSize: 10.5,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  quickChipLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  fallbackFavCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 13,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  fallbackFavTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  favIconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favBody: {
    flex: 1,
    gap: 2,
  },
  favMeta: {
    fontSize: 12,
  },
  chatgptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  chatgptIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatgptBody: {
    flex: 1,
    gap: 3,
  },
  chatgptTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  chatgptTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  optionalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  optionalText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  chatgptSubtitle: {
    fontSize: 12.5,
    lineHeight: 17,
  },
});
