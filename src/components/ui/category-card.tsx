import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { FavouriteButton } from '@/components/ui/favourite-button';
import { CategoryIcon } from '@/components/ui/icon-mapper';
import {
  formatCategoryNumber,
  getModuleById,
  type CalculatorCategory,
} from '@/constants/catalog';
import { getCategoryIconSpec } from '@/constants/icon-registry';
import { Fonts, Radius } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';

interface CategoryCardProps {
  category: CalculatorCategory;
  onPress?: () => void;
  onPressCategory?: (categoryId: string) => void;
  showModuleTag?: boolean;
  showDescription?: boolean;
}

export const CategoryCard = React.memo(function CategoryCard({
  category,
  onPress,
  onPressCategory,
  showModuleTag = true,
  showDescription = true,
}: CategoryCardProps) {
  const handlePress = React.useCallback(() => {
    if (onPressCategory) {
      onPressCategory(category.id);
    } else {
      onPress?.();
    }
  }, [category.id, onPress, onPressCategory]);
  const { colors } = useAppContext();
  const parentModule = getModuleById(category.moduleId);
  const accentPalette = parentModule
    ? colors.modules[parentModule.accentKey]
    : colors.modules.scientific;
  const iconSpec = getCategoryIconSpec(category.iconName);

  return (
    <AnimatedPressable
      onPress={handlePress}
      soundEvent="submoduleTap"
      haptic="light"
      pressedScale={0.985}
      pressedOpacity={0.9}
      accessibilityRole="button"
      accessibilityLabel={`Category ${category.number}: ${category.name}`}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}>
      <View
        style={[
          styles.iconBox,
          {
            backgroundColor: 'transparent',
          },
        ]}>
        <CategoryIcon name={category.iconName} size={46} color={iconSpec.glowColor} />
      </View>

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <View style={[styles.numberBadge, { backgroundColor: colors.backgroundElement }]}>
            <Text style={[styles.numberText, { color: colors.textSecondary }]}>
              #{formatCategoryNumber(category.number)}
            </Text>
          </View>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {category.name}
          </Text>
        </View>

        {showDescription ? (
          <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={1}>
            {category.description}
          </Text>
        ) : null}

        {showModuleTag && parentModule ? (
          <View style={styles.metaRow}>
            <View style={[styles.modulePill, { backgroundColor: accentPalette.soft }]}>
              <Text style={[styles.modulePillText, { color: accentPalette.accent }]}>
                {parentModule.title}
              </Text>
            </View>
          </View>
        ) : null}
      </View>

      <View style={styles.actions}>
        <FavouriteButton
          item={{
            itemId: category.id,
            itemType: 'category',
            title: category.name,
            subtitle: parentModule?.title ?? null,
            moduleId: category.moduleId,
            categoryId: category.id,
          }}
        />
        <ChevronRight size={17} color={colors.textMuted} strokeWidth={2} />
      </View>
    </AnimatedPressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  numberBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  numberText: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
  },
  description: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  metaRow: {
    flexDirection: 'row',
    marginTop: 2,
  },
  modulePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  modulePillText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
