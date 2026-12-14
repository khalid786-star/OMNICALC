import { Calculator, Compass } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  SettingsRadioRow,
  SettingsSection,
  SettingsSubpageHeader,
} from '@/components/settings/settings-ui';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Fonts } from '@/constants/theme';
import { type DefaultCalculatorMode, useAppContext } from '@/context/app-context';
import type { AngleMode } from '@/engines/calculator-engine';

const ANGLE_MODES: {
  id: AngleMode;
  label: string;
  description: string;
}[] = [
  {
    id: 'DEG',
    label: 'Degrees (DEG)',
    description: 'Full circle = 360°. Ideal for everyday geometry, civil, and school problems.',
  },
  {
    id: 'RAD',
    label: 'Radians (RAD)',
    description: 'Full circle = 2π rad. Standard in calculus, physics, and engineering waveforms.',
  },
];

const CALCULATOR_MODES: {
  id: DefaultCalculatorMode;
  label: string;
  description: string;
}[] = [
  {
    id: 'scientific',
    label: 'Scientific Mode',
    description: 'Opens with trigonometry, logarithms, roots, and memory keys.',
  },
  {
    id: 'basic',
    label: 'Basic Arithmetic Mode',
    description: 'Opens with a clean standard keypad for quick everyday math.',
  },
];

export default function AngleModeSettingsScreen() {
  const { colors, angleMode, setAngleMode, defaultCalculatorMode, setDefaultCalculatorMode } =
    useAppContext();

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <SettingsSubpageHeader
        icon={Compass}
        title="Calculator & Angle Mode"
        subtitle="Configure default keypad layout and trigonometric angle units (DEG / RAD)"
        colors={colors}
      />

      <SettingsSection label="Default Calculator Mode" colors={colors}>
        {CALCULATOR_MODES.map((mode, index) => (
          <SettingsRadioRow
            key={mode.id}
            icon={Calculator}
            title={mode.label}
            description={mode.description}
            selected={defaultCalculatorMode === mode.id}
            onPress={() => setDefaultCalculatorMode(mode.id)}
            colors={colors}
            isLast={index === CALCULATOR_MODES.length - 1}
          />
        ))}
      </SettingsSection>

      <SettingsSection label="Angle Unit" colors={colors}>
        {ANGLE_MODES.map((mode, index) => (
          <SettingsRadioRow
            key={mode.id}
            icon={Compass}
            title={mode.label}
            description={mode.description}
            selected={angleMode === mode.id}
            onPress={() => setAngleMode(mode.id)}
            colors={colors}
            isLast={index === ANGLE_MODES.length - 1}
          />
        ))}
      </SettingsSection>

      <SettingsSection label="Quick Reference" colors={colors}>
        <View style={styles.refBox}>
          <Text style={[styles.refLine, { color: colors.text }]}>
            In <Text style={{ fontWeight: '800', color: colors.primary }}>DEG</Text>: sin(30°) = 0.5 • cos(180°) = −1
          </Text>
          <Text style={[styles.refLine, { color: colors.text }]}>
            In <Text style={{ fontWeight: '800', color: colors.primary }}>RAD</Text>: sin(π / 6) = 0.5 • cos(π) = −1
          </Text>
          <Text style={[styles.refNote, { color: colors.textSecondary }]}>
            You can also toggle DEG/RAD quickly inside the Scientific Calculator toolbar without leaving your calculation.
          </Text>
        </View>
      </SettingsSection>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  refBox: {
    padding: 14,
    gap: 8,
  },
  refLine: {
    fontSize: 13,
    fontFamily: Fonts.mono,
  },
  refNote: {
    fontSize: 12.2,
    lineHeight: 17.5,
  },
});
