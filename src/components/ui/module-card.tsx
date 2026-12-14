import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { FavouriteButton } from '@/components/ui/favourite-button';
import { ModuleIcon } from '@/components/ui/icon-mapper';
import { getCategoriesForModule, type MainModule, type ModuleId } from '@/constants/catalog';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface ModuleCardProps {
  module: MainModule;
  onPress?: () => void;
  onPressModule?: (moduleId: ModuleId) => void;
  compact?: boolean;
  style?: ViewStyle;
}

export const ModuleCard = React.memo(function ModuleCard({
  module,
  onPress,
  onPressModule,
  compact = false,
  style,
}: ModuleCardProps) {
  const handlePress = React.useCallback(() => {
    if (onPressModule) {
      onPressModule(module.id);
    } else {
      onPress?.();
    }
  }, [module.id, onPress, onPressModule]);
  const colors = useTheme();
  const palette = colors.modules[module.accentKey];
  const categoryCount = getCategoriesForModule(module.id).length;
  const countLabel = module.isFormulaLibrary
    ? `Covers ${categoryCount} Categories`
    : `${categoryCount} Categories`;

  if (compact) {
    const gradId = `modGrad-${module.id}`;
    return (
      <AnimatedPressable
        onPress={handlePress}
        soundEvent="moduleTap"
        haptic="medium"
        pressedScale={0.975}
        pressedOpacity={0.92}
        accessibilityRole="button"
        accessibilityLabel={`${module.title}. ${countLabel}`}
        style={[
          styles.card,
          styles.cardCompact,
          {
            backgroundColor: palette.gradientEnd,
            borderColor: 'rgba(255, 255, 255, 0.16)',
          },
          style,
        ]}>
        <Svg
          pointerEvents="none"
          width="100%"
          height="100%"
          preserveAspectRatio="none"
          style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor={palette.gradientStart} stopOpacity="1" />
              <Stop offset="100%" stopColor={palette.gradientEnd} stopOpacity="1" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${gradId})`} />
        </Svg>

        <View style={styles.topRow}>
          <View style={styles.iconBoxGlass}>
            <ModuleIcon name={module.iconName} size={46} color="#FFFFFF" />
          </View>
          <View style={styles.topRight}>
            <View style={styles.orderBadgeGlass}>
              <Text style={styles.orderTextGlass}>{`M0${module.order}`}</Text>
            </View>
            <FavouriteButton
              item={{
                itemId: module.id,
                itemType: 'module',
                title: module.title,
                subtitle: module.subtitle,
                moduleId: module.id,
              }}
              size={14}
            />
          </View>
        </View>

        <View style={styles.body}>
          <Text style={[styles.title, styles.titleCompact, styles.titleWhite]} numberOfLines={2}>
            {module.title}
          </Text>
          <Text style={styles.subtitleWhite} numberOfLines={1}>
            {module.subtitle}
          </Text>
        </View>

        <View style={styles.footer}>
          <View style={styles.countPillGlass}>
            <Text style={styles.countTextWhite}>{countLabel}</Text>
          </View>
          <ChevronRight size={16} color="rgba(255,255,255,0.9)" strokeWidth={2.4} />
        </View>
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedPressable
      onPress={handlePress}
      soundEvent="moduleTap"
      haptic="medium"
      pressedScale={0.985}
      pressedOpacity={0.9}
      accessibilityRole="button"
      accessibilityLabel={`${module.title}. ${countLabel}`}
      style={[
        styles.card,
        styles.cardFull,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
        style,
      ]}>
      <View style={styles.topRow}>
        <View style={[styles.iconBox, { backgroundColor: 'transparent' }]}>
          <ModuleIcon name={module.iconName} size={44} color={palette.accent} />
        </View>
        <View style={styles.topRight}>
          <View style={[styles.orderBadge, { backgroundColor: colors.backgroundElement }]}>
            <Text style={[styles.orderText, { color: colors.textSecondary }]}>
              {`M0${module.order}`}
            </Text>
          </View>
          <FavouriteButton
            item={{
              itemId: module.id,
              itemType: 'module',
              title: module.title,
              subtitle: module.subtitle,
              moduleId: module.id,
            }}
            size={15}
          />
        </View>
      </View>

      <View style={styles.body}>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
          {module.title}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
          {module.description}
        </Text>
      </View>

      <View style={styles.footer}>
        <View style={[styles.countPill, { backgroundColor: palette.soft }]}>
          <Text style={[styles.countText, { color: palette.accent }]}>{countLabel}</Text>
        </View>
        <ChevronRight size={16} color={colors.textMuted} strokeWidth={2.2} />
      </View>
    </AnimatedPressable>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    justifyContent: 'space-between',
    gap: 11,
    overflow: 'hidden',
  },
  cardCompact: {
    padding: 14,
    minHeight: 168,
  },
  cardFull: {
    padding: Spacing.three,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.one,
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxGlass: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  orderBadgeGlass: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(15, 23, 42, 0.28)',
  },
  orderText: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  orderTextGlass: {
    fontSize: 10.5,
    fontWeight: '700',
    fontFamily: Fonts.mono,
    color: 'rgba(255, 255, 255, 0.92)',
  },
  body: {
    gap: 4,
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 21,
  },
  titleCompact: {
    fontSize: 15,
    lineHeight: 19.5,
  },
  titleWhite: {
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  subtitleWhite: {
    fontSize: 11.5,
    lineHeight: 15.5,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.one,
  },
  countPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  countPillGlass: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(15, 23, 42, 0.26)',
  },
  countText: {
    fontSize: 11,
    fontWeight: '700',
  },
  countTextWhite: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
