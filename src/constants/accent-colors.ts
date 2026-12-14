export type AccentColorKey =
  | 'blue'
  | 'purple'
  | 'green'
  | 'orange'
  | 'red'
  | 'teal'
  | 'pink'
  | 'cyan'
  | 'custom';

export interface AccentTokenPair {
  primary: string;
  primarySoft: string;
  primaryText: string;
}

export interface AccentPresetDefinition {
  key: Exclude<AccentColorKey, 'custom'>;
  label: string;
  light: AccentTokenPair;
  dark: AccentTokenPair;
}

export const ACCENT_PRESETS: Record<Exclude<AccentColorKey, 'custom'>, AccentPresetDefinition> = {
  blue: {
    key: 'blue',
    label: 'Blue',
    light: { primary: '#1D4ED8', primarySoft: '#DBEAFE', primaryText: '#FFFFFF' },
    dark: { primary: '#12D9FF', primarySoft: 'rgba(18, 217, 255, 0.16)', primaryText: '#050B20' },
  },
  purple: {
    key: 'purple',
    label: 'Purple',
    light: { primary: '#6D28D9', primarySoft: '#EDE9FE', primaryText: '#FFFFFF' },
    dark: { primary: '#A78BFA', primarySoft: 'rgba(167, 139, 250, 0.18)', primaryText: '#050B20' },
  },
  green: {
    key: 'green',
    label: 'Green',
    light: { primary: '#15803D', primarySoft: '#DCFCE7', primaryText: '#FFFFFF' },
    dark: { primary: '#4ADE80', primarySoft: 'rgba(74, 222, 128, 0.18)', primaryText: '#050B20' },
  },
  orange: {
    key: 'orange',
    label: 'Orange',
    light: { primary: '#C2410C', primarySoft: '#FFEDD5', primaryText: '#FFFFFF' },
    dark: { primary: '#FB923C', primarySoft: 'rgba(251, 146, 60, 0.18)', primaryText: '#050B20' },
  },
  red: {
    key: 'red',
    label: 'Red',
    light: { primary: '#B91C1C', primarySoft: '#FEE2E2', primaryText: '#FFFFFF' },
    dark: { primary: '#F87171', primarySoft: 'rgba(248, 113, 113, 0.18)', primaryText: '#050B20' },
  },
  teal: {
    key: 'teal',
    label: 'Teal',
    light: { primary: '#0F766E', primarySoft: '#CCFBF1', primaryText: '#FFFFFF' },
    dark: { primary: '#2DD4BF', primarySoft: 'rgba(45, 212, 191, 0.18)', primaryText: '#050B20' },
  },
  pink: {
    key: 'pink',
    label: 'Pink',
    light: { primary: '#BE185D', primarySoft: '#FCE7F3', primaryText: '#FFFFFF' },
    dark: { primary: '#F472B6', primarySoft: 'rgba(244, 114, 182, 0.18)', primaryText: '#050B20' },
  },
  cyan: {
    key: 'cyan',
    label: 'Cyan',
    light: { primary: '#0E7490', primarySoft: '#CFFAFE', primaryText: '#FFFFFF' },
    dark: { primary: '#22D3EE', primarySoft: 'rgba(34, 211, 238, 0.18)', primaryText: '#050B20' },
  },
};

export const PRESET_ACCENT_ORDER: readonly Exclude<AccentColorKey, 'custom'>[] = [
  'blue',
  'purple',
  'green',
  'orange',
  'red',
  'teal',
  'pink',
  'cyan',
] as const;

export const CUSTOM_SWATCH_PALETTE: readonly string[] = [
  '#6750A4',
  '#2563EB',
  '#4F46E5',
  '#7C3AED',
  '#059669',
  '#0D9488',
  '#0891B2',
  '#EA580C',
  '#DC2626',
  '#DB2777',
  '#B45309',
  '#334155',
] as const;

export const DEFAULT_CUSTOM_HEX = '#6750A4';

export function normalizeHexColor(
  raw: string
): { ok: true; hex: string } | { ok: false; error: string } {
  const cleaned = raw.trim().replace(/^#/, '');
  if (!cleaned) {
    return { ok: false, error: 'Enter a HEX colour such as #6750A4.' };
  }
  if (!/^[0-9A-Fa-f]{3}$|^[0-9A-Fa-f]{6}$/.test(cleaned)) {
    return {
      ok: false,
      error: 'Invalid HEX colour. Use 3 or 6 hex characters (e.g. #6750A4 or #3B8).',
    };
  }
  const expanded =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned;
  return { ok: true, hex: `#${expanded.toUpperCase()}` };
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace(/^#/, '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return { r, g, b };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((c) => c.toString(16).padStart(2, '0').toUpperCase())
      .join('')
  );
}

/**
 * Relative luminance (WCAG 2.x).
 */
export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const linearize = (ch: number) => {
    const s = ch / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

/**
 * Returns crisp readable foreground text colour (#FFFFFF or #0F172A) on top of a given HEX fill.
 */
export function getReadableTextOnColor(hex: string): '#FFFFFF' | '#0F172A' {
  const norm = normalizeHexColor(hex);
  if (!norm.ok) return '#FFFFFF';
  const lum = getRelativeLuminance(norm.hex);
  const whiteContrast = 1.05 / (lum + 0.05);
  const darkContrast = (lum + 0.05) / (0.0156 + 0.05);
  return whiteContrast >= darkContrast ? '#FFFFFF' : '#0F172A';
}

/**
 * Derives readable light/dark accent tokens from an arbitrary validated HEX colour.
 * Keeps the exact chosen colour on light mode (gently darkening ultra-bright pastels on light surfaces),
 * and ensures sufficient contrast on dark surfaces (#050B20 / #10254B).
 */
export function deriveCustomAccentTokens(
  rawHex: string,
  scheme: 'light' | 'dark'
): AccentTokenPair {
  const parsed = normalizeHexColor(rawHex);
  const baseHex = parsed.ok ? parsed.hex : DEFAULT_CUSTOM_HEX;
  const { r, g, b } = hexToRgb(baseHex);
  const lum = getRelativeLuminance(baseHex);

  let primary = baseHex;
  if (scheme === 'light' && lum > 0.185) {
    // Ensure at least ~4.5:1 contrast against white surfaces when used for text, links, and icons
    const targetLum = 0.17;
    const scale = Math.max(0.28, Math.min(0.85, Math.pow(targetLum / lum, 1 / 2.2)));
    primary = rgbToHex(r * scale, g * scale, b * scale);
  } else if (scheme === 'dark' && lum < 0.16) {
    // Lift very dark shades on dark background so icons/links remain visible
    primary = rgbToHex(r + (255 - r) * 0.48, g + (255 - g) * 0.48, b + (255 - b) * 0.48);
  }

  const primaryRgb = hexToRgb(primary);
  const primarySoft =
    scheme === 'light'
      ? rgbToHex(
          255 - (255 - primaryRgb.r) * 0.14,
          255 - (255 - primaryRgb.g) * 0.14,
          255 - (255 - primaryRgb.b) * 0.14
        )
      : `rgba(${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}, 0.2)`;

  return {
    primary,
    primarySoft,
    primaryText: getReadableTextOnColor(primary),
  };
}

export function resolveAccentTokens(
  accentKey: AccentColorKey,
  customHex: string,
  scheme: 'light' | 'dark'
): AccentTokenPair {
  if (accentKey === 'custom') {
    return deriveCustomAccentTokens(customHex, scheme);
  }
  return ACCENT_PRESETS[accentKey][scheme];
}
