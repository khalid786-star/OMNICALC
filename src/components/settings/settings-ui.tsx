import { useRouter } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import { ArrowLeft, Check, ChevronRight } from 'lucide-react-native';
import React from 'react';
import {
  Alert,
  Platform,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { EnterItem } from '@/components/ui/enter-item';
import { OmniIcon } from '@/components/ui/omni-icon';
import type { OmniIconKind } from '@/constants/icon-registry';
import { Radius } from '@/constants/theme';
import type { ThemeColors } from '@/constants/theme';
import { useOptionalAppContext } from '@/context/app-context';

export function confirmSettingsAction(
  title: string,
  message: string,
  confirmLabel: string,
  onConfirm: () => void
) {
  if (Platform.OS === 'web') {
    const ok = typeof window !== 'undefined' ? window.confirm(`${title}\n\n${message}`) : true;
    if (ok) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}

interface SettingsSubpageHeaderProps {
  title: string;
  subtitle?: string;
  colors: ThemeColors;
  icon?: LucideIcon;
}

export function SettingsSubpageHeader({
  title,
  subtitle,
  colors,
  icon: Icon,
}: SettingsSubpageHeaderProps) {
  const router = useRouter();

  return (
    <View style={styles.subHeaderWrap}>
      <AnimatedPressable
        onPress={() => router.back()}
        soundEvent="backTap"
        haptic="light"
        pressedScale={0.95}
        accessibilityRole="button"
        accessibilityLabel="Go back to Settings"
        style={[
          styles.backButton,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}>
        <ArrowLeft size={18} color={colors.text} strokeWidth={2.2} />
        <Text style={[styles.backText, { color: colors.text }]}>Settings</Text>
      </AnimatedPressable>

      <EnterItem index={0}>
        <View style={styles.subTitleBlock}>
          <View style={styles.subTitleRow}>
            {Icon ? <Icon size={21} color={colors.primary} strokeWidth={2.2} /> : null}
            <Text style={[styles.subTitle, { color: colors.text }]}>{title}</Text>
          </View>
          {subtitle ? (
            <Text style={[styles.subSubtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
          ) : null}
        </View>
      </EnterItem>
    </View>
  );
}

interface SettingsSectionProps {
  label: string;
  caption?: string;
  colors: ThemeColors;
  index?: number;
  children: React.ReactNode;
}

export function SettingsSection({
  label,
  caption,
  colors,
  index = 1,
  children,
}: SettingsSectionProps) {
  return (
    <EnterItem index={index}>
      <View style={styles.sectionWrap}>
        <View style={styles.sectionLabelRow}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>{label}</Text>
          {caption ? (
            <Text style={[styles.sectionCaption, { color: colors.textMuted }]}>{caption}</Text>
          ) : null}
        </View>
        <View
          style={[
            styles.groupCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          {children}
        </View>
      </View>
    </EnterItem>
  );
}

interface SettingsNavRowProps {
  icon: LucideIcon;
  omniKind?: OmniIconKind;
  title: string;
  description: string;
  valueText?: string;
  valueSwatchColor?: string;
  onPress: () => void;
  colors: ThemeColors;
  tone?: 'default' | 'warning';
  isLast?: boolean;
  hideChevron?: boolean;
}

export function SettingsNavRow({
  icon: Icon,
  omniKind,
  title,
  description,
  valueText,
  valueSwatchColor,
  onPress,
  colors,
  tone = 'default',
  isLast = false,
  hideChevron = false,
}: SettingsNavRowProps) {
  const iconColor = tone === 'warning' ? colors.warning : colors.primary;
  const iconBg = tone === 'warning' ? colors.warningSoft : colors.primarySoft;

  return (
    <AnimatedPressable
      onPress={onPress}
      soundEvent="toggle"
      haptic="selection"
      pressedScale={0.985}
      pressedOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={title}
      android_ripple={{ color: colors.primarySoft }}
      style={[
        styles.row,
        !isLast && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        },
      ]}>
      <View
        style={[
          styles.iconBadge,
          { backgroundColor: omniKind ? 'transparent' : iconBg },
        ]}>
        {omniKind ? (
          <OmniIcon kind={omniKind} size={34} accentColor={iconColor} secondaryColor={iconColor} />
        ) : (
          <Icon size={18} color={iconColor} strokeWidth={2} />
        )}
      </View>

      <View style={styles.rowTextWrap}>
        <Text
          numberOfLines={1}
          style={[
            styles.rowTitle,
            { color: tone === 'warning' ? colors.warning : colors.text },
          ]}>
          {title}
        </Text>
        <Text numberOfLines={2} style={[styles.rowDesc, { color: colors.textSecondary }]}>
          {description}
        </Text>
      </View>

      <View style={styles.trailingWrap}>
        {valueSwatchColor ? (
          <View style={[styles.swatchDot, { backgroundColor: valueSwatchColor }]} />
        ) : null}
        {valueText ? (
          <Text numberOfLines={1} style={[styles.valueLabel, { color: colors.textMuted }]}>
            {valueText}
          </Text>
        ) : null}
        {!hideChevron ? <ChevronRight size={17} color={colors.textMuted} /> : null}
      </View>
    </AnimatedPressable>
  );
}

interface SettingsRadioRowProps {
  icon: LucideIcon;
  title: string;
  description: string;
  selected: boolean;
  onPress: () => void;
  colors: ThemeColors;
  isLast?: boolean;
}

export function SettingsRadioRow({
  icon: Icon,
  title,
  description,
  selected,
  onPress,
  colors,
  isLast = false,
}: SettingsRadioRowProps) {
  return (
    <AnimatedPressable
      onPress={onPress}
      soundEvent="toggle"
      haptic="selection"
      pressedScale={0.985}
      pressedOpacity={0.85}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      android_ripple={{ color: colors.primarySoft }}
      style={[
        styles.row,
        !isLast && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        },
      ]}>
      <View
        style={[
          styles.iconBadge,
          { backgroundColor: selected ? colors.primarySoft : colors.backgroundElement },
        ]}>
        <Icon
          size={18}
          color={selected ? colors.primary : colors.textSecondary}
          strokeWidth={2}
        />
      </View>

      <View style={styles.rowTextWrap}>
        <Text style={[styles.rowTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>{description}</Text>
      </View>

      <View
        style={[
          styles.radioCircle,
          {
            borderColor: selected ? colors.primary : colors.border,
            backgroundColor: selected ? colors.primary : 'transparent',
          },
        ]}>
        {selected ? <Check size={13} color={colors.primaryText} strokeWidth={3} /> : null}
      </View>
    </AnimatedPressable>
  );
}

interface SettingsSwitchRowProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
  colors: ThemeColors;
  isLast?: boolean;
}

export function SettingsSwitchRow({
  icon: Icon,
  title,
  description,
  value,
  onValueChange,
  colors,
  isLast = false,
}: SettingsSwitchRowProps) {
  const app = useOptionalAppContext();
  return (
    <View
      style={[
        styles.row,
        !isLast && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        },
      ]}>
      {Icon ? (
        <View
          style={[
            styles.iconBadge,
            { backgroundColor: value ? colors.primarySoft : colors.backgroundElement },
          ]}>
          <Icon
            size={18}
            color={value ? colors.primary : colors.textSecondary}
            strokeWidth={2}
          />
        </View>
      ) : null}

      <View style={styles.rowTextWrap}>
        <Text style={[styles.rowTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>{description}</Text>
      </View>

      <Switch
        value={value}
        onValueChange={(next) => {
          app?.triggerFeedback('toggle', 'selection');
          onValueChange(next);
        }}
        trackColor={{ false: colors.backgroundSelected, true: colors.primarySoft }}
        thumbColor={value ? colors.primary : colors.textMuted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  subHeaderWrap: {
    gap: 12,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 13,
    fontWeight: '600',
  },
  subTitleBlock: {
    gap: 4,
  },
  subTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  subTitle: {
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.35,
  },
  subSubtitle: {
    fontSize: 13,
    lineHeight: 18.5,
  },
  sectionWrap: {
    gap: 7,
  },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  sectionLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  sectionCaption: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  groupCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    minHeight: 58,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTextWrap: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  rowDesc: {
    fontSize: 12.2,
    lineHeight: 16.5,
  },
  trailingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: 125,
  },
  swatchDot: {
    width: 10,
    height: 10,
    borderRadius: Radius.full,
  },
  valueLabel: {
    fontSize: 12.2,
    fontWeight: '600',
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: Radius.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
