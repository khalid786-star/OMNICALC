import { RotateCcw, SlidersHorizontal, Sparkles, Vibrate, Volume2, VolumeX } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  SettingsSection,
  SettingsSubpageHeader,
  SettingsSwitchRow,
  confirmSettingsAction,
} from '@/components/settings/settings-ui';
import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Radius } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import type { SoundEventName } from '@/services/sound-events';

const VOLUME_STEPS = [
  { label: 'Low (35%)', value: 0.35 },
  { label: 'Medium (65%)', value: 0.65 },
  { label: 'Recommended (85%)', value: 0.85 },
  { label: 'Max (100%)', value: 1 },
] as const;

const PREVIEW_SOUNDS: {
  id: SoundEventName;
  label: string;
  subtitle: string;
}[] = [
  { id: 'numberTap', label: 'Key Tap', subtitle: 'Soft click' },
  { id: 'scientificFunctionTap', label: 'Sci Tone', subtitle: 'Precision' },
  { id: 'equals', label: 'Equals', subtitle: 'Confirm' },
  { id: 'moduleTap', label: 'Module', subtitle: 'Card select' },
  { id: 'logoActivation', label: 'Launch', subtitle: 'Electric pulse' },
  { id: 'warning', label: 'Warning', subtitle: 'Alert tone' },
];

export default function HapticsSettingsScreen() {
  const {
    colors,
    hapticFeedback,
    setHapticFeedback,
    soundEnabled,
    setSoundEnabled,
    soundVolume,
    setSoundVolume,
    launchSoundEnabled,
    setLaunchSoundEnabled,
    keypadSoundEnabled,
    setKeypadSoundEnabled,
    navigationSoundEnabled,
    setNavigationSoundEnabled,
    feedbackSoundEnabled,
    setFeedbackSoundEnabled,
    restoreDefaultSoundSettings,
    playSound,
    triggerHaptic,
  } = useAppContext();

  const volumePct = Math.round(soundVolume * 100);

  const handleRestoreDefaults = () => {
    confirmSettingsAction(
      'Restore Default Sound Settings?',
      'Resets Sound Effects, Haptic Feedback, Launch Sound, and Master Volume back to OMNICALC defaults.',
      'Restore Defaults',
      () => {
        restoreDefaultSoundSettings();
      }
    );
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <SettingsSubpageHeader
        icon={Volume2}
        title="Sound & Haptics"
        subtitle="Configure electric touch tones, launch audio, master volume, and tactile haptics"
        colors={colors}
      />

      {/* Core Controls */}
      <SettingsSection label="Sound & Haptics Controls" colors={colors} index={1}>
        <SettingsSwitchRow
          icon={soundEnabled ? Volume2 : VolumeX}
          title="Sound Effects"
          description="Electric clicks, navigation resonance, and calculation confirmation tones (respects device Silent mode)"
          value={soundEnabled}
          onValueChange={setSoundEnabled}
          colors={colors}
        />
        <SettingsSwitchRow
          icon={Sparkles}
          title="Startup Launch Sound"
          description="Synchronized electric activation audio during cold app launch animation"
          value={launchSoundEnabled}
          onValueChange={setLaunchSoundEnabled}
          colors={colors}
        />
        <SettingsSwitchRow
          icon={Vibrate}
          title="Haptic Feedback"
          description="Subtle tactile vibrations on keypad presses, toggles, favourites, and primary actions"
          value={hapticFeedback}
          onValueChange={setHapticFeedback}
          colors={colors}
          isLast
        />
      </SettingsSection>

      {/* Sound Categories */}
      <SettingsSection label="Sound Categories" colors={colors} index={2}>
        <SettingsSwitchRow
          icon={Volume2}
          title="Calculator & Keypad Sounds"
          description="Distinct digital clicks and scientific tones across calculator keys"
          value={keypadSoundEnabled}
          onValueChange={setKeypadSoundEnabled}
          colors={colors}
        />
        <SettingsSwitchRow
          icon={Volume2}
          title="Module & Navigation Sounds"
          description="Module cards, categories, child topics, tabs, modals, and back buttons"
          value={navigationSoundEnabled}
          onValueChange={setNavigationSoundEnabled}
          colors={colors}
        />
        <SettingsSwitchRow
          icon={Sparkles}
          title="Result & Feedback Sounds"
          description="Equals chime, calculation success, copy, favourites, and validation warnings"
          value={feedbackSoundEnabled}
          onValueChange={setFeedbackSoundEnabled}
          colors={colors}
          isLast
        />
      </SettingsSection>

      {/* Master Sound Volume */}
      <SettingsSection label="Master Sound Volume" colors={colors} index={2}>
        <View style={styles.block}>
          <View style={styles.volumeHeader}>
            <View style={styles.volumeTitleRow}>
              <SlidersHorizontal size={16} color={colors.primary} />
              <Text style={[styles.blockTitle, { color: colors.text }]}>
                Volume Level: {volumePct}%
              </Text>
            </View>
            <View style={styles.stepBtns}>
              <AnimatedPressable
                onPress={() => setSoundVolume(Math.max(0, soundVolume - 0.1))}
                soundEvent="toggle"
                haptic="selection"
                pressedScale={0.93}
                accessibilityRole="button"
                accessibilityLabel="Decrease sound volume"
                style={[styles.stepBtn, { backgroundColor: colors.backgroundElement, borderColor: colors.border }]}>
                <Text style={[styles.stepBtnText, { color: colors.text }]}>−</Text>
              </AnimatedPressable>
              <AnimatedPressable
                onPress={() => setSoundVolume(Math.min(1, soundVolume + 0.1))}
                soundEvent="toggle"
                haptic="selection"
                pressedScale={0.93}
                accessibilityRole="button"
                accessibilityLabel="Increase sound volume"
                style={[styles.stepBtn, { backgroundColor: colors.backgroundElement, borderColor: colors.border }]}>
                <Text style={[styles.stepBtnText, { color: colors.text }]}>+</Text>
              </AnimatedPressable>
            </View>
          </View>

          <View style={styles.chipRow}>
            {VOLUME_STEPS.map((preset) => {
              const active = Math.abs(soundVolume - preset.value) < 0.03;
              return (
                <AnimatedPressable
                  key={preset.label}
                  onPress={() => setSoundVolume(preset.value)}
                  soundEvent="toggle"
                  haptic="selection"
                  pressedScale={0.95}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.primary : colors.backgroundElement,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? colors.primaryText : colors.textSecondary },
                    ]}>
                    {preset.label}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </View>
        </View>
      </SettingsSection>

      {/* Sound Previews & Tactile Verification */}
      <SettingsSection label="Sound & Vibration Preview" colors={colors} index={3}>
        <View style={styles.block}>
          <Text style={[styles.previewHint, { color: colors.textSecondary }]}>
            Tap any electric instrument cue below to preview immediately at current volume:
          </Text>
          <View style={styles.previewGrid}>
            {PREVIEW_SOUNDS.map((cue) => (
              <AnimatedPressable
                key={cue.id}
                onPress={() => playSound(cue.id)}
                soundEvent="none"
                haptic="light"
                disabled={!soundEnabled}
                pressedScale={0.95}
                style={[
                  styles.previewTile,
                  {
                    backgroundColor: colors.backgroundElement,
                    borderColor: colors.border,
                    opacity: soundEnabled ? 1 : 0.45,
                  },
                ]}>
                <Volume2 size={14} color={colors.primary} />
                <Text style={[styles.previewLabel, { color: colors.text }]}>{cue.label}</Text>
                <Text style={[styles.previewSub, { color: colors.textMuted }]}>{cue.subtitle}</Text>
              </AnimatedPressable>
            ))}
          </View>

          <AnimatedPressable
            onPress={() => triggerHaptic('medium')}
            soundEvent="none"
            haptic="none"
            disabled={!hapticFeedback}
            pressedScale={0.97}
            style={[
              styles.testButton,
              {
                backgroundColor: hapticFeedback ? colors.primary : colors.backgroundElement,
                opacity: hapticFeedback ? 1 : 0.55,
              },
            ]}>
            <Vibrate
              size={16}
              color={hapticFeedback ? colors.primaryText : colors.textMuted}
            />
            <Text
              style={[
                styles.testButtonText,
                { color: hapticFeedback ? colors.primaryText : colors.textMuted },
              ]}>
              {hapticFeedback ? 'Test Tactile Vibration' : 'Enable Haptic Feedback to Test'}
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            onPress={handleRestoreDefaults}
            soundEvent="toggle"
            haptic="light"
            pressedScale={0.97}
            style={[
              styles.resetButton,
              {
                backgroundColor: colors.backgroundElement,
                borderColor: colors.border,
              },
            ]}>
            <RotateCcw size={15} color={colors.textSecondary} />
            <Text style={[styles.resetButtonText, { color: colors.textSecondary }]}>
              Restore Default Sound Settings
            </Text>
          </AnimatedPressable>
        </View>
      </SettingsSection>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  block: {
    padding: 14,
    gap: 12,
  },
  volumeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  volumeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  blockTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  stepBtns: {
    flexDirection: 'row',
    gap: 6,
  },
  stepBtn: {
    width: 34,
    height: 30,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: {
    fontSize: 16,
    fontWeight: '800',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  previewHint: {
    fontSize: 12.2,
    lineHeight: 17,
  },
  previewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  previewTile: {
    width: '31%',
    minWidth: 92,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    gap: 3,
  },
  previewLabel: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  previewSub: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: Radius.md,
    marginTop: 2,
  },
  testButtonText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 11,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  resetButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
