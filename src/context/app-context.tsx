import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AppState,
  useColorScheme as useSystemColorScheme,
} from 'react-native';

import {
  getCategoryById,
  type CalculatorCategory,
} from '@/constants/catalog';
import {
  Colors,
  DEFAULT_CUSTOM_HEX,
  normalizeHexColor,
  resolveAccentTokens,
  type AccentColorKey,
  type ThemeColors,
} from '@/constants/theme';
import type { AngleMode } from '@/engines/calculator-engine';
import {
  isClosedContextError,
  resetDatabaseConnection,
} from '@/services/database';
import { triggerHapticPattern } from '@/services/haptic-service';
import {
  getDefaultHapticForSound,
  type HapticPattern,
  type SoundEventName,
} from '@/services/sound-events';
import {
  handleAudioAppStateChange,
  initializeSoundEngine,
  playSoundEffect,
  releaseAllSounds,
  releaseLaunchSounds,
} from '@/services/sound-service';
import {
  addFavourite,
  clearAllLocalData,
  clearAllPreferences,
  createFavouriteUniqueId,
  getAllPreferences,
  getFavouriteByItem,
  listFavourites,
  removeAllFavourites,
  removeFavourite,
  setPreference,
  type AddFavouriteInput,
  type FavouriteItemType,
  type FavouriteRecord,
} from '@/services/favourites-service';
import {
  addHistoryEntry,
  clearHistory,
  deleteHistoryEntry,
  listHistory,
  type AddHistoryInput,
  type HistoryRecord,
} from '@/services/history-service';

export type ThemePreference = 'system' | 'light' | 'dark';
export type TextSizePreference = 'small' | 'medium' | 'large';
export type DefaultCalculatorMode = 'basic' | 'scientific';
export type FormulaDisplayPreference = 'full' | 'compact';
export type StorageStatus = 'loading' | 'ready' | 'unavailable';

const THEME_PREFERENCE_KEY = 'theme_preference';
const ACCENT_COLOR_KEY = 'accent_color';
const CUSTOM_ACCENT_HEX_KEY = 'custom_accent_hex';
const TEXT_SIZE_KEY = 'text_size';
const ANGLE_MODE_KEY = 'angle_mode';
const DECIMAL_PRECISION_KEY = 'decimal_precision';
const SCIENTIFIC_NOTATION_KEY = 'scientific_notation';
const FORMULA_DISPLAY_KEY = 'formula_display';
const DEFAULT_CALCULATOR_MODE_KEY = 'default_calculator_mode';
const THOUSANDS_GROUPING_KEY = 'thousands_grouping';
const HAPTIC_FEEDBACK_KEY = 'haptic_feedback';
const SOUND_ENABLED_KEY = 'sound_enabled';
const SOUND_VOLUME_KEY = 'sound_volume';
const LAUNCH_SOUND_ENABLED_KEY = 'launch_sound_enabled';
const KEYPAD_SOUND_ENABLED_KEY = 'keypad_sound_enabled';
const NAVIGATION_SOUND_ENABLED_KEY = 'navigation_sound_enabled';
const FEEDBACK_SOUND_ENABLED_KEY = 'feedback_sound_enabled';
const ANIMATIONS_ENABLED_KEY = 'animations_enabled';
const AUTO_SAVE_HISTORY_KEY = 'auto_save_history';
const RECENT_FORMULAS_KEY = 'recent_formulas';
const RECENT_CALCULATORS_KEY = 'recent_calculators';
const RECENT_SEARCHES_KEY = 'recent_searches';

const MAX_RECENT_ITEMS = 8;
const MAX_RECENT_FORMULAS = 8;
const MAX_RECENT_SEARCHES = 6;

export interface RecentCalculatorRef {
  categoryId: string;
  topicId?: string;
  visitedAt: string;
}

export const ALLOWED_PRECISIONS = [2, 4, 6, 8] as const;

export const DEFAULT_SETTINGS = {
  themePreference: 'dark' as ThemePreference,
  accentColor: 'blue' as AccentColorKey,
  customAccentHex: DEFAULT_CUSTOM_HEX,
  textSize: 'medium' as TextSizePreference,
  decimalPrecision: 6,
  angleMode: 'DEG' as AngleMode,
  scientificNotation: false,
  formulaDisplay: 'full' as FormulaDisplayPreference,
  defaultCalculatorMode: 'scientific' as DefaultCalculatorMode,
  thousandsGrouping: true,
  hapticFeedback: true,
  soundEnabled: true,
  soundVolume: 0.85,
  launchSoundEnabled: true,
  keypadSoundEnabled: true,
  navigationSoundEnabled: true,
  feedbackSoundEnabled: true,
  animationsEnabled: true,
  autoSaveHistory: true,
} as const;

const VALID_ACCENT_KEYS = new Set<string>([
  'blue',
  'purple',
  'green',
  'orange',
  'red',
  'teal',
  'pink',
  'cyan',
  'custom',
]);

interface AppContextValue {
  themePreference: ThemePreference;
  setThemePreference: (preference: ThemePreference) => void;
  accentColor: AccentColorKey;
  setAccentColor: (accent: AccentColorKey) => void;
  customAccentHex: string;
  setCustomAccent: (rawHex: string) => { ok: true; hex: string } | { ok: false; error: string };
  resetAccentToDefault: () => void;
  textSize: TextSizePreference;
  setTextSize: (size: TextSizePreference) => void;
  textScale: number;
  angleMode: AngleMode;
  setAngleMode: (mode: AngleMode) => void;
  decimalPrecision: number;
  setDecimalPrecision: (precision: number) => void;
  scientificNotation: boolean;
  setScientificNotation: (enabled: boolean) => void;
  formulaDisplay: FormulaDisplayPreference;
  setFormulaDisplay: (mode: FormulaDisplayPreference) => void;
  defaultCalculatorMode: DefaultCalculatorMode;
  setDefaultCalculatorMode: (mode: DefaultCalculatorMode) => void;
  thousandsGrouping: boolean;
  setThousandsGrouping: (enabled: boolean) => void;
  hapticFeedback: boolean;
  setHapticFeedback: (enabled: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  soundVolume: number;
  setSoundVolume: (volume: number) => void;
  launchSoundEnabled: boolean;
  setLaunchSoundEnabled: (enabled: boolean) => void;
  keypadSoundEnabled: boolean;
  setKeypadSoundEnabled: (enabled: boolean) => void;
  navigationSoundEnabled: boolean;
  setNavigationSoundEnabled: (enabled: boolean) => void;
  feedbackSoundEnabled: boolean;
  setFeedbackSoundEnabled: (enabled: boolean) => void;
  restoreDefaultSoundSettings: () => void;
  playSound: (event: SoundEventName) => void;
  releaseStartupAudio: () => void;
  triggerFeedback: (event: SoundEventName | 'none', haptic?: HapticPattern | 'none') => void;
  animationsEnabled: boolean;
  setAnimationsEnabled: (enabled: boolean) => void;
  autoSaveHistory: boolean;
  setAutoSaveHistory: (enabled: boolean) => void;
  storageStatus: StorageStatus;
  storageError: string | null;
  retryStorageHydration: () => Promise<boolean>;
  triggerHaptic: (pattern?: HapticPattern) => void;
  resetSettingsToDefaults: () => Promise<void>;
  deleteAllLocalAppData: () => Promise<void>;
  colorScheme: 'light' | 'dark';
  colors: ThemeColors;
  favourites: FavouriteRecord[];
  favouritesLoaded: boolean;
  isFavourite: (itemType: FavouriteItemType, itemId: string) => boolean;
  toggleFavourite: (input: AddFavouriteInput) => Promise<void>;
  removeFavouriteItem: (itemType: FavouriteItemType, itemId: string) => Promise<void>;
  clearAllFavourites: () => Promise<void>;
  history: HistoryRecord[];
  historyLoaded: boolean;
  recordCalculation: (input: AddHistoryInput) => Promise<void>;
  deleteHistoryItem: (id: string) => Promise<void>;
  clearAllHistory: () => Promise<void>;
  recentCategoryIds: string[];
  recordCategoryVisit: (categoryId: string) => void;
  recentCalculators: RecentCalculatorRef[];
  recordCalculatorVisit: (categoryId: string, topicId?: string) => void;
  recentFormulaIds: string[];
  recordFormulaVisit: (formulaId: string) => void;
  recentSearches: string[];
  recordSearchQuery: (query: string) => void;
  clearSearchHistory: () => void;
  ambientEpochMs: number;
  favouriteCategories: CalculatorCategory[];
  recentCategories: CalculatorCategory[];
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function parseBoolPref(val: string | null, fallback: boolean): boolean {
  if (val === 'true') return true;
  if (val === 'false') return false;
  return fallback;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useSystemColorScheme();

  const [themePreference, setThemePreferenceState] = useState<ThemePreference>(
    DEFAULT_SETTINGS.themePreference
  );
  const [accentColor, setAccentColorState] = useState<AccentColorKey>(
    DEFAULT_SETTINGS.accentColor
  );
  const [customAccentHex, setCustomAccentHexState] = useState<string>(
    DEFAULT_SETTINGS.customAccentHex
  );
  const [textSize, setTextSizeState] = useState<TextSizePreference>(DEFAULT_SETTINGS.textSize);
  const [angleMode, setAngleModeState] = useState<AngleMode>(DEFAULT_SETTINGS.angleMode);
  const [decimalPrecision, setDecimalPrecisionState] = useState<number>(
    DEFAULT_SETTINGS.decimalPrecision
  );
  const [scientificNotation, setScientificNotationState] = useState<boolean>(
    DEFAULT_SETTINGS.scientificNotation
  );
  const [formulaDisplay, setFormulaDisplayState] = useState<FormulaDisplayPreference>(
    DEFAULT_SETTINGS.formulaDisplay
  );
  const [defaultCalculatorMode, setDefaultCalculatorModeState] = useState<DefaultCalculatorMode>(
    DEFAULT_SETTINGS.defaultCalculatorMode
  );
  const [thousandsGrouping, setThousandsGroupingState] = useState<boolean>(
    DEFAULT_SETTINGS.thousandsGrouping
  );
  const [hapticFeedback, setHapticFeedbackState] = useState<boolean>(
    DEFAULT_SETTINGS.hapticFeedback
  );
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(
    DEFAULT_SETTINGS.soundEnabled
  );
  const [soundVolume, setSoundVolumeState] = useState<number>(DEFAULT_SETTINGS.soundVolume);
  const [launchSoundEnabled, setLaunchSoundEnabledState] = useState<boolean>(
    DEFAULT_SETTINGS.launchSoundEnabled
  );
  const [keypadSoundEnabled, setKeypadSoundEnabledState] = useState<boolean>(
    DEFAULT_SETTINGS.keypadSoundEnabled
  );
  const [navigationSoundEnabled, setNavigationSoundEnabledState] = useState<boolean>(
    DEFAULT_SETTINGS.navigationSoundEnabled
  );
  const [feedbackSoundEnabled, setFeedbackSoundEnabledState] = useState<boolean>(
    DEFAULT_SETTINGS.feedbackSoundEnabled
  );
  const [animationsEnabled, setAnimationsEnabledState] = useState<boolean>(
    DEFAULT_SETTINGS.animationsEnabled
  );
  const [autoSaveHistory, setAutoSaveHistoryState] = useState<boolean>(
    DEFAULT_SETTINGS.autoSaveHistory
  );

  const [favourites, setFavourites] = useState<FavouriteRecord[]>([]);
  const [favouritesLoaded, setFavouritesLoaded] = useState(false);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [recentCategoryIds, setRecentCategoryIds] = useState<string[]>([]);
  const [recentCalculators, setRecentCalculators] = useState<RecentCalculatorRef[]>([]);
  const [recentFormulaIds, setRecentFormulaIds] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [storageStatus, setStorageStatus] = useState<StorageStatus>('loading');
  const [storageError, setStorageError] = useState<string | null>(null);
  const [ambientEpochMs] = useState<number>(() => Date.now());

  const mountedRef = useRef(true);
  const pendingTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const writeQueueRef = useRef<Promise<void>>(Promise.resolve());
  const hydrationPromiseRef = useRef<Promise<boolean> | null>(null);
  const didAutoRetryClosedContextRef = useRef(false);
  const favouritesRef = useRef<FavouriteRecord[]>(favourites);
  const feedbackSettingsRef = useRef({
    soundEnabled,
    launchSoundEnabled,
    keypadSoundEnabled,
    navigationSoundEnabled,
    feedbackSoundEnabled,
    soundVolume,
    hapticFeedback,
  });
  const hydrateRef = useRef<() => Promise<boolean>>(() => Promise.resolve(false));

  useEffect(() => {
    favouritesRef.current = favourites;
    feedbackSettingsRef.current = {
      soundEnabled,
      launchSoundEnabled,
      keypadSoundEnabled,
      navigationSoundEnabled,
      feedbackSoundEnabled,
      soundVolume,
      hapticFeedback,
    };
  }, [
    favourites,
    soundEnabled,
    launchSoundEnabled,
    keypadSoundEnabled,
    navigationSoundEnabled,
    feedbackSoundEnabled,
    soundVolume,
    hapticFeedback,
  ]);

  const hydrateFromSqlite = useCallback(async (): Promise<boolean> => {
    if (hydrationPromiseRef.current) {
      return hydrationPromiseRef.current;
    }

    const runHydration = (async (): Promise<boolean> => {
      try {
        // Batch 1: Single SQLite query loads all preferences cleanly without 22 separate IPC calls
        const prefs = await getAllPreferences();
        if (!mountedRef.current) return true;

        const storedTheme = prefs[THEME_PREFERENCE_KEY] ?? null;
        const storedAccent = prefs[ACCENT_COLOR_KEY] ?? null;
        const storedCustomHex = prefs[CUSTOM_ACCENT_HEX_KEY] ?? null;
        const storedTextSize = prefs[TEXT_SIZE_KEY] ?? null;
        const storedAngle = prefs[ANGLE_MODE_KEY] ?? null;
        const storedPrecision = prefs[DECIMAL_PRECISION_KEY] ?? null;
        const storedSciNotation = prefs[SCIENTIFIC_NOTATION_KEY] ?? null;
        const storedFormulaDisplay = prefs[FORMULA_DISPLAY_KEY] ?? null;
        const storedDefaultCalculatorMode = prefs[DEFAULT_CALCULATOR_MODE_KEY] ?? null;
        const storedThousandsGrouping = prefs[THOUSANDS_GROUPING_KEY] ?? null;
        const storedHaptic = prefs[HAPTIC_FEEDBACK_KEY] ?? null;
        const storedSound = prefs[SOUND_ENABLED_KEY] ?? null;
        const storedSoundVolume = prefs[SOUND_VOLUME_KEY] ?? null;
        const storedLaunchSound = prefs[LAUNCH_SOUND_ENABLED_KEY] ?? null;
        const storedKeypadSound = prefs[KEYPAD_SOUND_ENABLED_KEY] ?? null;
        const storedNavigationSound = prefs[NAVIGATION_SOUND_ENABLED_KEY] ?? null;
        const storedFeedbackSound = prefs[FEEDBACK_SOUND_ENABLED_KEY] ?? null;
        const storedAnimations = prefs[ANIMATIONS_ENABLED_KEY] ?? null;
        const storedAutoSaveHistory = prefs[AUTO_SAVE_HISTORY_KEY] ?? null;
        const storedRecentFormulas = prefs[RECENT_FORMULAS_KEY] ?? null;
        const storedRecentCalculators = prefs[RECENT_CALCULATORS_KEY] ?? null;
        const storedRecentSearches = prefs[RECENT_SEARCHES_KEY] ?? null;

        if (storedTheme === 'system' || storedTheme === 'light' || storedTheme === 'dark') {
          setThemePreferenceState(storedTheme);
        }
        if (storedCustomHex) {
          const parsedHex = normalizeHexColor(storedCustomHex);
          if (parsedHex.ok) {
            setCustomAccentHexState(parsedHex.hex);
          }
        }
        if (storedAccent === 'amber') {
          setAccentColorState('orange');
        } else if (storedAccent && VALID_ACCENT_KEYS.has(storedAccent)) {
          setAccentColorState(storedAccent as AccentColorKey);
        }
        if (storedRecentFormulas) {
          try {
            const parsed = JSON.parse(storedRecentFormulas);
            if (Array.isArray(parsed)) {
              setRecentFormulaIds(parsed.filter((x): x is string => typeof x === 'string'));
            }
          } catch {
            // Ignore malformed JSON
          }
        }
        if (storedRecentCalculators) {
          try {
            const parsed = JSON.parse(storedRecentCalculators);
            if (Array.isArray(parsed)) {
              const valid = parsed.filter(
                (x): x is RecentCalculatorRef => Boolean(x && typeof x.categoryId === 'string')
              );
              setRecentCalculators(valid);
              setRecentCategoryIds(
                Array.from(new Set(valid.map((v) => v.categoryId))).slice(0, MAX_RECENT_ITEMS)
              );
            }
          } catch {
            // Ignore malformed JSON
          }
        }
        if (storedRecentSearches) {
          try {
            const parsed = JSON.parse(storedRecentSearches);
            if (Array.isArray(parsed)) {
              setRecentSearches(parsed.filter((x): x is string => typeof x === 'string'));
            }
          } catch {
            // Ignore malformed JSON
          }
        }
        if (storedTextSize === 'small' || storedTextSize === 'medium' || storedTextSize === 'large') {
          setTextSizeState(storedTextSize);
        }
        if (storedAngle === 'DEG' || storedAngle === 'RAD') {
          setAngleModeState(storedAngle);
        }
        if (storedPrecision !== null) {
          const parsedPrecision = Number(storedPrecision);
          if (Number.isInteger(parsedPrecision) && parsedPrecision >= 0 && parsedPrecision <= 12) {
            setDecimalPrecisionState(parsedPrecision);
          }
        }
        setScientificNotationState(
          parseBoolPref(storedSciNotation, DEFAULT_SETTINGS.scientificNotation)
        );
        if (storedFormulaDisplay === 'full' || storedFormulaDisplay === 'compact') {
          setFormulaDisplayState(storedFormulaDisplay);
        }
        if (storedDefaultCalculatorMode === 'basic' || storedDefaultCalculatorMode === 'scientific') {
          setDefaultCalculatorModeState(storedDefaultCalculatorMode);
        }
        setThousandsGroupingState(
          parseBoolPref(storedThousandsGrouping, DEFAULT_SETTINGS.thousandsGrouping)
        );
        setHapticFeedbackState(parseBoolPref(storedHaptic, DEFAULT_SETTINGS.hapticFeedback));
        setSoundEnabledState(parseBoolPref(storedSound, DEFAULT_SETTINGS.soundEnabled));
        if (storedSoundVolume !== null) {
          const parsedVol = Number(storedSoundVolume);
          if (Number.isFinite(parsedVol) && parsedVol >= 0 && parsedVol <= 1) {
            setSoundVolumeState(parsedVol);
          }
        }
        setLaunchSoundEnabledState(
          parseBoolPref(storedLaunchSound, DEFAULT_SETTINGS.launchSoundEnabled)
        );
        setKeypadSoundEnabledState(
          parseBoolPref(storedKeypadSound, DEFAULT_SETTINGS.keypadSoundEnabled)
        );
        setNavigationSoundEnabledState(
          parseBoolPref(storedNavigationSound, DEFAULT_SETTINGS.navigationSoundEnabled)
        );
        setFeedbackSoundEnabledState(
          parseBoolPref(storedFeedbackSound, DEFAULT_SETTINGS.feedbackSoundEnabled)
        );
        setAnimationsEnabledState(
          parseBoolPref(storedAnimations, DEFAULT_SETTINGS.animationsEnabled)
        );
        setAutoSaveHistoryState(
          parseBoolPref(storedAutoSaveHistory, DEFAULT_SETTINGS.autoSaveHistory)
        );

        // Batch 2: Load Favourites and History asynchronously without delaying preferences
        const [storedFavourites, storedHistory] = await Promise.all([
          listFavourites(),
          listHistory(),
        ]);
        if (!mountedRef.current) return true;

        setFavourites(storedFavourites);
        setHistory(storedHistory);
        setStorageStatus('ready');
        setStorageError(null);
        return true;
      } catch (error) {
        if (isClosedContextError(error) && !didAutoRetryClosedContextRef.current && mountedRef.current) {
          didAutoRetryClosedContextRef.current = true;
          await resetDatabaseConnection();
          const retryTimer = setTimeout(() => {
            pendingTimersRef.current.delete(retryTimer);
            if (mountedRef.current) {
              void hydrateRef.current();
            }
          }, 350);
          pendingTimersRef.current.add(retryTimer);
          return false;
        }
        const msg = error instanceof Error ? error.message : String(error);
        console.warn('OMNICALC local database unavailable:', msg);
        if (mountedRef.current) {
          setStorageStatus('unavailable');
          setStorageError(msg);
        }
        return false;
      } finally {
        hydrationPromiseRef.current = null;
        if (mountedRef.current) {
          setFavouritesLoaded(true);
          setHistoryLoaded(true);
        }
      }
    })();

    hydrationPromiseRef.current = runHydration;
    return runHydration;
  }, []);

  useEffect(() => {
    hydrateRef.current = hydrateFromSqlite;
  }, [hydrateFromSqlite]);

  useEffect(() => {
    mountedRef.current = true;
    const timers = pendingTimersRef.current;
    void hydrateFromSqlite();
    const audioRaf = requestAnimationFrame(() => {
      void initializeSoundEngine(false).catch(() => {
        // Non-blocking fallback
      });
    });
    const appStateSub = AppState.addEventListener('change', handleAudioAppStateChange);
    return () => {
      mountedRef.current = false;
      for (const timer of timers) {
        clearTimeout(timer);
      }
      timers.clear();
      cancelAnimationFrame(audioRaf);
      appStateSub.remove();
      releaseAllSounds();
    };
  }, [hydrateFromSqlite]);

  const retryStorageHydration = useCallback(async () => {
    setStorageStatus('loading');
    setStorageError(null);
    return hydrateFromSqlite();
  }, [hydrateFromSqlite]);

  const enqueueWrite = useCallback((task: () => Promise<void>) => {
    const next = writeQueueRef.current.then(async () => {
      try {
        await task();
        if (mountedRef.current) {
          setStorageStatus('ready');
          setStorageError(null);
        }
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        console.warn('OMNICALC local database write error:', msg);
        if (mountedRef.current) {
          setStorageStatus('unavailable');
          setStorageError(msg);
        }
      }
    });
    writeQueueRef.current = next;
    return next;
  }, []);

  const setThemePreference = useCallback(
    (preference: ThemePreference) => {
      setThemePreferenceState(preference);
      void enqueueWrite(() => setPreference(THEME_PREFERENCE_KEY, preference));
    },
    [enqueueWrite]
  );

  const setAccentColor = useCallback(
    (accent: AccentColorKey) => {
      setAccentColorState(accent);
      void enqueueWrite(() => setPreference(ACCENT_COLOR_KEY, accent));
    },
    [enqueueWrite]
  );

  const setTextSize = useCallback(
    (size: TextSizePreference) => {
      setTextSizeState(size);
      void enqueueWrite(() => setPreference(TEXT_SIZE_KEY, size));
    },
    [enqueueWrite]
  );

  const setAngleMode = useCallback(
    (mode: AngleMode) => {
      setAngleModeState(mode);
      void enqueueWrite(() => setPreference(ANGLE_MODE_KEY, mode));
    },
    [enqueueWrite]
  );

  const setDecimalPrecision = useCallback(
    (precision: number) => {
      const clamped = Math.max(0, Math.min(12, Math.floor(precision)));
      setDecimalPrecisionState(clamped);
      void enqueueWrite(() => setPreference(DECIMAL_PRECISION_KEY, String(clamped)));
    },
    [enqueueWrite]
  );

  const setScientificNotation = useCallback(
    (enabled: boolean) => {
      setScientificNotationState(enabled);
      void enqueueWrite(() => setPreference(SCIENTIFIC_NOTATION_KEY, String(enabled)));
    },
    [enqueueWrite]
  );

  const setFormulaDisplay = useCallback(
    (mode: FormulaDisplayPreference) => {
      setFormulaDisplayState(mode);
      void enqueueWrite(() => setPreference(FORMULA_DISPLAY_KEY, mode));
    },
    [enqueueWrite]
  );

  const setDefaultCalculatorMode = useCallback(
    (mode: DefaultCalculatorMode) => {
      setDefaultCalculatorModeState(mode);
      void enqueueWrite(() => setPreference(DEFAULT_CALCULATOR_MODE_KEY, mode));
    },
    [enqueueWrite]
  );

  const setThousandsGrouping = useCallback(
    (enabled: boolean) => {
      setThousandsGroupingState(enabled);
      void enqueueWrite(() => setPreference(THOUSANDS_GROUPING_KEY, String(enabled)));
    },
    [enqueueWrite]
  );

  const setHapticFeedback = useCallback(
    (enabled: boolean) => {
      setHapticFeedbackState(enabled);
      void enqueueWrite(() => setPreference(HAPTIC_FEEDBACK_KEY, String(enabled)));
    },
    [enqueueWrite]
  );

  const setSoundEnabled = useCallback(
    (enabled: boolean) => {
      setSoundEnabledState(enabled);
      void enqueueWrite(() => setPreference(SOUND_ENABLED_KEY, String(enabled)));
    },
    [enqueueWrite]
  );

  const setSoundVolume = useCallback(
    (volume: number) => {
      const clamped = Math.max(0, Math.min(1, Math.round(volume * 100) / 100));
      setSoundVolumeState(clamped);
      void enqueueWrite(() => setPreference(SOUND_VOLUME_KEY, String(clamped)));
    },
    [enqueueWrite]
  );

  const setLaunchSoundEnabled = useCallback(
    (enabled: boolean) => {
      setLaunchSoundEnabledState(enabled);
      void enqueueWrite(() => setPreference(LAUNCH_SOUND_ENABLED_KEY, String(enabled)));
    },
    [enqueueWrite]
  );

  const setKeypadSoundEnabled = useCallback(
    (enabled: boolean) => {
      setKeypadSoundEnabledState(enabled);
      void enqueueWrite(() => setPreference(KEYPAD_SOUND_ENABLED_KEY, String(enabled)));
    },
    [enqueueWrite]
  );

  const setNavigationSoundEnabled = useCallback(
    (enabled: boolean) => {
      setNavigationSoundEnabledState(enabled);
      void enqueueWrite(() => setPreference(NAVIGATION_SOUND_ENABLED_KEY, String(enabled)));
    },
    [enqueueWrite]
  );

  const setFeedbackSoundEnabled = useCallback(
    (enabled: boolean) => {
      setFeedbackSoundEnabledState(enabled);
      void enqueueWrite(() => setPreference(FEEDBACK_SOUND_ENABLED_KEY, String(enabled)));
    },
    [enqueueWrite]
  );

  const restoreDefaultSoundSettings = useCallback(() => {
    setSoundEnabledState(DEFAULT_SETTINGS.soundEnabled);
    setHapticFeedbackState(DEFAULT_SETTINGS.hapticFeedback);
    setSoundVolumeState(DEFAULT_SETTINGS.soundVolume);
    setLaunchSoundEnabledState(DEFAULT_SETTINGS.launchSoundEnabled);
    setKeypadSoundEnabledState(DEFAULT_SETTINGS.keypadSoundEnabled);
    setNavigationSoundEnabledState(DEFAULT_SETTINGS.navigationSoundEnabled);
    setFeedbackSoundEnabledState(DEFAULT_SETTINGS.feedbackSoundEnabled);
    void enqueueWrite(async () => {
      await setPreference(SOUND_ENABLED_KEY, String(DEFAULT_SETTINGS.soundEnabled));
      await setPreference(HAPTIC_FEEDBACK_KEY, String(DEFAULT_SETTINGS.hapticFeedback));
      await setPreference(SOUND_VOLUME_KEY, String(DEFAULT_SETTINGS.soundVolume));
      await setPreference(LAUNCH_SOUND_ENABLED_KEY, String(DEFAULT_SETTINGS.launchSoundEnabled));
      await setPreference(KEYPAD_SOUND_ENABLED_KEY, String(DEFAULT_SETTINGS.keypadSoundEnabled));
      await setPreference(
        NAVIGATION_SOUND_ENABLED_KEY,
        String(DEFAULT_SETTINGS.navigationSoundEnabled)
      );
      await setPreference(FEEDBACK_SOUND_ENABLED_KEY, String(DEFAULT_SETTINGS.feedbackSoundEnabled));
    });
  }, [enqueueWrite]);

  const setAnimationsEnabled = useCallback(
    (enabled: boolean) => {
      setAnimationsEnabledState(enabled);
      void enqueueWrite(() => setPreference(ANIMATIONS_ENABLED_KEY, String(enabled)));
    },
    [enqueueWrite]
  );

  const setAutoSaveHistory = useCallback(
    (enabled: boolean) => {
      setAutoSaveHistoryState(enabled);
      void enqueueWrite(() => setPreference(AUTO_SAVE_HISTORY_KEY, String(enabled)));
    },
    [enqueueWrite]
  );

  const playSound = useCallback((event: SoundEventName) => {
    const cfg = feedbackSettingsRef.current;
    playSoundEffect(event, {
      soundEnabled: cfg.soundEnabled,
      launchSoundEnabled: cfg.launchSoundEnabled,
      keypadSoundEnabled: cfg.keypadSoundEnabled,
      navigationSoundEnabled: cfg.navigationSoundEnabled,
      feedbackSoundEnabled: cfg.feedbackSoundEnabled,
      volume: cfg.soundVolume,
    });
  }, []);

  const releaseStartupAudio = useCallback(() => {
    releaseLaunchSounds();
  }, []);

  const triggerHaptic = useCallback((pattern: HapticPattern = 'light') => {
    triggerHapticPattern(pattern, feedbackSettingsRef.current.hapticFeedback);
  }, []);

  const triggerFeedback = useCallback(
    (event: SoundEventName | 'none', haptic?: HapticPattern | 'none') => {
      const cfg = feedbackSettingsRef.current;
      if (event !== 'none') {
        playSoundEffect(event, {
          soundEnabled: cfg.soundEnabled,
          launchSoundEnabled: cfg.launchSoundEnabled,
          keypadSoundEnabled: cfg.keypadSoundEnabled,
          navigationSoundEnabled: cfg.navigationSoundEnabled,
          feedbackSoundEnabled: cfg.feedbackSoundEnabled,
          volume: cfg.soundVolume,
        });
      }
      const resolvedHaptic =
        haptic ?? (event === 'none' ? 'none' : getDefaultHapticForSound(event));
      if (resolvedHaptic !== 'none') {
        triggerHapticPattern(resolvedHaptic, cfg.hapticFeedback);
      }
    },
    []
  );

  const setCustomAccent = useCallback(
    (rawHex: string) => {
      const parsed = normalizeHexColor(rawHex);
      if (!parsed.ok) return parsed;
      setCustomAccentHexState(parsed.hex);
      setAccentColorState('custom');
      void enqueueWrite(async () => {
        await setPreference(CUSTOM_ACCENT_HEX_KEY, parsed.hex);
        await setPreference(ACCENT_COLOR_KEY, 'custom');
      });
      return parsed;
    },
    [enqueueWrite]
  );

  const resetAccentToDefault = useCallback(() => {
    setAccentColorState(DEFAULT_SETTINGS.accentColor);
    setCustomAccentHexState(DEFAULT_SETTINGS.customAccentHex);
    void enqueueWrite(async () => {
      await setPreference(ACCENT_COLOR_KEY, DEFAULT_SETTINGS.accentColor);
      await setPreference(CUSTOM_ACCENT_HEX_KEY, DEFAULT_SETTINGS.customAccentHex);
    });
  }, [enqueueWrite]);

  const applyDefaultSettingsState = useCallback(() => {
    setThemePreferenceState(DEFAULT_SETTINGS.themePreference);
    setAccentColorState(DEFAULT_SETTINGS.accentColor);
    setCustomAccentHexState(DEFAULT_SETTINGS.customAccentHex);
    setTextSizeState(DEFAULT_SETTINGS.textSize);
    setDecimalPrecisionState(DEFAULT_SETTINGS.decimalPrecision);
    setAngleModeState(DEFAULT_SETTINGS.angleMode);
    setScientificNotationState(DEFAULT_SETTINGS.scientificNotation);
    setFormulaDisplayState(DEFAULT_SETTINGS.formulaDisplay);
    setDefaultCalculatorModeState(DEFAULT_SETTINGS.defaultCalculatorMode);
    setThousandsGroupingState(DEFAULT_SETTINGS.thousandsGrouping);
    setHapticFeedbackState(DEFAULT_SETTINGS.hapticFeedback);
    setSoundEnabledState(DEFAULT_SETTINGS.soundEnabled);
    setSoundVolumeState(DEFAULT_SETTINGS.soundVolume);
    setLaunchSoundEnabledState(DEFAULT_SETTINGS.launchSoundEnabled);
    setKeypadSoundEnabledState(DEFAULT_SETTINGS.keypadSoundEnabled);
    setNavigationSoundEnabledState(DEFAULT_SETTINGS.navigationSoundEnabled);
    setFeedbackSoundEnabledState(DEFAULT_SETTINGS.feedbackSoundEnabled);
    setAnimationsEnabledState(DEFAULT_SETTINGS.animationsEnabled);
    setAutoSaveHistoryState(DEFAULT_SETTINGS.autoSaveHistory);
  }, []);

  const resetSettingsToDefaults = useCallback(async () => {
    applyDefaultSettingsState();
    await enqueueWrite(async () => {
      await clearAllPreferences();
    });
  }, [applyDefaultSettingsState, enqueueWrite]);

  const deleteAllLocalAppData = useCallback(async () => {
    applyDefaultSettingsState();
    setFavourites([]);
    setHistory([]);
    setRecentCategoryIds([]);
    setRecentCalculators([]);
    setRecentFormulaIds([]);
    setRecentSearches([]);
    await enqueueWrite(async () => {
      await clearAllLocalData();
    });
  }, [applyDefaultSettingsState, enqueueWrite]);

  const colorScheme: 'light' | 'dark' =
    themePreference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : themePreference;

  const colors = useMemo<ThemeColors>(() => {
    const base = Colors[colorScheme];
    const accentPalette = resolveAccentTokens(accentColor, customAccentHex, colorScheme);
    return {
      ...base,
      primary: accentPalette.primary,
      primarySoft: accentPalette.primarySoft,
      primaryText: accentPalette.primaryText,
    };
  }, [accentColor, colorScheme, customAccentHex]);

  const textScale = textSize === 'small' ? 0.92 : textSize === 'large' ? 1.1 : 1;

  const isFavourite = useCallback(
    (itemType: FavouriteItemType, itemId: string) => {
      const targetId = createFavouriteUniqueId(itemType, itemId);
      return favourites.some(
        (fav) => fav.id === targetId || (fav.itemType === itemType && fav.itemId === itemId)
      );
    },
    [favourites]
  );

  const toggleFavourite = useCallback(
    async (input: AddFavouriteInput) => {
      const targetId = createFavouriteUniqueId(input.itemType, input.itemId);
      const currentlyStarred = favouritesRef.current.some(
        (fav) =>
          fav.id === targetId ||
          (fav.itemType === input.itemType && fav.itemId === input.itemId)
      );

      if (currentlyStarred) {
        setFavourites((prev) =>
          prev.filter(
            (fav) =>
              fav.id !== targetId &&
              !(fav.itemType === input.itemType && fav.itemId === input.itemId)
          )
        );
      } else {
        const optimisticRecord: FavouriteRecord = {
          id: targetId,
          itemId: input.itemId,
          itemType: input.itemType,
          title: input.title,
          subtitle: input.subtitle ?? null,
          moduleId: input.moduleId ?? null,
          categoryId: input.categoryId ?? null,
          createdAt: new Date().toISOString(),
        };
        setFavourites((prev) => {
          const exists = prev.some((fav) => fav.id === targetId);
          return exists ? prev : [optimisticRecord, ...prev];
        });
      }

      await enqueueWrite(async () => {
        const persisted = await getFavouriteByItem(input.itemType, input.itemId);
        if (persisted) {
          await removeFavourite(input.itemType, input.itemId);
        } else {
          await addFavourite(input);
        }
        const refreshed = await listFavourites();
        if (mountedRef.current) {
          setFavourites(refreshed);
        }
      });
    },
    [enqueueWrite]
  );

  const removeFavouriteItem = useCallback(
    async (itemType: FavouriteItemType, itemId: string) => {
      const targetId = createFavouriteUniqueId(itemType, itemId);
      setFavourites((prev) =>
        prev.filter(
          (fav) =>
            fav.id !== targetId && !(fav.itemType === itemType && fav.itemId === itemId)
        )
      );

      await enqueueWrite(async () => {
        await removeFavourite(itemType, itemId);
        const refreshed = await listFavourites();
        if (mountedRef.current) {
          setFavourites(refreshed);
        }
      });
    },
    [enqueueWrite]
  );

  const clearAllFavourites = useCallback(async () => {
    setFavourites([]);
    await enqueueWrite(async () => {
      await removeAllFavourites();
      if (mountedRef.current) {
        setFavourites([]);
      }
    });
  }, [enqueueWrite]);

  const recordCalculation = useCallback(
    async (input: AddHistoryInput) => {
      if (!autoSaveHistory) return;
      await enqueueWrite(async () => {
        const saved = await addHistoryEntry(input);
        if (mountedRef.current) {
          setHistory((prev) => [saved, ...prev]);
        }
      });
    },
    [autoSaveHistory, enqueueWrite]
  );

  const deleteHistoryItem = useCallback(
    async (id: string) => {
      setHistory((prev) => prev.filter((item) => item.id !== id));
      await enqueueWrite(async () => {
        await deleteHistoryEntry(id);
        const refreshed = await listHistory();
        if (mountedRef.current) {
          setHistory(refreshed);
        }
      });
    },
    [enqueueWrite]
  );

  const clearAllHistory = useCallback(async () => {
    setHistory([]);
    await enqueueWrite(async () => {
      await clearHistory();
      if (mountedRef.current) {
        setHistory([]);
      }
    });
  }, [enqueueWrite]);

  const recordCalculatorVisit = useCallback(
    (categoryId: string, topicId?: string) => {
      const timer = setTimeout(() => {
        pendingTimersRef.current.delete(timer);
        if (!mountedRef.current) return;
        setRecentCategoryIds((prev) => {
          if (prev[0] === categoryId) return prev;
          return [categoryId, ...prev.filter((id) => id !== categoryId)].slice(0, MAX_RECENT_ITEMS);
        });
        setRecentCalculators((prev) => {
          const top = prev[0];
          if (top && top.categoryId === categoryId && (top.topicId ?? '') === (topicId ?? '')) {
            return prev;
          }
          const entry: RecentCalculatorRef = {
            categoryId,
            topicId,
            visitedAt: new Date().toISOString(),
          };
          const filtered = prev.filter(
            (item) => !(item.categoryId === categoryId && (item.topicId ?? '') === (topicId ?? ''))
          );
          const next = [entry, ...filtered].slice(0, MAX_RECENT_ITEMS);
          void enqueueWrite(() => setPreference(RECENT_CALCULATORS_KEY, JSON.stringify(next)));
          return next;
        });
      }, 200);
      pendingTimersRef.current.add(timer);
    },
    [enqueueWrite]
  );

  const recordCategoryVisit = useCallback(
    (categoryId: string) => {
      recordCalculatorVisit(categoryId);
    },
    [recordCalculatorVisit]
  );

  const recordSearchQuery = useCallback(
    (rawQuery: string) => {
      const cleaned = rawQuery.trim();
      if (cleaned.length < 2) return;
      setRecentSearches((prev) => {
        const next = [
          cleaned,
          ...prev.filter((item) => item.toLowerCase() !== cleaned.toLowerCase()),
        ].slice(0, MAX_RECENT_SEARCHES);
        void enqueueWrite(() => setPreference(RECENT_SEARCHES_KEY, JSON.stringify(next)));
        return next;
      });
    },
    [enqueueWrite]
  );

  const clearSearchHistory = useCallback(() => {
    setRecentSearches([]);
    void enqueueWrite(() => setPreference(RECENT_SEARCHES_KEY, '[]'));
  }, [enqueueWrite]);

  const recordFormulaVisit = useCallback(
    (formulaId: string) => {
      const timer = setTimeout(() => {
        pendingTimersRef.current.delete(timer);
        if (!mountedRef.current) return;
        setRecentFormulaIds((prev) => {
          if (prev[0] === formulaId) return prev;
          const next = [formulaId, ...prev.filter((id) => id !== formulaId)].slice(
            0,
            MAX_RECENT_FORMULAS
          );
          void enqueueWrite(() => setPreference(RECENT_FORMULAS_KEY, JSON.stringify(next)));
          return next;
        });
      }, 200);
      pendingTimersRef.current.add(timer);
    },
    [enqueueWrite]
  );

  const favouriteCategories = useMemo(
    () =>
      favourites
        .filter((fav) => fav.itemType === 'category')
        .map((fav) => getCategoryById(fav.itemId))
        .filter((cat): cat is CalculatorCategory => Boolean(cat)),
    [favourites]
  );

  const recentCategories = useMemo(
    () =>
      recentCategoryIds
        .map((id) => getCategoryById(id))
        .filter((cat): cat is CalculatorCategory => Boolean(cat)),
    [recentCategoryIds]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      themePreference,
      setThemePreference,
      accentColor,
      setAccentColor,
      customAccentHex,
      setCustomAccent,
      resetAccentToDefault,
      textSize,
      setTextSize,
      textScale,
      angleMode,
      setAngleMode,
      decimalPrecision,
      setDecimalPrecision,
      scientificNotation,
      setScientificNotation,
      formulaDisplay,
      setFormulaDisplay,
      defaultCalculatorMode,
      setDefaultCalculatorMode,
      thousandsGrouping,
      setThousandsGrouping,
      hapticFeedback,
      setHapticFeedback,
      soundEnabled,
      setSoundEnabled,
      soundVolume,
      setSoundVolume,
      launchSoundEnabled,
      setLaunchSoundEnabled,
      keypadSoundEnabled,
      setKeypadSoundEnabled,
      navigationSoundEnabled,
      setNavigationSoundEnabled,
      feedbackSoundEnabled,
      setFeedbackSoundEnabled,
      restoreDefaultSoundSettings,
      playSound,
      releaseStartupAudio,
      triggerFeedback,
      animationsEnabled,
      setAnimationsEnabled,
      autoSaveHistory,
      setAutoSaveHistory,
      storageStatus,
      storageError,
      retryStorageHydration,
      triggerHaptic,
      resetSettingsToDefaults,
      deleteAllLocalAppData,
      colorScheme,
      colors,
      favourites,
      favouritesLoaded,
      isFavourite,
      toggleFavourite,
      removeFavouriteItem,
      clearAllFavourites,
      history,
      historyLoaded,
      recordCalculation,
      deleteHistoryItem,
      clearAllHistory,
      recentCategoryIds,
      recordCategoryVisit,
      recentCalculators,
      recordCalculatorVisit,
      recentFormulaIds,
      recordFormulaVisit,
      recentSearches,
      recordSearchQuery,
      clearSearchHistory,
      ambientEpochMs,
      favouriteCategories,
      recentCategories,
    }),
    [
      themePreference,
      setThemePreference,
      accentColor,
      setAccentColor,
      customAccentHex,
      setCustomAccent,
      resetAccentToDefault,
      textSize,
      setTextSize,
      textScale,
      angleMode,
      setAngleMode,
      decimalPrecision,
      setDecimalPrecision,
      scientificNotation,
      setScientificNotation,
      formulaDisplay,
      setFormulaDisplay,
      defaultCalculatorMode,
      setDefaultCalculatorMode,
      thousandsGrouping,
      setThousandsGrouping,
      hapticFeedback,
      setHapticFeedback,
      soundEnabled,
      setSoundEnabled,
      soundVolume,
      setSoundVolume,
      launchSoundEnabled,
      setLaunchSoundEnabled,
      keypadSoundEnabled,
      setKeypadSoundEnabled,
      navigationSoundEnabled,
      setNavigationSoundEnabled,
      feedbackSoundEnabled,
      setFeedbackSoundEnabled,
      restoreDefaultSoundSettings,
      playSound,
      releaseStartupAudio,
      triggerFeedback,
      animationsEnabled,
      setAnimationsEnabled,
      autoSaveHistory,
      setAutoSaveHistory,
      storageStatus,
      storageError,
      retryStorageHydration,
      triggerHaptic,
      resetSettingsToDefaults,
      deleteAllLocalAppData,
      colorScheme,
      colors,
      favourites,
      favouritesLoaded,
      isFavourite,
      toggleFavourite,
      removeFavouriteItem,
      clearAllFavourites,
      history,
      historyLoaded,
      recordCalculation,
      deleteHistoryItem,
      clearAllHistory,
      recentCategoryIds,
      recordCategoryVisit,
      recentCalculators,
      recordCalculatorVisit,
      recentFormulaIds,
      recordFormulaVisit,
      recentSearches,
      recordSearchQuery,
      clearSearchHistory,
      ambientEpochMs,
      favouriteCategories,
      recentCategories,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return ctx;
}

export function useOptionalAppContext(): AppContextValue | undefined {
  return useContext(AppContext);
}
