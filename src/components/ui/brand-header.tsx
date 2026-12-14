import { Image } from 'expo-image';
import { Moon, Sun } from 'lucide-react-native';
import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { OmniIcon } from '@/components/ui/omni-icon';

import { APP_BRAND } from '@/constants/catalog';
import { Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { shareInstalledOmnicalcApk } from '@/services/apk-share-service';

export const BrandHeader = React.memo(function BrandHeader() {
  const { colors, colorScheme, setThemePreference, triggerFeedback } = useAppContext();

  const handleQuickToggleTheme = React.useCallback(() => {
    setThemePreference(colorScheme === 'dark' ? 'light' : 'dark');
  }, [colorScheme, setThemePreference]);

  const handleShareApk = React.useCallback(async () => {
    const outcome = await shareInstalledOmnicalcApk();
    if (outcome.ok) {
      triggerFeedback('success', 'success');
      return;
    }
    triggerFeedback('warning', 'warning');
    Alert.alert('Share OMNICALC APK', outcome.message);
  }, [triggerFeedback]);

  return (
    <View style={styles.container}>
      <View style={styles.brandRow}>
        <View style={styles.logoFrame}>
          <Image
            source={require('@/assets/images/omnicalc-icon.png')}
            style={styles.logoImage}
            contentFit="contain"
            cachePolicy="memory-disk"
            accessibilityLabel="OMNICALC app icon"
          />
        </View>
        <View style={styles.titleBlock}>
          <Text style={[styles.brandName, { color: colors.text }]}>{APP_BRAND.name}</Text>
          <Text style={[styles.tagline, { color: colors.textSecondary }]}>
            {APP_BRAND.tagline}
          </Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <AnimatedPressable
          onPress={() => {
            void handleShareApk();
          }}
          pressedScale={0.92}
          accessibilityRole="button"
          accessibilityLabel="Share OMNICALC APK"
          style={[
            styles.themeButton,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}>
          <OmniIcon
            kind="nav-share-apk"
            size={22}
            framed={false}
            accentColor={colors.primary}
            secondaryColor={colors.textSecondary}
          />
        </AnimatedPressable>

        <AnimatedPressable
          onPress={handleQuickToggleTheme}
          pressedScale={0.92}
          accessibilityRole="button"
          accessibilityLabel={`Switch to ${colorScheme === 'dark' ? 'light' : 'dark'} mode`}
          style={[
            styles.themeButton,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}>
          {colorScheme === 'dark' ? (
            <Sun size={18} color={colors.warning} strokeWidth={2} />
          ) : (
            <Moon size={18} color={colors.textSecondary} strokeWidth={2} />
          )}
        </AnimatedPressable>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoFrame: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 48,
    height: 48,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  brandName: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  tagline: {
    fontSize: 13,
    fontWeight: '500',
  },
  themeButton: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
