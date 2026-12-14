import { Buffer } from 'node:buffer';
import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 44100;

function writeMonoWav(filePath, samples) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    // Gentle soft-limiter ceiling preventing digital clipping while preserving punchy clarity
    const x = samples[i];
    const limited = Math.abs(x) > 0.9 ? Math.tanh(x) : x;
    const clamped = Math.max(-0.96, Math.min(0.96, limited));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  fs.writeFileSync(filePath, buffer);
}

function dbToAmp(db) {
  return Math.pow(10, db / 20);
}

function synthSweep({
  durationMs,
  fStart,
  fEnd,
  ampDb = -4.5,
  attackMs = 2.0,
  harmonicRatio = 2,
  harmonicMix = 0.24,
  decayRate = 5.4,
}) {
  const n = Math.max(1, Math.round((durationMs / 1000) * SAMPLE_RATE));
  const samples = new Float64Array(n);
  const amp = dbToAmp(ampDb);
  const attackSamples = Math.max(1, Math.round((attackMs / 1000) * SAMPLE_RATE));
  let phase1 = 0;
  let phase2 = 0;

  for (let i = 0; i < n; i++) {
    const u = i / Math.max(1, n - 1);
    const freq = fStart + (fEnd - fStart) * (1 - Math.pow(1 - u, 1.5));
    phase1 += (2 * Math.PI * freq) / SAMPLE_RATE;
    phase2 += (2 * Math.PI * freq * harmonicRatio) / SAMPLE_RATE;

    const fadeIn = i < attackSamples ? 0.5 * (1 - Math.cos((Math.PI * i) / attackSamples)) : 1;
    const envDecay = Math.exp(-decayRate * u);
    const tailFade = u > 0.82 ? 0.5 * (1 + Math.cos((Math.PI * (u - 0.82)) / 0.18)) : 1;
    const wave = (1 - harmonicMix) * Math.sin(phase1) + harmonicMix * Math.sin(phase2);

    samples[i] = amp * fadeIn * envDecay * tailFade * wave;
  }
  return samples;
}

function synthChime({ durationMs, notes, ampDb = -3.8, decayRate = 4.2 }) {
  const n = Math.max(1, Math.round((durationMs / 1000) * SAMPLE_RATE));
  const samples = new Float64Array(n);
  const amp = dbToAmp(ampDb);

  for (const note of notes) {
    const startIdx = Math.round(((note.startMs ?? 0) / 1000) * SAMPLE_RATE);
    const len = n - startIdx;
    const attackSamples = Math.max(1, Math.round(0.003 * SAMPLE_RATE));
    for (let j = 0; j < len; j++) {
      const idx = startIdx + j;
      const t = j / SAMPLE_RATE;
      const u = j / Math.max(1, len - 1);
      const fadeIn = j < attackSamples ? 0.5 * (1 - Math.cos((Math.PI * j) / attackSamples)) : 1;
      const env = Math.exp(-decayRate * u);
      const tailFade = u > 0.84 ? 0.5 * (1 + Math.cos((Math.PI * (u - 0.84)) / 0.16)) : 1;
      const w =
        0.74 * Math.sin(2 * Math.PI * note.freq * t) +
        0.26 * Math.sin(2 * Math.PI * note.freq * 2 * t) * Math.exp(-6.5 * u);
      samples[idx] += amp * (note.weight ?? 1) * fadeIn * env * tailFade * w;
    }
  }
  return samples;
}

const specs = {
  // Launch (clean clearly audible electric startup)
  'launch/app_launch.wav': synthSweep({
    durationMs: 320,
    fStart: 240,
    fEnd: 520,
    ampDb: -4.2,
    attackMs: 14,
    harmonicRatio: 1.5,
    harmonicMix: 0.3,
    decayRate: 2.8,
  }),
  'launch/logo_activation.wav': synthChime({
    durationMs: 240,
    ampDb: -3.5,
    decayRate: 4.0,
    notes: [
      { freq: 587.33, startMs: 0, weight: 0.56 },
      { freq: 880, startMs: 26, weight: 0.58 },
      { freq: 1318.51, startMs: 36, weight: 0.28 },
    ],
  }),
  'launch/home_ready.wav': synthChime({
    durationMs: 240,
    ampDb: -4.0,
    decayRate: 4.0,
    notes: [
      { freq: 523.25, startMs: 0, weight: 0.58 },
      { freq: 659.25, startMs: 48, weight: 0.62 },
    ],
  }),

  // Navigation
  'navigation/module_tap.wav': synthSweep({
    durationMs: 105,
    fStart: 500,
    fEnd: 740,
    ampDb: -3.5,
    harmonicRatio: 2,
    harmonicMix: 0.28,
    decayRate: 5.5,
  }),
  'navigation/submodule_tap.wav': synthSweep({
    durationMs: 85,
    fStart: 560,
    fEnd: 780,
    ampDb: -4.0,
    harmonicRatio: 2,
    harmonicMix: 0.24,
    decayRate: 6.0,
  }),
  'navigation/child_topic_tap.wav': synthSweep({
    durationMs: 75,
    fStart: 660,
    fEnd: 900,
    ampDb: -4.2,
    harmonicRatio: 2,
    harmonicMix: 0.2,
    decayRate: 6.4,
  }),
  'navigation/navigation_tap.wav': synthSweep({
    durationMs: 56,
    fStart: 700,
    fEnd: 780,
    ampDb: -4.8,
    harmonicRatio: 2,
    harmonicMix: 0.16,
    decayRate: 7.2,
  }),
  'navigation/back_tap.wav': synthSweep({
    durationMs: 68,
    fStart: 720,
    fEnd: 460,
    ampDb: -4.5,
    harmonicRatio: 2,
    harmonicMix: 0.18,
    decayRate: 6.5,
  }),
  'navigation/modal_open.wav': synthSweep({
    durationMs: 120,
    fStart: 440,
    fEnd: 820,
    ampDb: -4.5,
    harmonicRatio: 1.5,
    harmonicMix: 0.22,
    decayRate: 5.2,
  }),
  'navigation/modal_close.wav': synthSweep({
    durationMs: 100,
    fStart: 760,
    fEnd: 400,
    ampDb: -4.8,
    harmonicRatio: 1.5,
    harmonicMix: 0.18,
    decayRate: 5.8,
  }),

  // Calculator Keypad (crisp audible click & precision tones)
  'calculator/number_tap.wav': synthSweep({
    durationMs: 46,
    fStart: 780,
    fEnd: 690,
    ampDb: -4.2,
    attackMs: 1.5,
    harmonicRatio: 2,
    harmonicMix: 0.16,
    decayRate: 7.8,
  }),
  'calculator/decimal_tap.wav': synthSweep({
    durationMs: 40,
    fStart: 1020,
    fEnd: 940,
    ampDb: -4.6,
    attackMs: 1.5,
    harmonicRatio: 2,
    harmonicMix: 0.14,
    decayRate: 8.2,
  }),
  'calculator/operator_tap.wav': synthSweep({
    durationMs: 58,
    fStart: 610,
    fEnd: 730,
    ampDb: -4.0,
    attackMs: 1.5,
    harmonicRatio: 1.5,
    harmonicMix: 0.25,
    decayRate: 6.8,
  }),
  'calculator/paren_tap.wav': synthSweep({
    durationMs: 48,
    fStart: 880,
    fEnd: 940,
    ampDb: -4.8,
    attackMs: 1.5,
    harmonicRatio: 2,
    harmonicMix: 0.16,
    decayRate: 7.4,
  }),
  'calculator/scientific_function_tap.wav': synthSweep({
    durationMs: 76,
    fStart: 740,
    fEnd: 1080,
    ampDb: -4.0,
    harmonicRatio: 1.5,
    harmonicMix: 0.25,
    decayRate: 6.2,
  }),
  'calculator/equals.wav': synthChime({
    durationMs: 185,
    ampDb: -3.0,
    decayRate: 4.5,
    notes: [
      { freq: 659.25, startMs: 0, weight: 0.65 },
      { freq: 987.77, startMs: 34, weight: 0.65 },
      { freq: 1318.51, startMs: 60, weight: 0.28 },
    ],
  }),
  'calculator/clear.wav': synthSweep({
    durationMs: 105,
    fStart: 460,
    fEnd: 230,
    ampDb: -4.0,
    harmonicRatio: 2,
    harmonicMix: 0.18,
    decayRate: 5.8,
  }),
  'calculator/backspace.wav': synthSweep({
    durationMs: 52,
    fStart: 640,
    fEnd: 410,
    ampDb: -4.4,
    attackMs: 1.5,
    harmonicRatio: 2,
    harmonicMix: 0.16,
    decayRate: 7.2,
  }),
  'calculator/deg_rad_toggle.wav': synthSweep({
    durationMs: 68,
    fStart: 580,
    fEnd: 890,
    ampDb: -4.2,
    harmonicRatio: 2,
    harmonicMix: 0.22,
    decayRate: 6.5,
  }),
  'calculator/memory_tap.wav': synthSweep({
    durationMs: 68,
    fStart: 720,
    fEnd: 910,
    ampDb: -4.2,
    harmonicRatio: 1.5,
    harmonicMix: 0.24,
    decayRate: 6.4,
  }),

  // Interactions
  'interactions/toggle.wav': synthSweep({
    durationMs: 56,
    fStart: 610,
    fEnd: 840,
    ampDb: -4.5,
    harmonicRatio: 2,
    harmonicMix: 0.18,
    decayRate: 7.0,
  }),
  'interactions/favourite.wav': synthChime({
    durationMs: 145,
    ampDb: -3.8,
    decayRate: 4.8,
    notes: [
      { freq: 880, startMs: 0, weight: 0.56 },
      { freq: 1318.51, startMs: 28, weight: 0.58 },
    ],
  }),

  // Feedback
  'feedback/success.wav': synthChime({
    durationMs: 165,
    ampDb: -3.5,
    decayRate: 4.6,
    notes: [
      { freq: 587.33, startMs: 0, weight: 0.58 },
      { freq: 880, startMs: 32, weight: 0.62 },
    ],
  }),
  'feedback/warning.wav': synthChime({
    durationMs: 165,
    ampDb: -3.0,
    decayRate: 4.5,
    notes: [
      { freq: 330, startMs: 0, weight: 0.78 },
      { freq: 262, startMs: 36, weight: 0.74 },
    ],
  }),
};

const outRoot = path.resolve('assets/audio');
for (const [rel, samples] of Object.entries(specs)) {
  const dest = path.join(outRoot, rel);
  writeMonoWav(dest, samples);
}

console.log(`Generated ${Object.keys(specs).length} clear electric WAV files under ${outRoot}`);
