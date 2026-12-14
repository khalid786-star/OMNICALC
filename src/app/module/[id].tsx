import { useLocalSearchParams, useRouter } from 'expo-router';
import { Layers } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { FormulaLibraryView } from '@/components/formulas/formula-library-view';
import { BackChip } from '@/components/ui/back-chip';
import { CategoryCard } from '@/components/ui/category-card';
import { EmptyStateCard } from '@/components/ui/empty-state-card';
import { EnterItem } from '@/components/ui/enter-item';
import { FavouriteButton } from '@/components/ui/favourite-button';
import { ModuleIcon } from '@/components/ui/icon-mapper';
import { ScreenContainer } from '@/components/ui/screen-container';
import { SectionHeader } from '@/components/ui/section-header';
import {
  getCategoriesForModule,
  getModuleById,
} from '@/constants/catalog';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { resolveRouteParam } from '@/utils/route-params';

export default function ModuleDetailScreen() {
  const params = useLocalSearchParams<{ id?: string | string[]; categoryId?: string | string[] }>();
  const id = resolveRouteParam(params.id);
  const categoryId = resolveRouteParam(params.categoryId) || undefined;
  const router = useRouter();
  const { colors, recordCategoryVisit } = useAppContext();

  const moduleItem = getModuleById(id);

  const categories = useMemo(() => {
    if (!moduleItem) return [];
    return getCategoriesForModule(moduleItem.id);
  }, [moduleItem]);

  if (!moduleItem) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        <BackChip label="Back" />
        <EmptyStateCard
          icon={Layers}
          title="Module not found"
          description="The requested OMNICALC module could not be found."
          actionLabel="Return Home"
          onActionPress={() => router.replace('/')}
        />
      </ScreenContainer>
    );
  }

  const palette = colors.modules[moduleItem.accentKey];

  const openCategory = (categoryId: string) => {
    recordCategoryVisit(categoryId);
    router.push({ pathname: '/category/[id]', params: { id: categoryId } });
  };

  const moduleHeader = (
    <View style={styles.headerGroup}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <BackChip label="Back" />

        <View style={styles.topRightActions}>
          <View style={[styles.moduleOrderPill, { backgroundColor: palette.soft }]}>
            <Text style={[styles.moduleOrderText, { color: palette.accent }]}>
              {`MODULE 0${moduleItem.order}`}
            </Text>
          </View>
          <FavouriteButton
            variant="pill"
            item={{
              itemId: moduleItem.id,
              itemType: 'module',
              title: moduleItem.title,
              subtitle: moduleItem.subtitle,
              moduleId: moduleItem.id,
            }}
          />
        </View>
      </View>

      {/* Compact Module Header matching Reference 1 */}
      <EnterItem index={0}>
        <View
          style={[
            styles.heroCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <View style={styles.heroHeaderRow}>
            <View style={styles.heroTextCol}>
              <Text style={[styles.heroTitle, { color: colors.text }]}>{moduleItem.title}</Text>
              <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]} numberOfLines={2}>
                {moduleItem.subtitle}
              </Text>
            </View>
            <View
              style={[
                styles.heroIcon,
                {
                  backgroundColor: palette.soft,
                },
              ]}>
              <ModuleIcon name={moduleItem.iconName} size={44} color={palette.accent} />
            </View>
          </View>
        </View>
      </EnterItem>
    </View>
  );

  if (moduleItem.isFormulaLibrary) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']} scrollable={false} bottomPadding={0}>
        <FormulaLibraryView initialCategoryId={categoryId} headerPrefix={moduleHeader} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      {moduleHeader}
      <View style={styles.section}>
        <SectionHeader title="Categories" badgeText={`${categories.length}`} />
        <View style={styles.list}>
          {categories.map((cat, idx) => (
            <EnterItem key={cat.id} index={idx}>
              <CategoryCard
                category={cat}
                showModuleTag={false}
                onPress={() => openCategory(cat.id)}
              />
            </EnterItem>
          ))}
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerGroup: {
    gap: Spacing.three,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
    fontWeight: '700',
  },
  moduleOrderPill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  moduleOrderText: {
    fontSize: 11.5,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
  heroCard: {
    padding: 14,
    borderRadius: Radius.xl,
    borderWidth: 1,
  },
  heroHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroTextCol: {
    flex: 1,
    gap: 2,
  },
  heroIcon: {
    width: 58,
    height: 58,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  section: {
    gap: 12,
  },
  list: {
    gap: 10,
  },
});
