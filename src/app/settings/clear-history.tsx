import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { CheckCircle2, Download, History as HistoryIcon, Trash2 } from 'lucide-react-native';
import React from 'react';
import { Alert, Share, StyleSheet, Text, View } from 'react-native';

import {
  confirmSettingsAction,
  SettingsNavRow,
  SettingsSection,
  SettingsSubpageHeader,
} from '@/components/settings/settings-ui';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TactilePressable } from '@/components/ui/tactile-pressable';
import { Radius } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { formatHistoryExport } from '@/services/history-service';

export default function ClearHistoryScreen() {
  const router = useRouter();
  const { colors, history, clearAllHistory } = useAppContext();

  const handleExportBeforeClear = async () => {
    if (history.length === 0) return;
    const payload = formatHistoryExport(history);
    try {
      await Share.share({
        title: 'OMNICALC Calculation History Backup',
        message: payload,
      });
    } catch {
      await Clipboard.setStringAsync(payload);
      Alert.alert('Backup Copied', 'Calculation history CSV was copied to your clipboard.');
    }
  };

  const handleClear = () => {
    if (history.length === 0) return;
    confirmSettingsAction(
      'Clear Calculation History?',
      `Permanently delete all ${history.length} saved calculation entries from local storage? Your favourites and preferences will not be changed.`,
      'Clear History',
      () => {
        void clearAllHistory();
      }
    );
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <SettingsSubpageHeader
        icon={Trash2}
        title="Clear Calculation History"
        subtitle="Remove saved calculation records from offline local storage"
        colors={colors}
      />

      <SettingsSection label="Current History Status" colors={colors}>
        <View style={styles.statusBox}>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  history.length === 0 ? colors.successSoft : colors.warningSoft,
              },
            ]}>
            {history.length === 0 ? (
              <CheckCircle2 size={20} color={colors.success} />
            ) : (
              <HistoryIcon size={20} color={colors.warning} />
            )}
          </View>
          <View style={styles.statusText}>
            <Text style={[styles.statusTitle, { color: colors.text }]}>
              {history.length === 0
                ? 'Calculation History is Empty'
                : `${history.length} Saved Calculation${history.length === 1 ? '' : 's'}`}
            </Text>
            <Text style={[styles.statusDesc, { color: colors.textSecondary }]}>
              {history.length === 0
                ? 'There are currently no saved calculations stored on your device.'
                : 'Clearing removes all saved expressions and timestamps. Saved favourites, formulas, and app settings remain intact.'}
            </Text>
          </View>
        </View>
      </SettingsSection>

      {history.length > 0 ? (
        <SettingsSection label="Optional Backup" colors={colors}>
          <SettingsNavRow
            icon={Download}
            title="Export CSV Backup First"
            description="Save or copy your calculation log before deleting"
            onPress={() => void handleExportBeforeClear()}
            colors={colors}
          />
          <SettingsNavRow
            icon={HistoryIcon}
            title="Review Entries in History"
            description="Inspect or delete individual records instead of clearing all"
            onPress={() => router.push('/(tabs)/history')}
            colors={colors}
            isLast
          />
        </SettingsSection>
      ) : null}

      <TactilePressable
        soundEvent="warning"
        haptic="warning"
        onPress={handleClear}
        disabled={history.length === 0}
        style={({ pressed }) => [
          styles.clearBtn,
          {
            backgroundColor:
              history.length === 0 ? colors.backgroundElement : colors.warning,
            opacity: history.length === 0 ? 0.55 : pressed ? 0.85 : 1,
          },
        ]}>
        <Trash2
          size={17}
          color={history.length === 0 ? colors.textMuted : '#FFFFFF'}
        />
        <Text
          style={[
            styles.clearBtnText,
            { color: history.length === 0 ? colors.textMuted : '#FFFFFF' },
          ]}>
          {history.length === 0
            ? 'No History to Clear'
            : `Clear All ${history.length} Entries`}
        </Text>
      </TactilePressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  statusBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
  },
  statusBadge: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusText: {
    flex: 1,
    gap: 4,
  },
  statusTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  statusDesc: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: Radius.md,
  },
  clearBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
});
