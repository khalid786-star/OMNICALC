import { Sparkles } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import {
  SettingsSection,
  SettingsSubpageHeader,
  SettingsSwitchRow,
} from '@/components/settings/settings-ui';
import { ScreenContainer } from '@/components/ui/screen-container';
import { useMotionEnabled } from '@/constants/motion';
import { useAppContext } from '@/context/app-context';

export default function AnimationSettingsScreen() {
  const { colors, animationsEnabled, setAnimationsEnabled } = useAppContext();
  const osReducedMotion = useReducedMotion();
  const effectiveMotion = useMotionEnabled();

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <SettingsSubpageHeader
        icon={Sparkles}
        title="Animation Preferences"
        subtitle="Control interface motion, screen transitions, keypad feedback, and launch splash animations"
        colors={colors}
      />

      <SettingsSection label="Motion Controls" colors={colors}>
        <SettingsSwitchRow
          icon={Sparkles}
          title="Interface Animations"
          description="Enable smooth launch reveal, tab transitions, card expands, and button press motion"
          value={animationsEnabled}
          onValueChange={setAnimationsEnabled}
          colors={colors}
          isLast
        />
      </SettingsSection>

      <SettingsSection label="System Accessibility Status" colors={colors}>
        <View style={styles.infoBox}>
          <Text style={[styles.infoRowTitle, { color: colors.text }]}>
            Effective Motion State: {effectiveMotion ? 'Enabled' : 'Reduced / Off'}
          </Text>
          <Text style={[styles.infoRowDesc, { color: colors.textSecondary }]}>
            {osReducedMotion
              ? 'Your device OS Reduce Motion accessibility setting is currently turned ON, so OMNICALC automatically minimizes non-essential motion even if the switch above is enabled.'
              : 'Your device OS Reduce Motion setting is off. Turning Interface Animations off disables splash, card expand, and press transitions immediately.'}
          </Text>
        </View>
      </SettingsSection>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  infoBox: {
    padding: 14,
    gap: 6,
  },
  infoRowTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  infoRowDesc: {
    fontSize: 12.5,
    lineHeight: 18,
  },
});
