import { Star } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { MOTION_EASING, MOTION_TIMING, useMotionEnabled } from '@/constants/motion';
import { Radius } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import type { AddFavouriteInput } from '@/services/favourites-service';

interface FavouriteButtonProps {
  item: AddFavouriteInput;
  variant?: 'icon' | 'pill';
  size?: number;
  style?: ViewStyle;
}

const AnimatedPressableBase = Animated.createAnimatedComponent(Pressable);

export function FavouriteButton({
  item,
  variant = 'icon',
  size = 16,
  style,
}: FavouriteButtonProps) {
  const { colors, isFavourite, toggleFavourite, triggerFeedback } = useAppContext();
  const motionEnabled = useMotionEnabled();
  const starred = isFavourite(item.itemType, item.itemId);

  const btnScale = useSharedValue(1);
  const starScale = useSharedValue(1);

  const handlePress = () => {
    triggerFeedback('favourite', 'selection');
    if (motionEnabled) {
      btnScale.value = withSequence(
        withTiming(0.92, { duration: MOTION_TIMING.pressInMs, easing: MOTION_EASING }),
        withTiming(1, { duration: MOTION_TIMING.pressOutMs, easing: MOTION_EASING })
      );
      starScale.value = starred
        ? withSequence(
            withTiming(0.86, { duration: 75, easing: MOTION_EASING }),
            withTiming(1, { duration: 110, easing: MOTION_EASING })
          )
        : withSequence(
            withTiming(1.18, { duration: 95, easing: MOTION_EASING }),
            withTiming(1, { duration: 110, easing: MOTION_EASING })
          );
    }
    void toggleFavourite(item);
  };

  const buttonAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: btnScale.value }],
  }));

  const starAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: starScale.value }],
  }));

  if (variant === 'pill') {
    return (
      <AnimatedPressableBase
        onPress={(event) => {
          event.stopPropagation();
          handlePress();
        }}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityState={{ selected: starred }}
        accessibilityLabel={
          starred ? `Remove ${item.title} from favourites` : `Add ${item.title} to favourites`
        }
        style={[
          styles.pill,
          {
            backgroundColor: starred ? colors.starSoft : colors.surface,
            borderColor: starred ? colors.star : colors.border,
          },
          style,
          buttonAnimStyle,
        ]}>
        <Animated.View style={starAnimStyle}>
          <Star
            size={size}
            color={starred ? colors.star : colors.textSecondary}
            fill={starred ? colors.star : 'transparent'}
            strokeWidth={2}
          />
        </Animated.View>
        <Text style={[styles.pillText, { color: starred ? colors.warning : colors.textSecondary }]}>
          {starred ? 'Favourited' : 'Favourite'}
        </Text>
      </AnimatedPressableBase>
    );
  }

  return (
    <AnimatedPressableBase
      onPress={(event) => {
        event.stopPropagation();
        handlePress();
      }}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityState={{ selected: starred }}
      accessibilityLabel={
        starred ? `Remove ${item.title} from favourites` : `Add ${item.title} to favourites`
      }
      style={[
        styles.iconButton,
        {
          backgroundColor: starred ? colors.starSoft : colors.backgroundElement,
        },
        style,
        buttonAnimStyle,
      ]}>
      <Animated.View style={starAnimStyle}>
        <Star
          size={size}
          color={starred ? colors.star : colors.textMuted}
          fill={starred ? colors.star : 'transparent'}
          strokeWidth={2}
        />
      </Animated.View>
    </AnimatedPressableBase>
  );
}

const styles = StyleSheet.create({
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
