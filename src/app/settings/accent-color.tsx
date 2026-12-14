import { Check, Palette } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';

import {
  SettingsSection,
  SettingsSubpageHeader,
} from '@/components/settings/settings-ui';
import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TactilePressable as Pressable } from '@/components/ui/tactile-pressable';
import { MOTION_TIMING, useMotionEnabled } from '@/constants/motion';
import {
  ACCENT_PRESETS,
  CUSTOM_SWATCH_PALETTE,
  Fonts,
  PRESET_ACCENT_ORDER,
  Radius,
  deriveCustomAccentTokens,
  getReadableTextOnColor,
  normalizeHexColor,
} from '@/constants/theme';
import { useAppContext } from '@/context/app-context';

export default function AccentColorSettingsScreen() {
  const {
    colors,
    colorScheme,
    accentColor,
    setAccentColor,
    customAccentHex,
    setCustomAccent,
    resetAccentToDefault,
  } = useAppContext();

  const motionEnabled = useMotionEnabled();
  const [customPickerOpen, setCustomPickerOpen] = useState(accentColor === 'custom');
  const [draftHex, setDraftHex] = useState(customAccentHex);
  const [hexError, setHexError] = useState<string | null>(null);

  const openCustomPicker = () => {
    setDraftHex(customAccentHex);
    setHexError(null);
    setCustomPickerOpen(true);
  };

  const handleApplyCustomColor = () => {
    const res = setCustomAccent(draftHex);
    if (!res.ok) {
      setHexError(res.error);
      return;
    }
    setHexError(null);
    setDraftHex(res.hex);
    setCustomPickerOpen(false);
  };

  const handleCancelCustomColor = () => {
    setDraftHex(customAccentHex);
    setHexError(null);
    setCustomPickerOpen(false);
  };

  const handleResetAccent = () => {
    resetAccentToDefault();
    setHexError(null);
    setCustomPickerOpen(false);
  };

  const draftValidation = normalizeHexColor(draftHex);
  const livePreviewTokens = deriveCustomAccentTokens(
    draftValidation.ok ? draftValidation.hex : customAccentHex,
    colorScheme
  );

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <SettingsSubpageHeader
        icon={Palette}
        title="Accent Colour"
        subtitle="Applies globally to buttons, active tabs, switches, highlights, calculators, and Formula Reference"
        colors={colors}
      />

      <SettingsSection label="Preset Accent Colours" colors={colors}>
        <Animated.View
          layout={motionEnabled ? LinearTransition.duration(MOTION_TIMING.cardMs) : undefined}
          style={styles.block}>
          <View style={styles.headerRow}>
            <Text style={[styles.blockTitle, { color: colors.text }]}>
              Active:{' '}
              {accentColor === 'custom'
                ? `Custom (${customAccentHex})`
                : ACCENT_PRESETS[accentColor].label}
            </Text>
            {accentColor !== 'blue' ? (
              <AnimatedPressable
                onPress={handleResetAccent}
                pressedScale={0.95}
                style={[styles.resetBtn, { backgroundColor: colors.backgroundElement }]}>
                <Text style={[styles.resetBtnText, { color: colors.textSecondary }]}>
                  Reset Default
                </Text>
              </AnimatedPressable>
            ) : null}
          </View>

          <View style={styles.chipRow}>
            {PRESET_ACCENT_ORDER.map((key) => {
              const preset = ACCENT_PRESETS[key];
              const swatch = preset[colorScheme].primary;
              const active = accentColor === key;
              return (
                <AnimatedPressable
                  key={key}
                  onPress={() => {
                    setAccentColor(key);
                    setCustomPickerOpen(false);
                    setHexError(null);
                  }}
                  pressedScale={0.95}
                  style={[
                    styles.accentChip,
                    {
                      backgroundColor: active ? colors.primarySoft : colors.backgroundElement,
                      borderColor: active ? swatch : colors.border,
                    },
                  ]}>
                  <View style={[styles.swatchDot, { backgroundColor: swatch }]} />
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? swatch : colors.textSecondary },
                    ]}>
                    {preset.label}
                  </Text>
                </AnimatedPressable>
              );
            })}

            <AnimatedPressable
              onPress={() => {
                if (customPickerOpen) {
                  handleCancelCustomColor();
                } else {
                  openCustomPicker();
                }
              }}
              pressedScale={0.95}
              style={[
                styles.accentChip,
                {
                  backgroundColor:
                    accentColor === 'custom' || customPickerOpen
                      ? colors.primarySoft
                      : colors.backgroundElement,
                  borderColor:
                    accentColor === 'custom' || customPickerOpen ? colors.primary : colors.border,
                },
              ]}>
              <View
                style={[
                  styles.swatchDot,
                  {
                    backgroundColor:
                      accentColor === 'custom' ? colors.primary : customAccentHex,
                  },
                ]}
              />
              <Text
                style={[
                  styles.chipText,
                  {
                    color:
                      accentColor === 'custom' || customPickerOpen
                        ? colors.primary
                        : colors.textSecondary,
                  },
                ]}>
                {accentColor === 'custom' ? `Custom (${customAccentHex})` : 'Custom'}
              </Text>
            </AnimatedPressable>
          </View>

          {customPickerOpen ? (
            <Animated.View
              entering={motionEnabled ? FadeIn.duration(MOTION_TIMING.quickMs) : undefined}
              exiting={motionEnabled ? FadeOut.duration(MOTION_TIMING.quickMs) : undefined}
              style={[
                styles.customPickerPanel,
                { backgroundColor: colors.backgroundElement, borderColor: colors.border },
              ]}>
              <Text style={[styles.pickerHeading, { color: colors.text }]}>
                Pick or Enter Custom HEX Colour
              </Text>

              <View style={styles.swatchGrid}>
                {CUSTOM_SWATCH_PALETTE.map((hex) => {
                  const selectedSwatch =
                    draftValidation.ok && draftValidation.hex === hex.toUpperCase();
                  return (
                    <Pressable
                      key={hex}
                      onPress={() => {
                        setDraftHex(hex);
                        setHexError(null);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`Select swatch ${hex}`}
                      style={[
                        styles.swatchBox,
                        {
                          backgroundColor: hex,
                          borderColor: selectedSwatch ? colors.text : 'transparent',
                          borderWidth: selectedSwatch ? 2.5 : 1,
                        },
                      ]}>
                      {selectedSwatch ? (
                        <Check size={14} color={getReadableTextOnColor(hex)} strokeWidth={3} />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.hexInputRow}>
                <View
                  style={[
                    styles.hexSwatchPreview,
                    {
                      backgroundColor: draftValidation.ok
                        ? draftValidation.hex
                        : colors.backgroundSelected,
                      borderColor: colors.border,
                    },
                  ]}
                />
                <TextInput
                  value={draftHex}
                  onChangeText={(txt) => {
                    setDraftHex(txt);
                    if (hexError) setHexError(null);
                  }}
                  placeholder="#6750A4"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  maxLength={7}
                  style={[
                    styles.hexInput,
                    {
                      color: colors.text,
                      backgroundColor: colors.surface,
                      borderColor: hexError ? colors.warning : colors.border,
                    },
                  ]}
                />
              </View>

              <View
                style={[
                  styles.previewCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}>
                <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>
                  Live Contrast Preview ({colorScheme === 'dark' ? 'Dark' : 'Light'} Mode):
                </Text>
                <View style={styles.previewItemsRow}>
                  <View
                    style={[
                      styles.previewSoftBadge,
                      { backgroundColor: livePreviewTokens.primarySoft },
                    ]}>
                    <Text
                      style={[styles.previewSoftText, { color: livePreviewTokens.primary }]}>
                      Selected Card
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.previewButtonSample,
                      { backgroundColor: livePreviewTokens.primary },
                    ]}>
                    <Text
                      style={[
                        styles.previewButtonText,
                        { color: livePreviewTokens.primaryText },
                      ]}>
                      Primary Button
                    </Text>
                  </View>
                </View>
              </View>

              {hexError ? (
                <Text style={[styles.hexErrorText, { color: colors.warning }]}>{hexError}</Text>
              ) : null}

              <View style={styles.pickerActions}>
                <Pressable
                  onPress={handleApplyCustomColor}
                  style={[
                    styles.pickerPrimaryBtn,
                    { backgroundColor: livePreviewTokens.primary },
                  ]}>
                  <Text
                    style={[
                      styles.pickerPrimaryBtnText,
                      { color: livePreviewTokens.primaryText },
                    ]}>
                    Apply
                  </Text>
                </Pressable>
                <Pressable
                  onPress={handleCancelCustomColor}
                  style={[
                    styles.pickerSecondaryBtn,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}>
                  <Text style={[styles.pickerSecondaryBtnText, { color: colors.text }]}>
                    Cancel
                  </Text>
                </Pressable>
                <Pressable
                  onPress={handleResetAccent}
                  style={[
                    styles.pickerSecondaryBtn,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}>
                  <Text
                    style={[styles.pickerSecondaryBtnText, { color: colors.textSecondary }]}>
                    Reset
                  </Text>
                </Pressable>
              </View>
            </Animated.View>
          ) : null}
        </Animated.View>
      </SettingsSection>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  block: {
    padding: 14,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  blockTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  resetBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  resetBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  accentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  swatchDot: {
    width: 10,
    height: 10,
    borderRadius: Radius.full,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  customPickerPanel: {
    padding: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
    gap: 10,
  },
  pickerHeading: {
    fontSize: 13,
    fontWeight: '700',
  },
  swatchGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  swatchBox: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hexInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  hexSwatchPreview: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  hexInput: {
    flex: 1,
    height: 40,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  previewCard: {
    padding: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
    gap: 6,
  },
  previewLabel: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  previewItemsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  previewSoftBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.md,
  },
  previewSoftText: {
    fontSize: 12,
    fontWeight: '700',
  },
  previewButtonSample: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radius.md,
  },
  previewButtonText: {
    fontSize: 12,
    fontWeight: '700',
  },
  hexErrorText: {
    fontSize: 12,
    fontWeight: '700',
  },
  pickerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  pickerPrimaryBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  pickerPrimaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  pickerSecondaryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  pickerSecondaryBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
});
