import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronRight, Layers } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { CategoryCalculatorRenderer } from '@/components/calculators/category-calculator-renderer';
import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { BackChip } from '@/components/ui/back-chip';
import { EmptyStateCard } from '@/components/ui/empty-state-card';
import { EnterItem } from '@/components/ui/enter-item';
import { FavouriteButton } from '@/components/ui/favourite-button';
import { CategoryIcon, ModuleIcon } from '@/components/ui/icon-mapper';
import { OmniIcon } from '@/components/ui/omni-icon';
import { ScreenContainer } from '@/components/ui/screen-container';
import { SectionHeader } from '@/components/ui/section-header';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import {
  formatCategoryNumber,
  getCategoryById,
  getModuleById,
} from '@/constants/catalog';
import { getChildSubmodulesForCategory } from '@/constants/hierarchy';
import { getCategoryIconSpec, getIconColorsForKind } from '@/constants/icon-registry';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { resolveRouteParam } from '@/utils/route-params';

export default function CategoryDetailScreen() {
  const params = useLocalSearchParams<{ id?: string | string[]; mode?: string | string[] }>();
  const id = resolveRouteParam(params.id);
  const routeMode = resolveRouteParam(params.mode);
  const router = useRouter();
  const { colors, colorScheme, recentCalculators } = useAppContext();

  const category = getCategoryById(id);
  const childSubmodules = getChildSubmodulesForCategory(id);
  const matchedTopic = recentCalculators.find((r) => r.categoryId === id && r.topicId);
  const activeTopicId = matchedTopic?.topicId ?? childSubmodules[0]?.id ?? null;

  const [viewMode, setViewMode] = useState<'topics' | 'workspace'>(
    routeMode === 'workspace' ? 'workspace' : 'topics'
  );

  if (!category) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        <BackChip label="Back" />

        <EmptyStateCard
          icon={Layers}
          title="Category not found"
          description="The requested calculator category could not be located."
          actionLabel="Return Home"
          onActionPress={() => router.replace('/')}
        />
      </ScreenContainer>
    );
  }

  const parentModule = getModuleById(category.moduleId);

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <BackChip label={parentModule?.shortTitle ?? 'Back'} />

        <FavouriteButton
          variant="pill"
          item={{
            itemId: category.id,
            itemType: 'category',
            title: category.name,
            subtitle: parentModule?.title ?? null,
            moduleId: category.moduleId,
            categoryId: category.id,
          }}
        />
      </View>

      {/* Category Banner matching Reference Image 1 */}
      <EnterItem index={0}>
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.primary,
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
                <LinearGradient id="catBannerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#14326B" stopOpacity="0.95" />
                  <Stop offset="60%" stopColor="#0E1E4A" stopOpacity="0.96" />
                  <Stop offset="100%" stopColor="#261C5E" stopOpacity="0.92" />
                </LinearGradient>
              </Defs>
              <Rect x="0" y="0" width="100%" height="100%" fill="url(#catBannerGrad)" />
            </Svg>
          ) : null}
          <View style={styles.heroHeaderRow}>
            <View
              style={[
                styles.heroIcon,
                {
                  backgroundColor: `${getCategoryIconSpec(category.iconName).energyColor}1E`,
                },
              ]}>
              <CategoryIcon
                name={category.iconName}
                size={46}
                color={getCategoryIconSpec(category.iconName).glowColor}
              />
            </View>
            <View style={styles.heroTextCol}>
              <Text style={[styles.heroTitle, { color: colors.text }]} numberOfLines={1}>
                {category.name}
              </Text>
              <Text style={[styles.heroDesc, { color: colors.textSecondary }]} numberOfLines={2}>
                {category.description}
              </Text>
            </View>
            <View style={[styles.categoryNumBadge, { backgroundColor: colors.primarySoft }]}>
              <Text style={[styles.categoryNumText, { color: colors.primary }]}>
                {`#${formatCategoryNumber(category.number)}`}
              </Text>
            </View>
          </View>
        </View>
      </EnterItem>

      {/* View Mode Switcher: Hierarchical Topics vs All-in-One Workspace */}
      <SegmentedTabs
        tabs={[
          { id: 'topics', label: `Topics (${childSubmodules.length})` },
          { id: 'workspace', label: 'All-in-One Calculator' },
        ]}
        value={viewMode}
        onChange={setViewMode}
      />

      {viewMode === 'topics' ? (
        <View style={styles.section}>
          <SectionHeader
            title="Select Calculator Topic"
            subtitle="Opens dedicated inputs, formula reference & solved examples"
            badgeText={`${childSubmodules.length}`}
          />

          <View style={styles.childList}>
            {childSubmodules.map((child, idx) => {
              const isHighlighted = child.id === activeTopicId;
              const childIconPalette = getIconColorsForKind(child.iconKind);
              return (
                <EnterItem key={child.id} index={idx}>
                  <AnimatedPressable
                    onPress={() =>
                      router.push({
                        pathname: '/calculator/[categoryId]/[topicId]',
                        params: { categoryId: category.id, topicId: child.id },
                      })
                    }
                    soundEvent="childTopicTap"
                    haptic="light"
                    pressedScale={0.985}
                    pressedOpacity={0.88}
                    accessibilityRole="button"
                    accessibilityLabel={`Open ${child.title}`}
                    style={[
                      styles.childCard,
                      {
                        backgroundColor: isHighlighted
                          ? colorScheme === 'dark'
                            ? '#142C60'
                            : colors.primarySoft
                          : colors.surface,
                        borderColor: isHighlighted ? colors.primary : colors.border,
                        borderWidth: isHighlighted ? 1.5 : 1,
                      },
                    ]}>
                    <View
                      style={[
                        styles.childIconBox,
                        {
                          backgroundColor: `${childIconPalette.accent}18`,
                        },
                      ]}>
                      <OmniIcon
                        kind={child.iconKind}
                        size={38}
                        accentColor={childIconPalette.accent}
                        secondaryColor={childIconPalette.secondary}
                      />
                    </View>

                    <View style={styles.childBody}>
                      <Text style={[styles.childTitle, { color: colors.text }]} numberOfLines={1}>
                        {child.title}
                      </Text>
                      <Text
                        style={[styles.childSubtitle, { color: colors.textSecondary }]}
                        numberOfLines={1}>
                        {child.subtitle}
                      </Text>
                      <Text style={[styles.childFormula, { color: colors.primary }]} numberOfLines={1}>
                        {child.formulaBanner}
                      </Text>
                    </View>

                    <ChevronRight
                      size={17}
                      color={isHighlighted ? colors.primary : colors.textMuted}
                      strokeWidth={2.2}
                    />
                  </AnimatedPressable>
                </EnterItem>
              );
            })}
          </View>
        </View>
      ) : (
        <CategoryCalculatorRenderer categoryId={category.id} categoryName={category.name} />
      )}

      {/* Formula Reference Scope */}
      <View style={styles.section}>
        <SectionHeader
          title="Formula Reference Scope"
          subtitle="Verified reference coverage in Module 4"
          actionLabel="Open Library"
          onActionPress={() =>
            router.push({ pathname: '/module/[id]', params: { id: 'formula-reference' } })
          }
        />

        <View
          style={[
            styles.topicsCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          {category.formulaTopics.map((topic, index) => {
            const isLast = index === category.formulaTopics.length - 1;
            return (
              <View
                key={topic}
                style={[
                  styles.topicRow,
                  !isLast && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                  },
                ]}>
                <ModuleIcon name="BookOpen" size={16} color={colors.modules.formulas.accent} />
                <Text style={[styles.topicLabel, { color: colors.text }]}>{topic}</Text>
              </View>
            );
          })}
        </View>
      </View>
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
  heroCard: {
    padding: 13,
    borderRadius: Radius.xl,
    borderWidth: 1,
  },
  heroHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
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
  categoryNumBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  categoryNumText: {
    fontSize: 11,
    fontWeight: '800',
    fontFamily: Fonts.mono,
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  heroDesc: {
    fontSize: 12.5,
  },
  modeSwitcher: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  modeBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  section: {
    gap: 10,
  },
  childList: {
    gap: 10,
  },
  childCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  childIconBox: {
    width: 50,
    height: 50,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  childBody: {
    flex: 1,
    gap: 2,
  },
  childTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  childSubtitle: {
    fontSize: 12,
  },
  childFormula: {
    fontSize: 11.5,
    fontWeight: '700',
    fontFamily: Fonts.mono,
    marginTop: 1,
  },
  topicsCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  topicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  topicLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
});
