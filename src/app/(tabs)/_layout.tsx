import { Image } from 'expo-image';
import { Tabs, usePathname, useRouter } from 'expo-router';
import { Layers } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { OmniIcon } from '@/components/ui/omni-icon';
import { APP_BRAND } from '@/constants/catalog';
import type { OmniIconKind } from '@/constants/icon-registry';
import { MOTION_EASING, MOTION_TIMING, useMotionEnabled } from '@/constants/motion';
import { Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { useTheme } from '@/hooks/use-theme';

function AnimatedTabIcon({
  focused,
  children,
}: {
  focused: boolean;
  children: React.ReactNode;
}) {
  const motionEnabled = useMotionEnabled();
  const scale = useSharedValue(focused ? 1.08 : 1);

  useEffect(() => {
    if (!motionEnabled) {
      scale.value = 1;
      return;
    }
    scale.value = withTiming(focused ? 1.08 : 1, {
      duration: MOTION_TIMING.quickMs,
      easing: MOTION_EASING,
    });
  }, [focused, motionEnabled, scale]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return <Animated.View style={animStyle}>{children}</Animated.View>;
}

export default function TabsLayout() {
  const colors = useTheme();
  const { triggerFeedback } = useAppContext();
  const motionEnabled = useMotionEnabled();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const pathname = usePathname();
  const isDesktopWeb = Platform.OS === 'web' && width >= 960;
  const bottomInset = Math.max(insets.bottom, Platform.OS === 'android' ? 10 : 8);

  const sidebarItems: {
    key: string;
    label: string;
    iconKind: OmniIconKind;
    route: '/(tabs)' | '/(tabs)/explore' | '/(tabs)/history' | '/favourites' | '/(tabs)/settings';
    active: boolean;
  }[] = [
    { key: 'home', label: 'Home', iconKind: 'nav-home', route: '/(tabs)', active: pathname === '/' || pathname === '/index' },
    { key: 'explore', label: 'Explore', iconKind: 'nav-explore', route: '/(tabs)/explore', active: pathname === '/explore' },
    { key: 'history', label: 'History', iconKind: 'nav-history', route: '/(tabs)/history', active: pathname === '/history' },
    { key: 'favourites', label: 'Favourites', iconKind: 'nav-favourites', route: '/favourites', active: pathname === '/favourites' },
    { key: 'settings', label: 'Settings', iconKind: 'nav-settings', route: '/(tabs)/settings', active: pathname === '/settings' },
  ];

  const tabsNode = (
    <Tabs
      screenListeners={{
        tabPress: () => triggerFeedback('navigationTap', 'selection'),
      }}
      screenOptions={{
        headerShown: false,
        animation: motionEnabled ? 'shift' : 'none',
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarHideOnKeyboard: true,
        tabBarStyle: isDesktopWeb
          ? { display: 'none' }
          : {
              backgroundColor: colors.tabBarBackground,
              borderTopColor: colors.tabBarBorder,
              borderTopWidth: StyleSheet.hairlineWidth,
              height: 56 + bottomInset,
              paddingTop: 6,
              paddingBottom: bottomInset,
              elevation: 8,
            },
        tabBarLabelStyle: {
          fontSize: 11.5,
          fontWeight: '600',
          marginTop: 2,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ size, focused }) => (
            <AnimatedTabIcon focused={focused}>
              <OmniIcon
                kind="nav-home"
                size={size}
                accentColor={focused ? '#12D9FF' : colors.tabInactive}
                secondaryColor={focused ? '#087BFF' : colors.tabInactive}
                framed={focused}
              />
            </AnimatedTabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ size, focused }) => (
            <AnimatedTabIcon focused={focused}>
              <OmniIcon
                kind="nav-explore"
                size={size}
                accentColor={focused ? '#12D9FF' : colors.tabInactive}
                secondaryColor={focused ? '#6328E8' : colors.tabInactive}
                framed={focused}
              />
            </AnimatedTabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ size, focused }) => (
            <AnimatedTabIcon focused={focused}>
              <OmniIcon
                kind="nav-history"
                size={size}
                accentColor={focused ? '#38BDF8' : colors.tabInactive}
                secondaryColor={focused ? '#6366F1' : colors.tabInactive}
                framed={focused}
              />
            </AnimatedTabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ size, focused }) => (
            <AnimatedTabIcon focused={focused}>
              <OmniIcon
                kind="nav-settings"
                size={size}
                accentColor={focused ? '#E2E8F0' : colors.tabInactive}
                secondaryColor={focused ? '#38BDF8' : colors.tabInactive}
                framed={focused}
              />
            </AnimatedTabIcon>
          ),
        }}
      />
    </Tabs>
  );

  if (!isDesktopWeb) {
    return tabsNode;
  }

  return (
    <View style={[styles.desktopShell, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.sidebar,
          { backgroundColor: colors.tabBarBackground, borderRightColor: colors.tabBarBorder },
        ]}>
        <View style={styles.sidebarBrand}>
          <Image
            source={require('@/assets/images/omnicalc-icon.png')}
            style={styles.sidebarLogo}
            contentFit="contain"
            cachePolicy="memory-disk"
          />
          <View>
            <Text style={[styles.sidebarTitle, { color: colors.text }]}>{APP_BRAND.name}</Text>
            <Text style={[styles.sidebarTagline, { color: colors.primary }]}>
              {APP_BRAND.tagline}
            </Text>
          </View>
        </View>

        <View style={styles.sidebarNav}>
          {sidebarItems.map((item) => (
              <AnimatedPressable
                key={item.key}
                onPress={() => router.push(item.route)}
                soundEvent="navigationTap"
                haptic="selection"
                pressedScale={0.97}
                style={[
                  styles.sidebarItem,
                  {
                    backgroundColor: item.active ? colors.primarySoft : 'transparent',
                    borderColor: item.active ? colors.primary : 'transparent',
                  },
                ]}>
                <OmniIcon
                  kind={item.iconKind}
                  size={24}
                  accentColor={item.active ? '#12D9FF' : colors.tabInactive}
                  secondaryColor={item.active ? '#087BFF' : colors.tabInactive}
                />
                <Text
                  style={[
                    styles.sidebarItemText,
                    { color: item.active ? colors.text : colors.textSecondary },
                  ]}>
                  {item.label}
                </Text>
              </AnimatedPressable>
            ))}
        </View>

        <View
          style={[
            styles.sidebarFooter,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <Layers size={16} color={colors.success} />
          <View>
            <Text style={[styles.sidebarFooterTitle, { color: colors.text }]}>16 Categories</Text>
            <Text style={[styles.sidebarFooterSub, { color: colors.success }]}>100% Offline</Text>
          </View>
        </View>
      </View>

      <View style={styles.desktopMain}>{tabsNode}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  desktopShell: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 244,
    borderRightWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    justifyContent: 'space-between',
  },
  sidebarBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingBottom: Spacing.three,
  },
  sidebarLogo: {
    width: 38,
    height: 38,
    borderRadius: Radius.sm,
  },
  sidebarTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  sidebarTagline: {
    fontSize: 11,
    fontWeight: '600',
  },
  sidebarNav: {
    flex: 1,
    gap: 6,
  },
  sidebarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  sidebarItemText: {
    fontSize: 14,
    fontWeight: '700',
  },
  sidebarFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  sidebarFooterTitle: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  sidebarFooterSub: {
    fontSize: 11,
    fontWeight: '700',
  },
  desktopMain: {
    flex: 1,
  },
});
