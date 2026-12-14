import { ArrowLeft } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { Radius } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { useGuardedBack } from '@/hooks/use-guarded-back';

interface BackChipProps {
  label?: string;
  onPress?: () => void;
}

export function BackChip({ label = 'Back', onPress }: BackChipProps) {
  const { colors } = useAppContext();
  const goBack = useGuardedBack();

  return (
    <AnimatedPressable
      onPress={onPress ?? goBack}
      soundEvent="backTap"
      haptic="light"
      pressedScale={0.97}
      pressedOpacity={0.82}
      accessibilityRole="button"
      accessibilityLabel={label === 'Back' ? 'Go back' : `Go back to ${label}`}
      style={[
        styles.chip,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}>
      <ArrowLeft size={18} color={colors.text} strokeWidth={2.2} />
      <Text style={[styles.label, { color: colors.text }]} numberOfLines={1}>
        {label}
      </Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
    maxWidth: '72%',
  },
  label: {
    fontSize: 13.5,
    fontWeight: '700',
    flexShrink: 1,
  },
});
