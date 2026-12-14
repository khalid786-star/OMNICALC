import { useRouter } from 'expo-router';
import { Laptop, Moon, Palette, Sun, Type } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  SettingsNavRow,
  SettingsRadioRow,
  SettingsSection,
  SettingsSubpageHeader,
} from '@/components/settings/settings-ui';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TactilePressable as Pressable } from '@/components/ui/tactile-pressable';
import { ACCENT_PRESETS, Radius } from '@/constants/theme';
import {
  useAppContext,
  type TextSizePreference,
  type ThemePreference,
} from '@/context/app-context';

const THEME_OPTIONS: {
  id: ThemePreference;
  label: string;
  description: string;
  icon: typeof Sun;
}[] = [
  {
    id: 'system',
    label: 'System Default',
    description: 'Automatically match your Android device appearance',
    icon: Laptop,
  },
  {
    id: 'light',
    label: 'Light Mode',
    description: 'High-contrast daylight slate surface',
    icon: Sun,
  },
  {
    id: 'dark',
    label: 'Dark Mode',
    description: 'Low-glare obsidian scientific surface',
    icon: Moon,
  },
];

const TEXT_SIZES: { id: TextSizePreference; label: string }[] = [
  { id: 'small', label: 'Small' },
  { id: 'medium', label: 'Medium' },
  { id: 'large', label: 'Large' },
];

export default function AppearanceSettingsScreen() {
  const router = useRouter();
  const {
    colors,
    colorScheme,
    themePreference,
    setThemePreference,
    accentColor,
    customAccentHex,
    textSize,
    setTextSize,
  } = useAppContext();

  const activeAccentLabel =
    accentColor === 'custom' ? `Custom (${customAccentHex})` : ACCENT_PRESETS[accentColor].label;

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <SettingsSubpageHeader
        icon={Sun}
        title="Appearance & Themes"
        subtitle={`Currently rendering ${colorScheme === 'dark' ? 'Dark' : 'Light'} mode`}
        colors={colors}
      />

      <SettingsSection label="Theme Mode" colors={colors}>
        {THEME_OPTIONS.map((option, index) => (
          <SettingsRadioRow
            key={option.id}
            icon={option.icon}
            title={option.label}
            description={option.description}
            selected={themePreference === option.id}
            onPress={() => setThemePreference(option.id)}
            colors={colors}
            isLast={index === THEME_OPTIONS.length - 1}
          />
        ))}
      </SettingsSection>

      <SettingsSection label="Typography" colors={colors}>
        <View style={styles.block}>
          <View style={styles.labelRow}>
            <Type size={16} color={colors.primary} strokeWidth={2} />
            <Text style={[styles.blockTitle, { color: colors.text }]}>Text Size</Text>
          </View>
          <View style={styles.chipRow}>
            {TEXT_SIZES.map((sz) => {
              const active = textSize === sz.id;
              return (
                <Pressable
                  key={sz.id}
                  onPress={() => setTextSize(sz.id)}
                  style={[
                    styles.choiceChip,
                    {
                      backgroundColor: active ? colors.primary : colors.backgroundElement,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.choiceChipText,
                      { color: active ? colors.primaryText : colors.textSecondary },
                    ]}>
                    {sz.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </SettingsSection>

      <SettingsSection label="Theme Colour" colors={colors}>
        <SettingsNavRow
          icon={Palette}
          title="Accent Colour"
          description="Choose a preset theme colour or custom HEX value"
          valueText={activeAccentLabel}
          valueSwatchColor={colors.primary}
          onPress={() => router.push('/settings/accent-color')}
          colors={colors}
          isLast
        />
      </SettingsSection>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  block: {
    padding: 14,
    gap: 10,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  blockTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choiceChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  choiceChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
});
