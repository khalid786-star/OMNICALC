import React from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewProps } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { CinematicAmbientBackground } from '@/components/ui/cinematic-ambient-background';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface ScreenContainerProps {
  children: React.ReactNode;
  edges?: Edge[];
  scrollable?: boolean;
  bottomPadding?: number;
  scrollProps?: Omit<ScrollViewProps, 'contentContainerStyle'>;
}

export function ScreenContainer({
  children,
  edges = ['top', 'left', 'right'],
  scrollable = true,
  bottomPadding = Spacing.five,
  scrollProps,
}: ScreenContainerProps) {
  const colors = useTheme();

  if (!scrollable) {
    return (
      <SafeAreaView edges={edges} style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <CinematicAmbientBackground />
        <View style={[styles.nonScrollInner, { paddingBottom: bottomPadding }]}>{children}</View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={edges} style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <CinematicAmbientBackground />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        {...scrollProps}>
        <View style={styles.inner}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    paddingTop: Spacing.three,
    paddingHorizontal: Spacing.three,
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.four,
  },
  nonScrollInner: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingTop: Spacing.three,
    paddingHorizontal: Spacing.three,
  },
});
