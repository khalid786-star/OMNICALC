export interface LogoAnimationStage {
  readonly id:
    | 'intro'
    | 'lightSweep'
    | 'oCirculation'
    | 'lightningSparks'
    | 'lightningDynamicMove'
    | 'lightningReturn'
    | 'finalPulse';
  readonly label: string;
  readonly startMs: number;
  readonly endMs: number;
}

/**
 * Total visual intro (~1.48s entrance & light sweep + ~0.40s hold + 0.22s exit fade = 2.10s)
 * running smoothly on the UI thread via React Native Reanimated.
 */
export const LOGO_SEQUENCE_TIMING = {
  introStartMs: 0,
  introDurationMs: 280,
  lightSweepStartMs: 200,
  lightSweepDurationMs: 520,
  oCirculationStartMs: 360,
  oCirculationDurationMs: 880,
  lightningSparksStartMs: 560,
  lightningSparksDurationMs: 680,
  lightningMoveStartMs: 680,
  lightningMoveDurationMs: 420,
  lightningReturnStartMs: 1100,
  lightningReturnDurationMs: 380,
  finalPulseStartMs: 1480,
  finalPulseDurationMs: 400,
  totalSequenceMs: 1880,
  exitFadeMs: 220,
} as const;

export const LOGO_ANIMATION_STAGES: readonly LogoAnimationStage[] = [
  {
    id: 'intro',
    label: 'Cinematic emergence & electric-blue ambient glow',
    startMs: LOGO_SEQUENCE_TIMING.introStartMs,
    endMs: LOGO_SEQUENCE_TIMING.introStartMs + LOGO_SEQUENCE_TIMING.introDurationMs,
  },
  {
    id: 'lightSweep',
    label: 'Cinematic metallic-white & electric-blue light sweep across full logo',
    startMs: LOGO_SEQUENCE_TIMING.lightSweepStartMs,
    endMs: LOGO_SEQUENCE_TIMING.lightSweepStartMs + LOGO_SEQUENCE_TIMING.lightSweepDurationMs,
  },
  {
    id: 'oCirculation',
    label: 'Electric energy circulating inside the O ring circumference',
    startMs: LOGO_SEQUENCE_TIMING.oCirculationStartMs,
    endMs: LOGO_SEQUENCE_TIMING.oCirculationStartMs + LOGO_SEQUENCE_TIMING.oCirculationDurationMs,
  },
  {
    id: 'lightningSparks',
    label: 'Original lightning symbol glowing with electric sparks',
    startMs: LOGO_SEQUENCE_TIMING.lightningSparksStartMs,
    endMs:
      LOGO_SEQUENCE_TIMING.lightningSparksStartMs +
      LOGO_SEQUENCE_TIMING.lightningSparksDurationMs,
  },
  {
    id: 'lightningDynamicMove',
    label: 'Lightning symbol dynamically moving within the O',
    startMs: LOGO_SEQUENCE_TIMING.lightningMoveStartMs,
    endMs:
      LOGO_SEQUENCE_TIMING.lightningMoveStartMs + LOGO_SEQUENCE_TIMING.lightningMoveDurationMs,
  },
  {
    id: 'lightningReturn',
    label: 'Lightning symbol smoothly returning to exact original position',
    startMs: LOGO_SEQUENCE_TIMING.lightningReturnStartMs,
    endMs:
      LOGO_SEQUENCE_TIMING.lightningReturnStartMs +
      LOGO_SEQUENCE_TIMING.lightningReturnDurationMs,
  },
  {
    id: 'finalPulse',
    label: 'Final electric pulse and subtle ambient glow',
    startMs: LOGO_SEQUENCE_TIMING.finalPulseStartMs,
    endMs: LOGO_SEQUENCE_TIMING.finalPulseStartMs + LOGO_SEQUENCE_TIMING.finalPulseDurationMs,
  },
] as const;

/**
 * Exact 100x100 SVG geometry aligned to the original lightning bolt inside assets/images/omnicalc-icon.png.
 * Used exclusively for non-destructive electric highlights, glow, and brief dynamic kinetic detachment
 * before settling back onto the untouched original artwork.
 */
export const ORIGINAL_BOLT_POLYGON =
  '66,3.2 54.8,42.6 68.6,42.6 34.6,93.4 45.6,54.6 31.2,54.6';

export const ORIGINAL_BOLT_INNER_HIGHLIGHT =
  '62,13 51.5,45.2 61.5,45.2 38.8,83 48.8,51.8 38.2,51.8';

export const LOGO_SPARK_PARTICLES = [
  { id: 'sp-1', cx: 63, cy: 14, r: 1.5, bolt: 'M 63 14 L 58 10 L 61 7' },
  { id: 'sp-2', cx: 34, cy: 52, r: 1.4, bolt: 'M 34 52 L 28 49 L 26 53' },
  { id: 'sp-3', cx: 68, cy: 43, r: 1.6, bolt: 'M 68 43 L 73 39 L 75 43' },
  { id: 'sp-4', cx: 37, cy: 86, r: 1.5, bolt: 'M 37 86 L 32 90 L 35 94' },
  { id: 'sp-5', cx: 47, cy: 33, r: 1.2, bolt: 'M 47 33 L 41 29 L 44 25' },
  { id: 'sp-6', cx: 56, cy: 64, r: 1.3, bolt: 'M 56 64 L 62 67 L 59 72' },
] as const;
