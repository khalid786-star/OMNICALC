import { Calculator } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { Radius } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';

interface CalculateButtonProps {
  onPress: () => void;
  label?: string;
}

/** Press feedback only. The calculation runs immediately inside onPress. */
export function CalculateButton({ onPress, label = 'Calculate' }: CalculateButtonProps) {
  const { colors, accentColor, colorScheme, triggerFeedback } = useAppContext();
  const useReferenceGradient = colorScheme === 'dark' && accentColor === 'blue';
  const labelColor = useReferenceGradient ? '#FFFFFF' : colors.primaryText;

  return (
    <AnimatedPressable
      onPress={() => {
        triggerFeedback('equals', 'medium');
        onPress();
      }}
      soundEvent="none"
      haptic="none"
      pressedScale={0.975}
      pressedOpacity={0.92}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.button,
        {
          backgroundColor: useReferenceGradient ? '#087BFF' : colors.primary,
        },
      ]}>
      {useReferenceGradient ? (
        <Svg
          pointerEvents="none"
          width="100%"
          height="100%"
          preserveAspectRatio="none"
          style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="calcBtnGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#12D9FF" />
              <Stop offset="55%" stopColor="#087BFF" />
              <Stop offset="100%" stopColor="#2563EB" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#calcBtnGrad)" />
        </Svg>
      ) : null}
      <View style={styles.content}>
        <Calculator size={17} color={labelColor} strokeWidth={2.3} />
        <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 14,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
