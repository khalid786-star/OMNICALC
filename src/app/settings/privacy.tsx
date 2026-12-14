import { useRouter } from 'expo-router';
import { Database, Lock, ShieldCheck, Vibrate, WifiOff } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  SettingsNavRow,
  SettingsSection,
  SettingsSubpageHeader,
} from '@/components/settings/settings-ui';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Radius } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';

export default function PrivacyPermissionsScreen() {
  const router = useRouter();
  const { colors } = useAppContext();

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <SettingsSubpageHeader
        icon={ShieldCheck}
        title="Privacy & Permissions"
        subtitle="How OMNICALC protects your data offline without accounts, tracking, or background permissions"
        colors={colors}
      />

      <SettingsSection label="Offline Privacy Guarantees" colors={colors}>
        <InfoRow
          icon={WifiOff}
          title="100% Offline Processing"
          description="All calculators, unit converters, formula lookups, and guides execute locally on your device. No calculations are uploaded to external servers."
          colors={colors}
        />
        <InfoRow
          icon={Database}
          title="On-Device Local Storage"
          description="Favourites, calculation history, recently viewed items, and appearance settings stay strictly inside your device’s private local storage."
          colors={colors}
        />
        <InfoRow
          icon={Lock}
          title="No Accounts, Ads, or Analytics"
          description="OMNICALC does not collect personal profiles, telemetry, crash beacons, or advertising identifiers."
          colors={colors}
          isLast
        />
      </SettingsSection>

      <SettingsSection label="Android Device Capabilities Used" colors={colors}>
        <InfoRow
          icon={Vibrate}
          title="Tactile Vibration (Optional)"
          description="Used only when Haptic Feedback is turned on for keypad press confirmation. Can be disabled anytime in Haptic Feedback settings."
          colors={colors}
          isLast
        />
      </SettingsSection>

      <SettingsSection label="Manage Your Data" colors={colors}>
        <SettingsNavRow
          icon={Database}
          title="Storage & Data Controls"
          description="Export CSV history or delete all stored local app data"
          onPress={() => router.push('/settings/storage')}
          colors={colors}
          isLast
        />
      </SettingsSection>
    </ScreenContainer>
  );
}

function InfoRow({
  icon: Icon,
  title,
  description,
  colors,
  isLast = false,
}: {
  icon: typeof ShieldCheck;
  title: string;
  description: string;
  colors: ReturnType<typeof useAppContext>['colors'];
  isLast?: boolean;
}) {
  return (
    <View
      style={[
        styles.row,
        !isLast && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        },
      ]}>
      <View style={[styles.iconBadge, { backgroundColor: colors.primarySoft }]}>
        <Icon size={18} color={colors.primary} strokeWidth={2} />
      </View>
      <View style={styles.body}>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.desc, { color: colors.textSecondary }]}>{description}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
  },
  desc: {
    fontSize: 12.5,
    lineHeight: 18,
  },
});
