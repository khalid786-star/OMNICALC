import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { Download, History as HistoryIcon, Save, Trash2 } from 'lucide-react-native';
import React from 'react';
import { Alert, Share } from 'react-native';

import {
  SettingsNavRow,
  SettingsSection,
  SettingsSubpageHeader,
  SettingsSwitchRow,
} from '@/components/settings/settings-ui';
import { ScreenContainer } from '@/components/ui/screen-container';
import { useAppContext } from '@/context/app-context';
import { formatHistoryExport } from '@/services/history-service';

export default function HistoryPreferencesScreen() {
  const router = useRouter();
  const { colors, history, autoSaveHistory, setAutoSaveHistory } = useAppContext();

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

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <SettingsSubpageHeader
        icon={HistoryIcon}
        title="Calculation History Preferences"
        subtitle="Manage automatic history recording, CSV export, and saved offline records"
        colors={colors}
      />

      <SettingsSection label="Recording" colors={colors}>
        <SettingsSwitchRow
          icon={Save}
          title="Auto-Save Calculations"
          description="Automatically store completed results locally in history"
          value={autoSaveHistory}
          onValueChange={setAutoSaveHistory}
          colors={colors}
          isLast
        />
      </SettingsSection>

      <SettingsSection label="History Actions" colors={colors}>
        <SettingsNavRow
          icon={HistoryIcon}
          title="View Calculation History"
          description="Browse, reuse, or delete individual saved results"
          valueText={`${history.length} saved`}
          onPress={() => router.push('/(tabs)/history')}
          colors={colors}
        />
        <SettingsNavRow
          icon={Download}
          title="Export History as CSV"
          description="Share or copy all saved calculations locally"
          onPress={() => void handleExportHistory()}
          colors={colors}
        />
        <SettingsNavRow
          icon={Trash2}
          title="Clear Calculation History"
          description="Remove all saved entries from local storage"
          onPress={() => router.push('/settings/clear-history')}
          colors={colors}
          tone="warning"
          isLast
        />
      </SettingsSection>
    </ScreenContainer>
  );
}
