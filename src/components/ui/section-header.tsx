import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { TactilePressable } from '@/components/ui/tactile-pressable';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  badgeText?: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

export const SectionHeader = React.memo(function SectionHeader({
  title,
  subtitle,
  badgeText,
  actionLabel,
  onActionPress,
}: SectionHeaderProps) {
  const colors = useTheme();

  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          {badgeText ? (
            <View style={[styles.badge, { backgroundColor: colors.backgroundElement }]}>
              <Text style={[styles.badgeText, { color: colors.textSecondary }]}>{badgeText}</Text>
            </View>
          ) : null}
        </View>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>
        ) : null}
      </View>

      {actionLabel && onActionPress ? (
        <TactilePressable
          onPress={onActionPress}
          soundEvent="navigationTap"
          haptic="light"
          hitSlop={8}
          style={({ pressed }) => [styles.action, { opacity: pressed ? 0.65 : 1 }]}>
          <Text style={[styles.actionText, { color: colors.primary }]}>{actionLabel}</Text>
          <ChevronRight size={15} color={colors.primary} strokeWidth={2.2} />
        </TactilePressable>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  left: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
