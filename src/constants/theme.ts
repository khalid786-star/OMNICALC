import '@/global.css';

import { Platform } from 'react-native';

export type ModuleAccentKey = 'scientific' | 'engineering' | 'math' | 'formulas';

export const Colors = {
  light: {
    text: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#64748B',
    background: '#F5F7FA',
    surface: '#FFFFFF',
    backgroundElement: '#EEF2F6',
    backgroundSelected: '#E2E8F0',
    border: '#DCE3EC',
    borderSubtle: '#E8EDF3',
    primary: '#1D4ED8',
    primarySoft: '#DBEAFE',
    primaryText: '#FFFFFF',
    success: '#0F766E',
    successSoft: '#CCFBF1',
    warning: '#B45309',
    warningSoft: '#FEF3C7',
    star: '#F59E0B',
    starSoft: '#FEF3C7',
    tabBarBackground: '#FFFFFF',
    tabBarBorder: '#DCE3EC',
    tabInactive: '#64748B',
    shadow: '#0F172A',
    modules: {
      scientific: {
        accent: '#1D4ED8',
        soft: '#DBEAFE',
        gradientStart: '#2563EB',
        gradientEnd: '#1E40AF',
      },
      engineering: {
        accent: '#6D28D9',
        soft: '#EDE9FE',
        gradientStart: '#7C3AED',
        gradientEnd: '#4C1D95',
      },
      math: {
        accent: '#059669',
        soft: '#D1FAE5',
        gradientStart: '#10B981',
        gradientEnd: '#047857',
      },
      formulas: {
        accent: '#D97706',
        soft: '#FEF3C7',
        gradientStart: '#F59E0B',
        gradientEnd: '#B45309',
      },
    },
  },
  dark: {
    text: '#F5F8FF',
    textSecondary: '#A9B9D8',
    textMuted: '#7B92BA',
    background: '#050B20',
    surface: '#10254B',
    backgroundElement: '#08152F',
    backgroundSelected: '#152D57',
    border: '#1E3C72',
    borderSubtle: '#162C58',
    primary: '#12D9FF',
    primarySoft: 'rgba(18, 217, 255, 0.16)',
    primaryText: '#050B20',
    success: '#24D6A0',
    successSoft: 'rgba(36, 214, 160, 0.16)',
    warning: '#FBBF24',
    warningSoft: 'rgba(251, 191, 36, 0.16)',
    star: '#FBBF24',
    starSoft: 'rgba(251, 191, 36, 0.16)',
    tabBarBackground: '#08122B',
    tabBarBorder: '#1B3568',
    tabInactive: '#889EC5',
    shadow: '#000000',
    modules: {
      scientific: {
        accent: '#12D9FF',
        soft: 'rgba(8, 123, 255, 0.22)',
        gradientStart: '#087BFF',
        gradientEnd: '#173B8F',
      },
      engineering: {
        accent: '#A78BFA',
        soft: 'rgba(99, 40, 232, 0.24)',
        gradientStart: '#8B45FF',
        gradientEnd: '#4C1D95',
      },
      math: {
        accent: '#24D6A0',
        soft: 'rgba(16, 185, 129, 0.2)',
        gradientStart: '#10B981',
        gradientEnd: '#065F46',
      },
      formulas: {
        accent: '#FBBF24',
        soft: 'rgba(245, 158, 11, 0.2)',
        gradientStart: '#F59E0B',
        gradientEnd: '#B45309',
      },
    },
  },
} as const;

export type ThemeColors = {
  [K in Exclude<keyof typeof Colors.light, 'modules'>]: string;
} & {
  modules: {
    [M in ModuleAccentKey]: {
      accent: string;
      soft: string;
      gradientStart: string;
      gradientEnd: string;
    };
  };
};
export type ThemeColor = Exclude<keyof typeof Colors.light, 'modules'>;

export {
  ACCENT_PRESETS,
  CUSTOM_SWATCH_PALETTE,
  DEFAULT_CUSTOM_HEX,
  PRESET_ACCENT_ORDER,
  deriveCustomAccentTokens,
  getReadableTextOnColor,
  getRelativeLuminance,
  normalizeHexColor,
  resolveAccentTokens,
  type AccentColorKey,
  type AccentTokenPair,
} from '@/constants/accent-colors';

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'sans-serif',
    serif: 'serif',
    rounded: 'sans-serif',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 48,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 72, default: 72 }) ?? 72;
export const MaxContentWidth = Platform.select({ web: 960, default: 760 }) ?? 760;
