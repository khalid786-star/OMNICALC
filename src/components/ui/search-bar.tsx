import { Search, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { MOTION_EASING, MOTION_TIMING, useMotionEnabled } from '@/constants/motion';
import { Radius, Spacing } from '@/constants/theme';
import { useOptionalAppContext } from '@/context/app-context';
import { useTheme } from '@/hooks/use-theme';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export const SearchBar = React.memo(function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search 16 categories, formulas, or modules...',
}: SearchBarProps) {
  const colors = useTheme();
  const app = useOptionalAppContext();
  const motionEnabled = useMotionEnabled();
  const [focused, setFocused] = useState(false);
  const focusProgress = useSharedValue(focused || value.length > 0 ? 1 : 0);

  useEffect(() => {
    const target = focused || value.length > 0 ? 1 : 0;
    focusProgress.value = motionEnabled
      ? withTiming(target, { duration: MOTION_TIMING.quickMs, easing: MOTION_EASING })
      : target;
  }, [focusProgress, focused, motionEnabled, value.length]);

  const containerAnimStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(focusProgress.value, [0, 1], [colors.border, colors.primary]),
    transform: [{ scale: 1 + focusProgress.value * 0.01 }],
  }));

  return (
    <Animated.View
      style={[
        styles.container,
        { backgroundColor: colors.surface },
        containerAnimStyle,
      ]}>
      <Search
        size={18}
        color={focused ? colors.primary : colors.textMuted}
        strokeWidth={2}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={() => {
          setFocused(true);
          app?.triggerFeedback('navigationTap', 'light');
        }}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, { color: colors.text }]}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="never"
      />
      {value.length > 0 && (
        <AnimatedPressable
          onPress={() => onChangeText('')}
          hitSlop={8}
          pressedScale={0.88}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          style={[
            styles.clearButton,
            { backgroundColor: colors.backgroundElement },
          ]}>
          <X size={14} color={colors.textSecondary} strokeWidth={2.2} />
        </AnimatedPressable>
      )}
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    minHeight: 48,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    fontSize: 14,
    paddingVertical: Spacing.two,
  },
  clearButton: {
    width: 24,
    height: 24,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
