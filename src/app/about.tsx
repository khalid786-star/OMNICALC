import Constants from 'expo-constants';
import { Image } from 'expo-image';
import { ExternalLink, ShieldCheck, User, WifiOff } from 'lucide-react-native';
import React from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { BackChip } from '@/components/ui/back-chip';
import { ScreenContainer } from '@/components/ui/screen-container';
import { SectionHeader } from '@/components/ui/section-header';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';

const CREATOR_NAME = 'Reddy Shaikh Mohammad Khalid';
const CREATOR_GITHUB_URL = 'https://github.com/khalid786-star';
const CREATOR_LINKEDIN_URL = 'https://www.linkedin.com/in/shaik-mohammad-khalid-43a6ab39a';

export default function AboutScreen() {
  const { colors } = useAppContext();
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  const openExternalProfile = async (label: string, url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Unable to Open Link', `Could not open ${label} profile (${url}).`);
    }
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <BackChip label="Back" />

      {/* App Identity */}
      <View
        style={[
          styles.heroCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        <Image
          source={require('../../assets/images/omnicalc-icon.png')}
          style={styles.logo}
          contentFit="contain"
        />
        <Text style={[styles.appName, { color: colors.text }]}>OMNICALC</Text>
        <Text style={[styles.tagline, { color: colors.primary }]}>Calculate Everything</Text>
        <View style={[styles.versionPill, { backgroundColor: colors.backgroundElement }]}>
          <Text style={[styles.versionText, { color: colors.textSecondary }]}>
            {`Version ${appVersion}`}
          </Text>
        </View>
      </View>

      {/* Description & Purpose */}
      <View style={styles.section}>
        <SectionHeader title="Purpose" />
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <View style={styles.purposeBox}>
            <Text style={[styles.purposeTitle, { color: colors.text }]}>
              All-in-One Offline Calculation Workspace
            </Text>
            <Text style={[styles.purposeText, { color: colors.textSecondary }]}>
              OMNICALC brings together arithmetic, scientific expressions, advanced mathematics, geometry, physics, engineering, chemistry, diploma tools, health, finance, statistics, date & time, number systems, unit conversions, and formulas in one offline workspace.
            </Text>
          </View>
        </View>
      </View>

      {/* Offline Availability & Privacy */}
      <View style={styles.section}>
        <SectionHeader title="Offline Availability & Privacy" />
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <View style={styles.privacyRow}>
            <View style={[styles.iconBox, { backgroundColor: colors.successSoft }]}>
              <WifiOff size={18} color={colors.success} />
            </View>
            <View style={styles.privacyBody}>
              <Text style={[styles.privacyTitle, { color: colors.text }]}>
                100% Offline Availability
              </Text>
              <Text style={[styles.privacyDesc, { color: colors.textSecondary }]}>
                All calculators, unit conversions, formulas, and guides work locally on your device without an internet connection.
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.privacyRow,
              { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
            ]}>
            <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
              <ShieldCheck size={18} color={colors.primary} />
            </View>
            <View style={styles.privacyBody}>
              <Text style={[styles.privacyTitle, { color: colors.text }]}>
                Private Local Storage
              </Text>
              <Text style={[styles.privacyDesc, { color: colors.textSecondary }]}>
                Favourites, calculation history, and preferences stay on your device. No account login, tracking, or subscriptions are required.
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Creator Details */}
      <View style={styles.section}>
        <SectionHeader title="Creator" />
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <View style={styles.creatorRow}>
            <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
              <User size={18} color={colors.primary} strokeWidth={2.2} />
            </View>
            <View style={styles.privacyBody}>
              <Text style={[styles.creatorLabel, { color: colors.textMuted }]}>Created by</Text>
              <Text style={[styles.creatorName, { color: colors.text }]}>{CREATOR_NAME}</Text>
            </View>
          </View>

          <AnimatedPressable
            onPress={() => void openExternalProfile('GitHub', CREATOR_GITHUB_URL)}
            pressedScale={0.985}
            pressedOpacity={0.85}
            accessibilityRole="link"
            accessibilityLabel={`Open GitHub profile for ${CREATOR_NAME}`}
            style={[
              styles.socialRow,
              { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
            ]}>
            <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
              <Svg width={18} height={18} viewBox="0 0 24 24">
                <Path
                  fill={colors.primary}
                  d="M12 2C6.475 2 2 6.475 2 12a10.004 10.004 0 0 0 6.838 9.488c.5.087.687-.213.687-.476 0-.237-.013-1.024-.013-1.862-2.512.463-3.162-.612-3.362-1.175-.113-.288-.6-1.175-1.025-1.413-.35-.187-.85-.65-.013-.662.788-.013 1.35.725 1.538 1.025.9 1.512 2.337 1.087 2.912.825.088-.65.35-1.087.638-1.337-2.225-.25-4.55-1.113-4.55-4.938 0-1.088.387-1.987 1.025-2.688-.1-.25-.45-1.275.1-2.65 0 0 .837-.262 2.75 1.026a9.28 9.28 0 0 1 2.5-.338c.85 0 1.7.112 2.5.337 1.912-1.3 2.75-1.024 2.75-1.024.55 1.375.2 2.4.1 2.65.637.7 1.025 1.587 1.025 2.687 0 3.838-2.337 4.688-4.562 4.938.362.312.675.912.675 1.85 0 1.337-.013 2.412-.013 2.75 0 .262.188.574.688.474A10.016 10.016 0 0 0 22 12c0-5.525-4.475-10-10-10Z"
                />
              </Svg>
            </View>
            <View style={styles.privacyBody}>
              <Text style={[styles.privacyTitle, { color: colors.text }]}>GitHub</Text>
              <Text numberOfLines={1} style={[styles.socialUrl, { color: colors.textSecondary }]}>
                github.com/khalid786-star
              </Text>
            </View>
            <ExternalLink size={16} color={colors.textMuted} />
          </AnimatedPressable>

          <AnimatedPressable
            onPress={() => void openExternalProfile('LinkedIn', CREATOR_LINKEDIN_URL)}
            pressedScale={0.985}
            pressedOpacity={0.85}
            accessibilityRole="link"
            accessibilityLabel={`Open LinkedIn profile for ${CREATOR_NAME}`}
            style={[
              styles.socialRow,
              { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
            ]}>
            <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
              <Svg width={18} height={18} viewBox="0 0 24 24">
                <Rect x="2" y="2" width="20" height="20" rx="4" fill={colors.primary} />
                <Path
                  fill={colors.primaryText}
                  d="M7.5 17.5h2.3V10H7.5v7.5ZM8.65 8.95a1.34 1.34 0 1 0 0-2.68 1.34 1.34 0 0 0 0 2.68ZM11.3 17.5h2.28v-4.05c0-1.07.2-2.1 1.52-2.1 1.3 0 1.32 1.22 1.32 2.17v3.98H18.7v-4.48c0-2.2-.47-3.88-3.04-3.88-1.23 0-2.06.68-2.4 1.32h-.03V10H11.3v7.5Z"
                />
              </Svg>
            </View>
            <View style={styles.privacyBody}>
              <Text style={[styles.privacyTitle, { color: colors.text }]}>LinkedIn</Text>
              <Text numberOfLines={1} style={[styles.socialUrl, { color: colors.textSecondary }]}>
                linkedin.com/in/shaik-mohammad-khalid-43a6ab39a
              </Text>
            </View>
            <ExternalLink size={16} color={colors.textMuted} />
          </AnimatedPressable>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    padding: 20,
    borderRadius: Radius.xl,
    borderWidth: 1,
    alignItems: 'center',
    gap: 6,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 16,
    marginBottom: 4,
  },
  appName: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  tagline: {
    fontSize: 14,
    fontWeight: '700',
  },
  versionPill: {
    marginTop: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  versionText: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: Fonts.mono,
  },
  section: {
    gap: Spacing.two,
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  purposeBox: {
    padding: 14,
    gap: 6,
  },
  purposeTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  purposeText: {
    fontSize: 13,
    lineHeight: 19,
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
  },
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  socialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  privacyBody: {
    flex: 1,
    gap: 2,
  },
  creatorLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  creatorName: {
    fontSize: 15,
    fontWeight: '800',
  },
  privacyTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  privacyDesc: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  socialUrl: {
    fontSize: 12,
  },
});
