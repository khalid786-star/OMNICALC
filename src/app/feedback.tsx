import * as Clipboard from 'expo-clipboard';
import Constants from 'expo-constants';
import { useLocalSearchParams } from 'expo-router';
import { Check, Copy, MessageSquarePlus, Share2 } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Share, StyleSheet, Text, TextInput, View } from 'react-native';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { BackChip } from '@/components/ui/back-chip';
import { EnterItem } from '@/components/ui/enter-item';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Fonts, Radius } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import { useTransientFlag } from '@/hooks/use-transient-flag';

type FeedbackKind = 'Bug Report' | 'Feature Request' | 'General Feedback';

const FEEDBACK_KINDS: readonly FeedbackKind[] = [
  'Bug Report',
  'Feature Request',
  'General Feedback',
];

function resolveFeedbackKind(raw?: string): FeedbackKind {
  if (raw === 'Feature Request' || raw === 'General Feedback' || raw === 'Bug Report') {
    return raw;
  }
  return 'Bug Report';
}

export default function FeedbackScreen() {
  const params = useLocalSearchParams<{ kind?: string }>();
  const { colors } = useAppContext();

  const [kind, setKind] = useState<FeedbackKind>(() => resolveFeedbackKind(params.kind));
  const [prevParamKind, setPrevParamKind] = useState(params.kind);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
  const { activeKey: copiedKey, trigger: triggerCopied } = useTransientFlag(1600);
  const copied = copiedKey !== null;

  if (params.kind !== prevParamKind) {
    setPrevParamKind(params.kind);
    if (params.kind) {
      setKind(resolveFeedbackKind(params.kind));
    }
  }

  const buildDraftText = () => {
    const version = Constants.expoConfig?.version ?? '1.0.0';
    return [
      `OMNICALC Feedback (${kind})`,
      `App Version: ${version}`,
      `Subject: ${subject.trim()}`,
      '',
      message.trim(),
    ].join('\n');
  };

  const validate = (): boolean => {
    if (!subject.trim()) {
      setErrorText('Please enter a subject.');
      return false;
    }
    if (!message.trim()) {
      setErrorText('Please enter your feedback details.');
      return false;
    }
    setErrorText(null);
    return true;
  };

  const handleShareDraft = async () => {
    if (!validate()) return;
    try {
      await Share.share({
        title: `OMNICALC ${kind}: ${subject.trim()}`,
        message: buildDraftText(),
      });
    } catch {
      Alert.alert(
        'Share Unavailable',
        'Could not open the system share sheet. You can copy the formatted feedback draft instead.'
      );
    }
  };

  const handleCopyDraft = async () => {
    if (!validate()) return;
    await Clipboard.setStringAsync(buildDraftText());
    triggerCopied('draft');
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <BackChip label="Back" />

      <EnterItem index={0}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <MessageSquarePlus size={22} color={colors.primary} strokeWidth={2.2} />
            <Text style={[styles.title, { color: colors.text }]}>Feedback</Text>
          </View>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Prepare a Bug Report, Feature Request, or General Feedback draft using your device’s own share sheet or clipboard.
          </Text>
        </View>
      </EnterItem>

      <EnterItem index={1}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Feedback Type</Text>
          <View style={styles.chipRow}>
            {FEEDBACK_KINDS.map((item) => {
              const active = kind === item;
              return (
                <AnimatedPressable
                  key={item}
                  onPress={() => setKind(item)}
                  pressedScale={0.95}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.primarySoft : colors.backgroundElement,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? colors.primary : colors.textSecondary },
                    ]}>
                    {item}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Subject</Text>
          <TextInput
            value={subject}
            onChangeText={(val) => {
              setSubject(val);
              setErrorText(null);
            }}
            placeholder={`Brief ${kind.toLowerCase()} summary...`}
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              {
                color: colors.text,
                backgroundColor: colors.backgroundElement,
                borderColor: colors.border,
              },
            ]}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Message</Text>
          <TextInput
            value={message}
            onChangeText={(val) => {
              setMessage(val);
              setErrorText(null);
            }}
            multiline
            placeholder="Describe the steps, expected result, or requested feature..."
            placeholderTextColor={colors.textMuted}
            style={[
              styles.multiline,
              {
                color: colors.text,
                backgroundColor: colors.backgroundElement,
                borderColor: colors.border,
              },
            ]}
          />
        </View>

        {errorText ? (
          <View
            style={[
              styles.errorBox,
              { backgroundColor: colors.warningSoft, borderColor: colors.warning },
            ]}>
            <Text style={[styles.errorText, { color: colors.warning }]}>{errorText}</Text>
          </View>
        ) : null}

        <View style={styles.actionsRow}>
          <AnimatedPressable
            onPress={() => void handleShareDraft()}
            pressedScale={0.96}
            style={[
              styles.primaryBtn,
              { backgroundColor: colors.primary },
            ]}>
            <Share2 size={16} color={colors.primaryText} />
            <Text style={[styles.primaryBtnText, { color: colors.primaryText }]}>
              Share Draft
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            onPress={() => void handleCopyDraft()}
            pressedScale={0.96}
            style={[
              styles.secondaryBtn,
              {
                backgroundColor: copied ? colors.successSoft : colors.backgroundElement,
                borderColor: colors.border,
              },
            ]}>
            {copied ? (
              <Check size={16} color={colors.success} />
            ) : (
              <Copy size={16} color={colors.text} />
            )}
            <Text
              style={[
                styles.secondaryBtnText,
                { color: copied ? colors.success : colors.text },
              ]}>
              {copied ? 'Copied' : 'Copy Draft'}
            </Text>
          </AnimatedPressable>
        </View>

        <View style={[styles.noteBox, { backgroundColor: colors.backgroundElement }]}>
          <Text style={[styles.noteText, { color: colors.textSecondary }]}>
            OMNICALC runs 100% offline with no backend server or telemetry. Choosing Share Draft opens your Android share menu so you choose how to send it.
          </Text>
        </View>
      </View>
      </EnterItem>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  backChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  header: {
    gap: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  card: {
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 12,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  input: {
    minHeight: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 14.5,
  },
  multiline: {
    minHeight: 120,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14.5,
    textAlignVertical: 'top',
  },
  errorBox: {
    padding: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  errorText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 13,
    borderRadius: Radius.md,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    fontFamily: Fonts.sans,
  },
  noteBox: {
    padding: 10,
    borderRadius: Radius.md,
  },
  noteText: {
    fontSize: 11.5,
    lineHeight: 16,
  },
});
