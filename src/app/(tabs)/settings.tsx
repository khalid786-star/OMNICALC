import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import {
  BookOpen,
  Bug,
  Calculator,
  Check,
  Compass,
  Database,
  ExternalLink,
  Hash,
  Heart,
  HelpCircle,
  History as HistoryIcon,
  Info,
  Laptop,
  Library,
  MessageSquarePlus,
  Moon,
  Palette,
  RefreshCw,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trash2,
  User,
  Vibrate,
} from 'lucide-react-native';
import React from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';

import { SettingsNavRow, SettingsSection } from '@/components/settings/settings-ui';
import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { EnterItem } from '@/components/ui/enter-item';
import { ScreenContainer } from '@/components/ui/screen-container';
import {
  ACCENT_PRESETS,
  PRESET_ACCENT_ORDER,
  Radius,
  getReadableTextOnColor,
} from '@/constants/theme';
import { useAppContext, type ThemePreference } from '@/context/app-context';
import { shareInstalledOmnicalcApk } from '@/services/apk-share-service';

const CREATOR_NAME = 'Reddy Shaikh Mohammad Khalid';
const CREATOR_GITHUB_URL = 'https://github.com/khalid786-star';
const CREATOR_LINKEDIN_URL = 'https://www.linkedin.com/in/shaik-mohammad-khalid-43a6ab39a';

export default function SettingsScreen() {
  const router = useRouter();
  const {
    colors,
    colorScheme,
    themePreference,
    setThemePreference,
    accentColor,
    setAccentColor,
    customAccentHex,
    animationsEnabled,
    defaultCalculatorMode,
    angleMode,
    decimalPrecision,
    thousandsGrouping,
    scientificNotation,
    hapticFeedback,
    soundEnabled,
    soundVolume,
    autoSaveHistory,
    history,
    favourites,
    triggerFeedback,
  } = useAppContext();

  const handleShareApk = async () => {
    const outcome = await shareInstalledOmnicalcApk();
    if (outcome.ok) {
      triggerFeedback('success', 'success');
      return;
    }
    triggerFeedback('warning', 'warning');
    Alert.alert('Share OMNICALC APK', outcome.message);
  };

  const openExternalLink = async (label: string, url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Unable to Open Link', `Could not open ${label} (${url}).`);
    }
  };

  const quickThemes: { id: ThemePreference; label: string; icon: typeof Sun }[] = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Laptop },
  ];

  const themeSummary =
    themePreference === 'system'
      ? `System (${colorScheme === 'dark' ? 'Dark' : 'Light'})`
      : themePreference === 'dark'
        ? 'Dark'
        : 'Light';

  const accentSummary =
    accentColor === 'custom' ? customAccentHex : ACCENT_PRESETS[accentColor].label;

  const precisionSummary = scientificNotation
    ? `${decimalPrecision}d • Sci`
    : `${decimalPrecision} digits`;

  const formattingSummary = scientificNotation
    ? 'Scientific'
    : thousandsGrouping
      ? '1,234.56'
      : '1234.56';

  const modeSummary = defaultCalculatorMode === 'basic' ? 'Basic' : 'Scientific';

  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <ScreenContainer>
      <EnterItem index={0}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Personalize appearance, configure calculator behaviour, manage offline storage, and access guides.
          </Text>
        </View>
      </EnterItem>

      {/* Visual Theme & Accent Quick Strip (matching Reference Image 2) */}
      <EnterItem index={0}>
        <View
          style={[
            styles.quickVisualCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <Text style={[styles.quickGroupLabel, { color: colors.textMuted }]}>Theme</Text>
          <View style={styles.themeTileRow}>
            {quickThemes.map((opt) => {
              const Icon = opt.icon;
              const active = themePreference === opt.id;
              return (
                <AnimatedPressable
                  key={opt.id}
                  onPress={() => setThemePreference(opt.id)}
                  pressedScale={0.96}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.themeTile,
                    {
                      backgroundColor: active ? colors.primarySoft : colors.backgroundElement,
                      borderColor: active ? colors.primary : colors.borderSubtle,
                    },
                  ]}>
                  <Icon
                    size={18}
                    color={active ? colors.primary : colors.textSecondary}
                    strokeWidth={2.1}
                  />
                  <Text
                    style={[
                      styles.themeTileText,
                      { color: active ? colors.primary : colors.textSecondary },
                    ]}>
                    {opt.label}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </View>

          <Text style={[styles.quickGroupLabel, { color: colors.textMuted, marginTop: 4 }]}>
            Accent Colour
          </Text>
          <View style={styles.swatchRow}>
            {PRESET_ACCENT_ORDER.map((key) => {
              const swatch = ACCENT_PRESETS[key][colorScheme].primary;
              const active = accentColor === key;
              return (
                <AnimatedPressable
                  key={key}
                  onPress={() => setAccentColor(key)}
                  pressedScale={0.9}
                  accessibilityRole="button"
                  accessibilityLabel={`Select ${ACCENT_PRESETS[key].label} accent colour`}
                  style={[
                    styles.swatchCircle,
                    {
                      backgroundColor: swatch,
                      borderColor: active ? colors.text : 'transparent',
                      borderWidth: active ? 2.5 : 0,
                    },
                  ]}>
                  {active ? (
                    <Check size={13} color={getReadableTextOnColor(swatch)} strokeWidth={3} />
                  ) : null}
                </AnimatedPressable>
              );
            })}

            <AnimatedPressable
              onPress={() => router.push('/settings/accent-color')}
              pressedScale={0.94}
              accessibilityRole="button"
              accessibilityLabel="Custom Accent Colour"
              style={[
                styles.customSwatchPill,
                {
                  backgroundColor:
                    accentColor === 'custom' ? colors.primarySoft : colors.backgroundElement,
                  borderColor: accentColor === 'custom' ? colors.primary : colors.border,
                },
              ]}>
              <Palette
                size={13}
                color={accentColor === 'custom' ? colors.primary : colors.textSecondary}
              />
              <Text
                style={[
                  styles.customSwatchText,
                  { color: accentColor === 'custom' ? colors.primary : colors.textSecondary },
                ]}>
                Custom
              </Text>
            </AnimatedPressable>
          </View>
        </View>
      </EnterItem>

      {/* 1. APPEARANCE */}
      <SettingsSection label="Appearance" colors={colors} index={1}>
        <SettingsNavRow
          icon={Sun}
          title="Theme"
          description="Light, Dark, System theme and text scale"
          valueText={themeSummary}
          onPress={() => router.push('/settings/appearance')}
          colors={colors}
        />
        <SettingsNavRow
          icon={Palette}
          title="Accent Colours & Custom Colour"
          description="8 preset colours or custom HEX palette"
          valueText={accentSummary}
          valueSwatchColor={colors.primary}
          onPress={() => router.push('/settings/accent-color')}
          colors={colors}
        />
        <SettingsNavRow
          icon={Sparkles}
          title="Animation Preferences"
          description="Reduced motion, splash reveal, and transitions"
          valueText={animationsEnabled ? 'On' : 'Off'}
          onPress={() => router.push('/settings/animations')}
          colors={colors}
          isLast
        />
      </SettingsSection>

      {/* 2. CALCULATOR PREFERENCES */}
      <SettingsSection label="Calculator Preferences" colors={colors} index={2}>
        <SettingsNavRow
          icon={Calculator}
          title="Default Calculator Mode"
          description="Initial keypad layout when opening Scientific Calculator"
          valueText={modeSummary}
          onPress={() => router.push('/settings/angle-mode')}
          colors={colors}
        />
        <SettingsNavRow
          icon={Compass}
          title="DEG / RAD"
          description="Initial trigonometric angle unit for expressions"
          valueText={angleMode}
          onPress={() => router.push('/settings/angle-mode')}
          colors={colors}
        />
        <SettingsNavRow
          icon={Hash}
          title="Decimal Precision"
          description="Rounding places from 0 to 12 digits"
          valueText={precisionSummary}
          onPress={() => router.push('/settings/precision')}
          colors={colors}
        />
        <SettingsNavRow
          icon={SlidersHorizontal}
          title="Number Formatting & Scientific Notation"
          description="Thousands separator grouping and exponential output"
          valueText={formattingSummary}
          onPress={() => router.push('/settings/precision')}
          colors={colors}
        />
        <SettingsNavRow
          icon={Vibrate}
          title="Sound & Haptics"
          description="Electric key tones, launch audio, volume & tactile haptics"
          valueText={`${soundEnabled ? `${Math.round(soundVolume * 100)}%` : 'Muted'} • ${hapticFeedback ? 'Haptic' : 'Off'}`}
          onPress={() => router.push('/settings/haptics')}
          colors={colors}
          isLast
        />
      </SettingsSection>

      {/* 3. PERSONALISATION */}
      <SettingsSection label="Personalisation" colors={colors} index={3}>
        <SettingsNavRow
          icon={Heart}
          omniKind="nav-favourites"
          title="Favourites Management"
          description={`${favourites.length} pinned calculators and formulas`}
          valueText={`${favourites.length}`}
          onPress={() => router.push('/favourites')}
          colors={colors}
        />
        <SettingsNavRow
          icon={HistoryIcon}
          omniKind="nav-history"
          title="History Preferences"
          description="Auto-save toggle, view saved logs, and CSV export"
          valueText={autoSaveHistory ? 'Auto-Save' : 'Paused'}
          onPress={() => router.push('/settings/history-preferences')}
          colors={colors}
        />
        <SettingsNavRow
          icon={Database}
          title="Storage & Data"
          description={`${favourites.length} favourites • ${history.length} history entries saved locally`}
          onPress={() => router.push('/settings/storage')}
          colors={colors}
        />
        <SettingsNavRow
          icon={Trash2}
          title="Clear Calculation History"
          description="Remove saved calculation logs from local storage safely"
          valueText={`${history.length}`}
          onPress={() => router.push('/settings/clear-history')}
          colors={colors}
          tone="warning"
          isLast
        />
      </SettingsSection>

      {/* 4. HELP & SUPPORT */}
      <SettingsSection label="Help & Support" colors={colors} index={4}>
        <SettingsNavRow
          icon={BookOpen}
          title="App Guide"
          description="Step-by-step guide across all 16 calculator categories"
          onPress={() => router.push({ pathname: '/help', params: { tab: 'guide' } })}
          colors={colors}
        />
        <SettingsNavRow
          icon={HelpCircle}
          title="FAQ & Help"
          description="Searchable offline Q&A covering formulas, DEG/RAD, and storage"
          onPress={() => router.push({ pathname: '/help', params: { tab: 'faq' } })}
          colors={colors}
        />
        <SettingsNavRow
          icon={Library}
          omniKind="module-formulas"
          title="Formula Reference Guide"
          description="Browse formulas, variables, and worked examples"
          onPress={() =>
            router.push({ pathname: '/module/[id]', params: { id: 'formula-reference' } })
          }
          colors={colors}
        />
        <SettingsNavRow
          icon={MessageSquarePlus}
          title="Feedback"
          description="Share ideas or feature requests offline via share sheet"
          onPress={() =>
            router.push({ pathname: '/feedback', params: { kind: 'Feature Request' } })
          }
          colors={colors}
        />
        <SettingsNavRow
          icon={Bug}
          title="Report a Bug"
          description="Draft and export an issue report using your device share menu"
          onPress={() => router.push({ pathname: '/feedback', params: { kind: 'Bug Report' } })}
          colors={colors}
          isLast
        />
      </SettingsSection>

      {/* 5. ABOUT */}
      <SettingsSection label="About" colors={colors} index={5}>
        <SettingsNavRow
          icon={Info}
          title="About OMNICALC"
          description="Purpose, offline availability, and local workspace summary"
          valueText={`v${appVersion}`}
          onPress={() => router.push('/about')}
          colors={colors}
        />
        <SettingsNavRow
          icon={RefreshCw}
          title="Version Information"
          description="Installed version, build number, and included modules"
          valueText={`v${appVersion}`}
          onPress={() => router.push('/settings/version')}
          colors={colors}
        />
        <SettingsNavRow
          icon={User}
          title="Creator Information"
          description={CREATOR_NAME}
          onPress={() => router.push('/about')}
          colors={colors}
        />
        <SettingsNavRow
          icon={ExternalLink}
          title="GitHub"
          description="github.com/khalid786-star"
          onPress={() => void openExternalLink('GitHub', CREATOR_GITHUB_URL)}
          colors={colors}
        />
        <SettingsNavRow
          icon={ExternalLink}
          title="LinkedIn"
          description="linkedin.com/in/shaik-mohammad-khalid-43a6ab39a"
          onPress={() => void openExternalLink('LinkedIn', CREATOR_LINKEDIN_URL)}
          colors={colors}
        />
        <SettingsNavRow
          icon={Share2}
          omniKind="nav-share-apk"
          title="Share OMNICALC APK"
          description="Send the offline Android installation package via share sheet"
          valueText="APK"
          onPress={() => void handleShareApk()}
          colors={colors}
        />
        <SettingsNavRow
          icon={ShieldCheck}
          omniKind="nav-settings"
          title="Privacy & Permissions"
          description="Offline-only processing with zero telemetry or accounts"
          onPress={() => router.push('/settings/privacy')}
          colors={colors}
          isLast
        />
      </SettingsSection>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 5,
    paddingBottom: 2,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  quickVisualCard: {
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 10,
  },
  quickGroupLabel: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  themeTileRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themeTile: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: Radius.md,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  themeTileText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  swatchCircle: {
    width: 28,
    height: 28,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customSwatchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  customSwatchText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
});
