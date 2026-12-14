import type { LucideIcon } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface EmptyStateCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onActionPress?: () => void;
  compact?: boolean;
}

export function EmptyStateCard({
  icon: Icon,
  title,
  description,
  actionLabel,
  onActionPress,
  compact = false,
}: EmptyStateCardProps) {
  const colors = useTheme();

  return (
    <View
      style={[
        styles.card,
        compact && styles.cardCompact,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}>
      <View style={[styles.iconWrap, { backgroundColor: colors.backgroundElement }]}>
        <Icon size={20} color={colors.textSecondary} strokeWidth={2} />
      </View>
      <View style={[styles.textWrap, compact && styles.textWrapCompact]}>
        <Text style={[styles.title, !compact && styles.textCentered, { color: colors.text }]}>
          {title}
        </Text>
        <Text
          style={[
            styles.description,
            !compact && styles.textCentered,
            { color: colors.textSecondary },
          ]}>
          {description}
        </Text>
      </View>
      {actionLabel && onActionPress ? (
        <Pressable
          onPress={onActionPress}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: colors.primarySoft, opacity: pressed ? 0.75 : 1 },
          ]}>
          <Text style={[styles.buttonText, { color: colors.primary }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    gap: 10,
  },
  cardCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: Spacing.three,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    gap: 3,
    alignSelf: 'stretch',
  },
  textWrapCompact: {
    flex: 1,
  },
  textCentered: {
    textAlign: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
  },
  description: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  button: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.full,
    marginTop: 2,
  },
  buttonText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
});
