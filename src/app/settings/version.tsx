import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { PackageCheck, RefreshCw, Share2, WifiOff } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import {
  SettingsNavRow,
  SettingsSection,
  SettingsSubpageHeader,
} from '@/components/settings/settings-ui';
import { ScreenContainer } from '@/components/ui/screen-container';
import { APP_BRAND, CALCULATOR_CATEGORIES, MAIN_MODULES } from '@/constants/catalog';
import { UNIFIED_FORMULAS } from '@/constants/formulas';
import { Fonts } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import {
  formatApkSizeLabel,
  getShareableApkInfo,
  shareInstalledOmnicalcApk,
  type InstalledApkInfo,
} from '@/services/apk-share-service';

export default function VersionSettingsScreen() {
  const router = useRouter();
  const { colors, triggerFeedback } = useAppContext();
  const [apkInfo, setApkInfo] = useState<InstalledApkInfo | null>(null);

  useEffect(() => {
    void getShareableApkInfo().then(setApkInfo);
  }, []);

  const handleShareApk = async () => {
    const outcome = await shareInstalledOmnicalcApk();
    if (outcome.ok) {
      triggerFeedback('success', 'success');
      return;
    }
    triggerFeedback('warning', 'warning');
    Alert.alert('Share OMNICALC APK', outcome.message);
  };

  const appVersion = Constants.expoConfig?.version ?? '1.0.0';
  const versionCode = Constants.expoConfig?.android?.versionCode ?? 1;
  const androidPackage = Constants.expoConfig?.android?.package ?? 'com.omnicalc.app';

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <SettingsSubpageHeader
        icon={RefreshCw}
        title="Updates & Version Information"
        subtitle="Installed offline release details and included workspace modules"
        colors={colors}
      />

      <SettingsSection label="Installed Release" colors={colors}>
        <MetaRow label="Application" value={APP_BRAND.name} colors={colors} />
        <MetaRow label="Version" value={`v${appVersion}`} colors={colors} />
        <MetaRow label="Android Build Code" value={String(versionCode)} colors={colors} />
        <MetaRow label="Package ID" value={androidPackage} colors={colors} />
        <MetaRow
          label="APK Package"
          value={
            apkInfo?.available
              ? `${apkInfo.fileName} (${formatApkSizeLabel(apkInfo.sizeBytes)})`
              : 'Standalone APK runtime'
          }
          colors={colors}
        />
        <MetaRow label="Distribution Mode" value="100% Offline Bundle" colors={colors} isLast />
      </SettingsSection>

      <SettingsSection label="Included Content" colors={colors}>
        <MetaRow
          label="Calculator Modules"
          value={`${MAIN_MODULES.length} Modules`}
          colors={colors}
        />
        <MetaRow
          label="Calculator Categories"
          value={`${CALCULATOR_CATEGORIES.length} Categories`}
          colors={colors}
        />
        <MetaRow
          label="Verified Formulas"
          value={`${UNIFIED_FORMULAS.length} Equations`}
          colors={colors}
          isLast
        />
      </SettingsSection>

      <SettingsSection label="Offline Update Policy" colors={colors}>
        <View style={styles.noteBox}>
          <WifiOff size={16} color={colors.success} />
          <Text style={[styles.noteText, { color: colors.textSecondary }]}>
            OMNICALC operates completely offline with no background network polling. New releases are delivered through your app package updates cleanly without erasing saved local data.
          </Text>
        </View>
      </SettingsSection>

      <SettingsSection label="More" colors={colors}>
        <SettingsNavRow
          icon={Share2}
          omniKind="nav-share-apk"
          title="Share Installed APK"
          description={
            apkInfo?.available
              ? `Share ${apkInfo.fileName} (${formatApkSizeLabel(apkInfo.sizeBytes)})`
              : 'Share standalone Android release APK via system share sheet'
          }
          onPress={() => void handleShareApk()}
          colors={colors}
        />
        <SettingsNavRow
          icon={PackageCheck}
          omniKind="nav-settings"
          title="About OMNICALC"
          description="Purpose, offline availability, and privacy overview"
          onPress={() => router.push('/about')}
          colors={colors}
          isLast
        />
      </SettingsSection>
    </ScreenContainer>
  );
}

function MetaRow({
  label,
  value,
  colors,
  isLast = false,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useAppContext>['colors'];
  isLast?: boolean;
}) {
  return (
    <View
      style={[
        styles.metaRow,
        !isLast && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        },
      ]}>
      <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.metaValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  metaLabel: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  metaValue: {
    fontSize: 13,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 14,
  },
  noteText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
  },
});
