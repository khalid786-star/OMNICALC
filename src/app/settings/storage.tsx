import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { Database, Download, RotateCcw, Star, Trash2 } from 'lucide-react-native';
import React from 'react';
import { Alert, Share, StyleSheet, Text, View } from 'react-native';

import {
  confirmSettingsAction,
  SettingsNavRow,
  SettingsSection,
  SettingsSubpageHeader,
} from '@/components/settings/settings-ui';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Fonts } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { formatHistoryExport } from '@/services/history-service';

export default function StorageSettingsScreen() {
  const router = useRouter();
  const {
    colors,
    history,
    favourites,
    recentCategoryIds,
    recentFormulaIds,
    storageStatus,
    retryStorageHydration,
    resetSettingsToDefaults,
    deleteAllLocalAppData,
  } = useAppContext();

  const handleExportHistory = async () => {
    if (history.length === 0) {
      Alert.alert('No History', 'There are no saved calculation entries to export yet.');
      return;
    }
    const payload = formatHistoryExport(history);
    try {
      await Share.share({
        title: 'OMNICALC Calculation History',
        message: payload,
      });
    } catch {
      await Clipboard.setStringAsync(payload);
      Alert.alert('History Copied', 'Calculation history CSV was copied to your clipboard.');
    }
  };

  const handleResetSettings = () => {
    confirmSettingsAction(
      'Reset Settings to Defaults?',
      'Restore Theme (System), Precision (6), Angle Mode (DEG), and all feedback/display preferences to default values?',
      'Reset Settings',
      () => {
        void resetSettingsToDefaults();
      }
    );
  };

  const handleDeleteAllData = () => {
    confirmSettingsAction(
      'Delete All Local App Data?',
      `This permanently deletes all ${favourites.length} favourites, ${history.length} history entries, and resets all saved preferences on this device. This cannot be undone.`,
      'Delete All Data',
      () => {
        void deleteAllLocalAppData();
      }
    );
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <SettingsSubpageHeader
        icon={Database}
        title="Storage & Data"
        subtitle="Inspect offline app data stored on your device and manage backups or resets"
        colors={colors}
      />

      <SettingsSection label="Local Storage Summary" colors={colors}>
        <View style={styles.summaryGrid}>
          <SummaryRow
            label="Offline Database Status"
            value={
              storageStatus === 'ready'
                ? 'Ready'
                : storageStatus === 'loading'
                  ? 'Connecting...'
                  : 'In-Memory Fallback'
            }
            colors={colors}
          />
          <SummaryRow
            label="Saved Favourites"
            value={String(favourites.length)}
            colors={colors}
          />
          <SummaryRow
            label="Calculation History"
            value={`${history.length} entries`}
            colors={colors}
          />
          <SummaryRow
            label="Recently Viewed Calculators"
            value={String(recentCategoryIds.length)}
            colors={colors}
          />
          <SummaryRow
            label="Recently Viewed Formulas"
            value={String(recentFormulaIds.length)}
            colors={colors}
            isLast
          />
        </View>
      </SettingsSection>

      <SettingsSection label="Organize & Export" colors={colors}>
        {storageStatus === 'unavailable' ? (
          <SettingsNavRow
            icon={Database}
            title="Reconnect Offline Storage"
            description="Storage was temporarily unavailable; tap to retry connecting local database"
            onPress={() => void retryStorageHydration()}
            colors={colors}
            tone="warning"
          />
        ) : null}
        <SettingsNavRow
          icon={Star}
          title="Manage Favourites"
          description="View and organize pinned calculators, categories, and formulas"
          valueText={`${favourites.length}`}
          onPress={() => router.push('/favourites')}
          colors={colors}
        />
        <SettingsNavRow
          icon={Download}
          title="Export Local Calculation History"
          description="Share or copy history as offline CSV text"
          onPress={() => void handleExportHistory()}
          colors={colors}
          isLast
        />
      </SettingsSection>

      <SettingsSection label="Reset & Cleanup" colors={colors}>
        <SettingsNavRow
          icon={Trash2}
          title="Clear Calculation History"
          description="Delete saved history records while keeping favourites and preferences"
          valueText={`${history.length}`}
          onPress={() => router.push('/settings/clear-history')}
          colors={colors}
          tone="warning"
        />
        <SettingsNavRow
          icon={RotateCcw}
          title="Reset Settings to Defaults"
          description="Restore theme (System), precision (6), DEG, haptics ON"
          onPress={handleResetSettings}
          colors={colors}
          tone="warning"
        />
        <SettingsNavRow
          icon={Trash2}
          title="Delete All Local App Data"
          description="Erase all favourites, history, and preferences"
          onPress={handleDeleteAllData}
          colors={colors}
          tone="warning"
          isLast
        />
      </SettingsSection>
    </ScreenContainer>
  );
}

function SummaryRow({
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
        styles.summaryRow,
        !isLast && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        },
      ]}>
      <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.summaryValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  summaryGrid: {},
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  summaryLabel: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  summaryValue: {
    fontSize: 13.5,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
});
