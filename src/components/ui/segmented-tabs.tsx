import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { MOTION_EASING, MOTION_TIMING, useMotionEnabled } from '@/constants/motion';
import { Radius } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';

interface SegmentedTab<T extends string> {
  id: T;
  label: string;
}

interface SegmentedTabsProps<T extends string> {
  tabs: readonly SegmentedTab<T>[];
  value: T;
  onChange: (id: T) => void;
}

export function SegmentedTabs<T extends string>({
  tabs,
  value,
  onChange,
}: SegmentedTabsProps<T>) {
  const { colors } = useAppContext();
  const motionEnabled = useMotionEnabled();
  const [width, setWidth] = useState(0);
  const index = Math.max(
    0,
    tabs.findIndex((tab) => tab.id === value)
  );
  const segment = width > 0 ? width / tabs.length : 0;
  const offset = useSharedValue(0);

  React.useEffect(() => {
    const next = segment * index;
    offset.value = motionEnabled
      ? withTiming(next, { duration: MOTION_TIMING.tabMs, easing: MOTION_EASING })
      : next;
  }, [index, motionEnabled, offset, segment]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value }],
  }));

  return (
    <View
      accessibilityRole="tablist"
      onLayout={(event) => setWidth(event.nativeEvent.layout.width - 8)}
      style={[
        styles.wrap,
        { backgroundColor: colors.backgroundElement, borderColor: colors.border },
      ]}>
      {segment > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.indicator,
            { width: segment, backgroundColor: colors.primary },
            indicatorStyle,
          ]}
        />
      ) : null}
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <AnimatedPressable
            key={tab.id}
            onPress={() => onChange(tab.id)}
            soundEvent="toggle"
            haptic="selection"
            pressedScale={0.98}
            pressedOpacity={0.9}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={styles.tab}>
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                { color: active ? colors.primaryText : colors.textSecondary },
              ]}>
              {tab.label}
            </Text>
          </AnimatedPressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: 4,
    position: 'relative',
    minHeight: 44,
  },
  indicator: {
    position: 'absolute',
    left: 4,
    top: 4,
    bottom: 4,
    borderRadius: Radius.md,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    zIndex: 1,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    textAlign: 'center',
  },
});
