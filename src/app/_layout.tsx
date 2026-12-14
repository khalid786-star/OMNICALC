import { DarkTheme, DefaultTheme, Stack, ThemeProvider, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { LaunchSplashOverlay } from '@/components/ui/launch-splash-overlay';
import { stackMotionOptions, useMotionEnabled } from '@/constants/motion';
import { AppProvider, useAppContext } from '@/context/app-context';

SplashScreen.preventAutoHideAsync().catch(() => {
  // Ignore if splash screen was already hidden
});

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={boundaryStyles.root}>
      <View style={boundaryStyles.card}>
        <Text style={boundaryStyles.title}>OMNICALC Recovery</Text>
        <Text style={boundaryStyles.message}>
          {error?.message || 'An unexpected error interrupted this screen.'}
        </Text>
        <Pressable
          onPress={retry}
          accessibilityRole="button"
          accessibilityLabel="Retry loading OMNICALC"
          style={({ pressed }) => [boundaryStyles.retryBtn, { opacity: pressed ? 0.8 : 1 }]}>
          <Text style={boundaryStyles.retryText}>Try Again</Text>
        </Pressable>
      </View>
    </View>
  );
}

function RootNavigator() {
  const { colorScheme, colors, storageStatus, storageError, retryStorageHydration } = useAppContext();
  const motionEnabled = useMotionEnabled();
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      SplashScreen.hideAsync().catch(() => {
        // Ignore if splash screen is not active
      });
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const navigationTheme =
    colorScheme === 'dark'
      ? {
          ...DarkTheme,
          colors: {
            ...DarkTheme.colors,
            primary: colors.primary,
            background: colors.background,
            card: colors.surface,
            text: colors.text,
            border: colors.border,
          },
        }
      : {
          ...DefaultTheme,
          colors: {
            ...DefaultTheme.colors,
            primary: colors.primary,
            background: colors.background,
            card: colors.surface,
            text: colors.text,
            border: colors.border,
          },
        };

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          ...stackMotionOptions(motionEnabled),
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, animation: 'none' }} />
        <Stack.Screen name="scientific-calculator" options={{ headerShown: false }} />
        <Stack.Screen name="favourites" options={{ headerShown: false }} />
        <Stack.Screen name="module/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="category/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="calculator/[categoryId]/[topicId]" options={{ headerShown: false }} />
        <Stack.Screen name="formula/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="help" options={{ headerShown: false }} />
        <Stack.Screen name="feedback" options={{ headerShown: false }} />
        <Stack.Screen name="about" options={{ headerShown: false }} />
        <Stack.Screen name="settings/appearance" options={{ headerShown: false }} />
        <Stack.Screen name="settings/accent-color" options={{ headerShown: false }} />
        <Stack.Screen name="settings/animations" options={{ headerShown: false }} />
        <Stack.Screen name="settings/angle-mode" options={{ headerShown: false }} />
        <Stack.Screen name="settings/precision" options={{ headerShown: false }} />
        <Stack.Screen name="settings/haptics" options={{ headerShown: false }} />
        <Stack.Screen name="settings/history-preferences" options={{ headerShown: false }} />
        <Stack.Screen name="settings/storage" options={{ headerShown: false }} />
        <Stack.Screen name="settings/clear-history" options={{ headerShown: false }} />
        <Stack.Screen name="settings/privacy" options={{ headerShown: false }} />
        <Stack.Screen name="settings/version" options={{ headerShown: false }} />
      </Stack>
      {storageStatus === 'unavailable' && !bannerDismissed ? (
        <View style={boundaryStyles.recoveryBanner} accessibilityRole="alert">
          <View style={boundaryStyles.recoveryTextCol}>
            <Text style={boundaryStyles.recoveryTitle}>SQLite Storage Unavailable</Text>
            <Text style={boundaryStyles.recoveryMessage} numberOfLines={2}>
              {storageError ||
                'Calculators still work in memory. Use a matching Expo Go SDK 58 client or development/APK build for persistent storage.'}
            </Text>
          </View>
          <Pressable
            onPress={() => {
              void retryStorageHydration();
            }}
            accessibilityRole="button"
            accessibilityLabel="Retry SQLite database connection"
            style={boundaryStyles.recoveryRetryBtn}>
            <Text style={boundaryStyles.recoveryBtnText}>Retry</Text>
          </Pressable>
          <Pressable
            onPress={() => setBannerDismissed(true)}
            accessibilityRole="button"
            accessibilityLabel="Dismiss storage alert"
            style={boundaryStyles.recoveryDismissBtn}>
            <Text style={boundaryStyles.recoveryDismissText}>✕</Text>
          </Pressable>
        </View>
      ) : null}
      <LaunchSplashOverlay />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProvider>
        <RootNavigator />
      </AppProvider>
    </GestureHandlerRootView>
  );
}

const boundaryStyles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#050B20',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#10254B',
    borderColor: 'rgba(18, 217, 255, 0.35)',
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
    gap: 12,
    alignItems: 'center',
  },
  title: {
    color: '#F5F8FF',
    fontSize: 19,
    fontWeight: '800',
  },
  message: {
    color: '#A9B9D8',
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: 4,
    backgroundColor: '#087BFF',
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 12,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  recoveryBanner: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 78,
    backgroundColor: '#10254B',
    borderColor: 'rgba(18, 217, 255, 0.45)',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    zIndex: 90,
  },
  recoveryTextCol: {
    flex: 1,
    gap: 2,
  },
  recoveryTitle: {
    color: '#F5F8FF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  recoveryMessage: {
    color: '#A9B9D8',
    fontSize: 11,
    lineHeight: 15,
  },
  recoveryRetryBtn: {
    backgroundColor: '#087BFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  recoveryBtnText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  recoveryDismissBtn: {
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  recoveryDismissText: {
    color: '#A9B9D8',
    fontSize: 13,
    fontWeight: '700',
  },
});
