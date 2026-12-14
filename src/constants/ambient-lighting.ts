export interface DustParticleSpec {
  readonly id: string;
  /** Normalized horizontal starting position (0..100%) */
  readonly xPct: number;
  /** Normalized vertical starting position (0..100%) */
  readonly yPct: number;
  /** Radius in dp (1.1 - 2.6dp subtle dust speck) */
  readonly size: number;
  /** Base opacity for subtle depth variation */
  readonly baseOpacity: number;
  /** Slow drift travel distance in px */
  readonly driftX: number;
  readonly driftY: number;
  /** Slow drift duration in ms */
  readonly driftDurationMs: number;
  /** Gentle twinkle period in ms */
  readonly twinkleDurationMs: number;
  readonly tone: 'white' | 'ice' | 'silver';
}

export const AMBIENT_LIGHTING_TIMING = {
  diagonalSweepTravelMs: 5600,
  diagonalSweepRestMs: 7400,
  horizontalSweepTravelMs: 6200,
  horizontalSweepRestMs: 8800,
} as const;

export const CINEMATIC_DUST_PARTICLES: readonly DustParticleSpec[] = [
  { id: 'dp-1', xPct: 12, yPct: 14, size: 2.2, baseOpacity: 0.36, driftX: 10, driftY: -18, driftDurationMs: 16000, twinkleDurationMs: 4800, tone: 'white' },
  { id: 'dp-2', xPct: 28, yPct: 24, size: 1.5, baseOpacity: 0.25, driftX: -8, driftY: -14, driftDurationMs: 19000, twinkleDurationMs: 5600, tone: 'ice' },
  { id: 'dp-3', xPct: 46, yPct: 10, size: 2.6, baseOpacity: 0.42, driftX: 12, driftY: -12, driftDurationMs: 21000, twinkleDurationMs: 6200, tone: 'silver' },
  { id: 'dp-4', xPct: 68, yPct: 18, size: 1.8, baseOpacity: 0.32, driftX: -11, driftY: -20, driftDurationMs: 17500, twinkleDurationMs: 5100, tone: 'white' },
  { id: 'dp-5', xPct: 84, yPct: 11, size: 2.1, baseOpacity: 0.28, driftX: -9, driftY: 14, driftDurationMs: 22000, twinkleDurationMs: 6800, tone: 'ice' },
  { id: 'dp-6', xPct: 18, yPct: 42, size: 1.4, baseOpacity: 0.22, driftX: 14, driftY: -15, driftDurationMs: 20000, twinkleDurationMs: 5400, tone: 'silver' },
  { id: 'dp-7', xPct: 55, yPct: 38, size: 2.4, baseOpacity: 0.34, driftX: -12, driftY: -16, driftDurationMs: 18500, twinkleDurationMs: 4600, tone: 'ice' },
  { id: 'dp-8', xPct: 79, yPct: 48, size: 1.6, baseOpacity: 0.29, driftX: 8, driftY: -19, driftDurationMs: 23000, twinkleDurationMs: 6000, tone: 'white' },
  { id: 'dp-9', xPct: 34, yPct: 62, size: 2.0, baseOpacity: 0.30, driftX: 11, driftY: -13, driftDurationMs: 17000, twinkleDurationMs: 5200, tone: 'white' },
  { id: 'dp-10', xPct: 90, yPct: 66, size: 2.5, baseOpacity: 0.35, driftX: -10, driftY: -17, driftDurationMs: 20500, twinkleDurationMs: 6500, tone: 'silver' },
  { id: 'dp-11', xPct: 15, yPct: 78, size: 1.9, baseOpacity: 0.26, driftX: 9, driftY: -14, driftDurationMs: 19500, twinkleDurationMs: 4900, tone: 'ice' },
  { id: 'dp-12', xPct: 62, yPct: 82, size: 1.5, baseOpacity: 0.24, driftX: -8, driftY: -12, driftDurationMs: 22500, twinkleDurationMs: 5800, tone: 'white' },
  { id: 'dp-13', xPct: 44, yPct: 91, size: 2.3, baseOpacity: 0.31, driftX: 10, driftY: -15, driftDurationMs: 18000, twinkleDurationMs: 6100, tone: 'silver' },
  { id: 'dp-14', xPct: 76, yPct: 88, size: 1.7, baseOpacity: 0.27, driftX: -9, driftY: -11, driftDurationMs: 21500, twinkleDurationMs: 5300, tone: 'ice' },
] as const;
