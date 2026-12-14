import {
  formatPhysicsNumber,
  parsePhysicsInput,
  solvePhysicsDensity,
  solvePhysicsElectricalEnergy,
  solvePhysicsElectricalPower,
  solvePhysicsOhmsLaw,
  solvePhysicsPressure,
  type DensityUnknown,
  type EnergyUnknown,
  type OhmsUnknown,
  type PhysicsOutcome,
  type PowerUnknown,
  type PressureUnknown,
} from './physics-engine';

export {
  solvePhysicsDensity,
  solvePhysicsElectricalEnergy,
  solvePhysicsElectricalPower,
  solvePhysicsOhmsLaw,
  solvePhysicsPressure,
};
export type {
  DensityUnknown,
  EnergyUnknown,
  OhmsUnknown,
  PhysicsOutcome,
  PowerUnknown,
  PressureUnknown,
};

// 1. Electrical & Electronics: Series / Parallel Resistance
export function solveResistorsNetwork(
  mode: 'series' | 'parallel',
  rawResistors: string,
  precision = 6
): PhysicsOutcome {
  const parts = rawResistors
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (parts.length < 1) {
    return { ok: false, error: 'Enter resistor values in Ohms separated by commas or spaces.' };
  }

  const values: number[] = [];
  for (const part of parts) {
    const parsed = parsePhysicsInput(part, `Resistor "${part}"`, { positiveOnly: true });
    if (!parsed.ok) return parsed;
    values.push(parsed.value);
  }

  if (mode === 'series') {
    const total = values.reduce((acc, r) => acc + r, 0);
    return {
      ok: true,
      formula: 'R_total = R₁ + R₂ + … + Rₙ',
      substituted: `R_total = ${values.map((v) => `${formatPhysicsNumber(v, precision)} Ω`).join(' + ')}`,
      resultValue: total,
      formattedResult: formatPhysicsNumber(total, precision),
      unit: 'Ω',
    };
  }

  const reciprocalSum = values.reduce((acc, r) => acc + 1 / r, 0);
  const total = 1 / reciprocalSum;
  return {
    ok: true,
    formula: '1 / R_total = 1/R₁ + 1/R₂ + … + 1/Rₙ',
    substituted: `1 / R_total = ${values.map((v) => `1/${formatPhysicsNumber(v, precision)}`).join(' + ')}`,
    resultValue: total,
    formattedResult: formatPhysicsNumber(total, precision),
    unit: 'Ω',
  };
}

// 2. Mechanical Engineering: Torque, Mechanical Advantage, Efficiency
export type TorqueUnknown = 'torque' | 'force' | 'radius';

export function solveTorque(
  unknown: TorqueUnknown,
  inputs: { torque?: string; force?: string; radius?: string },
  precision = 6
): PhysicsOutcome {
  if (unknown === 'torque') {
    const f = parsePhysicsInput(inputs.force ?? '', 'Force');
    if (!f.ok) return f;
    const r = parsePhysicsInput(inputs.radius ?? '', 'Radius', { nonNegative: true });
    if (!r.ok) return r;
    const t = f.value * r.value;
    return {
      ok: true,
      formula: 'τ = F × r',
      substituted: `τ = ${formatPhysicsNumber(f.value, precision)} N × ${formatPhysicsNumber(r.value, precision)} m`,
      resultValue: t,
      formattedResult: formatPhysicsNumber(t, precision),
      unit: 'N·m',
    };
  }

  if (unknown === 'force') {
    const t = parsePhysicsInput(inputs.torque ?? '', 'Torque');
    if (!t.ok) return t;
    const r = parsePhysicsInput(inputs.radius ?? '', 'Radius', { positiveOnly: true });
    if (!r.ok) return r;
    const f = t.value / r.value;
    return {
      ok: true,
      formula: 'F = τ / r',
      substituted: `F = ${formatPhysicsNumber(t.value, precision)} N·m / ${formatPhysicsNumber(r.value, precision)} m`,
      resultValue: f,
      formattedResult: formatPhysicsNumber(f, precision),
      unit: 'N',
    };
  }

  const t = parsePhysicsInput(inputs.torque ?? '', 'Torque', { nonNegative: true });
  if (!t.ok) return t;
  const f = parsePhysicsInput(inputs.force ?? '', 'Force', { positiveOnly: true });
  if (!f.ok) return f;
  const r = t.value / f.value;
  return {
    ok: true,
    formula: 'r = τ / F',
    substituted: `r = ${formatPhysicsNumber(t.value, precision)} N·m / ${formatPhysicsNumber(f.value, precision)} N`,
    resultValue: r,
    formattedResult: formatPhysicsNumber(r, precision),
    unit: 'm',
  };
}

export function solveMechanicalAdvantage(
  rawLoad: string,
  rawEffort: string,
  precision = 6
): PhysicsOutcome {
  const load = parsePhysicsInput(rawLoad, 'Load Force', { nonNegative: true });
  if (!load.ok) return load;
  const effort = parsePhysicsInput(rawEffort, 'Effort Force', { positiveOnly: true });
  if (!effort.ok) return effort;
  const ma = load.value / effort.value;
  return {
    ok: true,
    formula: 'MA = Load / Effort',
    substituted: `MA = ${formatPhysicsNumber(load.value, precision)} N / ${formatPhysicsNumber(effort.value, precision)} N`,
    resultValue: ma,
    formattedResult: formatPhysicsNumber(ma, precision),
    unit: 'ratio',
  };
}

export function solveEfficiency(
  rawOutput: string,
  rawInput: string,
  precision = 6
): PhysicsOutcome {
  const output = parsePhysicsInput(rawOutput, 'Useful Output', { nonNegative: true });
  if (!output.ok) return output;
  const input = parsePhysicsInput(rawInput, 'Total Input', { positiveOnly: true });
  if (!input.ok) return input;
  const eff = (output.value / input.value) * 100;
  return {
    ok: true,
    formula: 'η = (Output / Input) × 100%',
    substituted: `η = (${formatPhysicsNumber(output.value, precision)} / ${formatPhysicsNumber(input.value, precision)}) × 100%`,
    resultValue: eff,
    formattedResult: formatPhysicsNumber(eff, precision),
    unit: '%',
  };
}

// 3. Civil Engineering: Areas, Concrete Volume, Bricks Estimation, Basic Civil Conversions
export type CivilAreaShape = 'rectangle' | 'square' | 'triangle';

export function solveCivilArea(
  shape: CivilAreaShape,
  rawA: string,
  rawB = '',
  precision = 6
): PhysicsOutcome {
  if (shape === 'square') {
    const side = parsePhysicsInput(rawA, 'Side (a)', { positiveOnly: true });
    if (!side.ok) return side;
    const area = side.value * side.value;
    return {
      ok: true,
      formula: 'Area = a²',
      substituted: `Area = (${formatPhysicsNumber(side.value, precision)} m)²`,
      resultValue: area,
      formattedResult: formatPhysicsNumber(area, precision),
      unit: 'm²',
      extras: [{ label: 'In ft²', value: `${formatPhysicsNumber(area * 10.7639104, precision)} ft²` }],
    };
  }

  if (shape === 'rectangle') {
    const l = parsePhysicsInput(rawA, 'Length (l)', { positiveOnly: true });
    if (!l.ok) return l;
    const w = parsePhysicsInput(rawB, 'Width (w)', { positiveOnly: true });
    if (!w.ok) return w;
    const area = l.value * w.value;
    return {
      ok: true,
      formula: 'Area = l × w',
      substituted: `Area = ${formatPhysicsNumber(l.value, precision)} m × ${formatPhysicsNumber(w.value, precision)} m`,
      resultValue: area,
      formattedResult: formatPhysicsNumber(area, precision),
      unit: 'm²',
      extras: [{ label: 'In ft²', value: `${formatPhysicsNumber(area * 10.7639104, precision)} ft²` }],
    };
  }

  const base = parsePhysicsInput(rawA, 'Base (b)', { positiveOnly: true });
  if (!base.ok) return base;
  const height = parsePhysicsInput(rawB, 'Height (h)', { positiveOnly: true });
  if (!height.ok) return height;
  const area = 0.5 * base.value * height.value;
  return {
    ok: true,
    formula: 'Area = ½ × b × h',
    substituted: `Area = 0.5 × ${formatPhysicsNumber(base.value, precision)} m × ${formatPhysicsNumber(height.value, precision)} m`,
    resultValue: area,
    formattedResult: formatPhysicsNumber(area, precision),
    unit: 'm²',
    extras: [{ label: 'In ft²', value: `${formatPhysicsNumber(area * 10.7639104, precision)} ft²` }],
  };
}

export function solveConcreteVolume(
  rawLength: string,
  rawWidth: string,
  rawDepth: string,
  precision = 6
): PhysicsOutcome {
  const l = parsePhysicsInput(rawLength, 'Length (m)', { positiveOnly: true });
  if (!l.ok) return l;
  const w = parsePhysicsInput(rawWidth, 'Width (m)', { positiveOnly: true });
  if (!w.ok) return w;
  const d = parsePhysicsInput(rawDepth, 'Thickness / Height (m)', { positiveOnly: true });
  if (!d.ok) return d;

  const wetVolume = l.value * w.value * d.value;
  const dryVolume = wetVolume * 1.54;
  return {
    ok: true,
    formula: 'Volume = L × W × H',
    substituted: `Volume = ${formatPhysicsNumber(l.value, precision)} m × ${formatPhysicsNumber(w.value, precision)} m × ${formatPhysicsNumber(d.value, precision)} m`,
    resultValue: wetVolume,
    formattedResult: formatPhysicsNumber(wetVolume, precision),
    unit: 'm³',
    extras: [
      { label: 'Dry Volume (× 1.54)', value: `${formatPhysicsNumber(dryVolume, precision)} m³` },
      { label: 'In ft³', value: `${formatPhysicsNumber(wetVolume * 35.3146667, precision)} ft³` },
    ],
  };
}

export function solveBrickQuantity(
  inputs: {
    wallLengthM: string;
    wallHeightM: string;
    wallThicknessM: string;
    brickLengthMm: string;
    brickWidthMm: string;
    brickHeightMm: string;
    mortarMm: string;
  },
  precision = 4
): PhysicsOutcome {
  const wl = parsePhysicsInput(inputs.wallLengthM, 'Wall Length (m)', { positiveOnly: true });
  if (!wl.ok) return wl;
  const wh = parsePhysicsInput(inputs.wallHeightM, 'Wall Height (m)', { positiveOnly: true });
  if (!wh.ok) return wh;
  const wt = parsePhysicsInput(inputs.wallThicknessM, 'Wall Thickness (m)', { positiveOnly: true });
  if (!wt.ok) return wt;

  const bl = parsePhysicsInput(inputs.brickLengthMm, 'Brick Length (mm)', { positiveOnly: true });
  if (!bl.ok) return bl;
  const bw = parsePhysicsInput(inputs.brickWidthMm, 'Brick Width (mm)', { positiveOnly: true });
  if (!bw.ok) return bw;
  const bh = parsePhysicsInput(inputs.brickHeightMm, 'Brick Height (mm)', { positiveOnly: true });
  if (!bh.ok) return bh;
  const mortar = parsePhysicsInput(inputs.mortarMm.trim() ? inputs.mortarMm : '10', 'Mortar (mm)', {
    nonNegative: true,
  });
  if (!mortar.ok) return mortar;

  const wallVol = wl.value * wh.value * wt.value;
  const effL = (bl.value + mortar.value) / 1000;
  const effW = (bw.value + mortar.value) / 1000;
  const effH = (bh.value + mortar.value) / 1000;
  const brickVolWithMortar = effL * effW * effH;
  const exactBricks = wallVol / brickVolWithMortar;
  const roundedBricks = Math.ceil(exactBricks);

  return {
    ok: true,
    formula: 'Bricks = Wall Volume / ((L+m) × (W+m) × (H+m))',
    substituted: `Bricks = ${formatPhysicsNumber(wallVol, precision)} m³ / (${formatPhysicsNumber(effL, 4)} × ${formatPhysicsNumber(effW, 4)} × ${formatPhysicsNumber(effH, 4)} m³)`,
    resultValue: roundedBricks,
    formattedResult: String(roundedBricks),
    unit: 'bricks',
    extras: [
      { label: 'Wall Volume', value: `${formatPhysicsNumber(wallVol, precision)} m³` },
      { label: 'Exact Count', value: formatPhysicsNumber(exactBricks, 2) },
    ],
  };
}

export type CivilUnitKey = 'mm' | 'cm' | 'm' | 'ft' | 'in';

const CIVIL_LENGTH_TO_METERS: Record<CivilUnitKey, number> = {
  mm: 0.001,
  cm: 0.01,
  m: 1,
  ft: 0.3048,
  in: 0.0254,
};

export function solveCivilUnitConversion(
  rawVal: string,
  from: CivilUnitKey,
  to: CivilUnitKey,
  precision = 6
): PhysicsOutcome {
  const val = parsePhysicsInput(rawVal, 'Value');
  if (!val.ok) return val;
  const meters = val.value * CIVIL_LENGTH_TO_METERS[from];
  const out = meters / CIVIL_LENGTH_TO_METERS[to];
  const factor = CIVIL_LENGTH_TO_METERS[from] / CIVIL_LENGTH_TO_METERS[to];
  return {
    ok: true,
    formula: `${to} = ${from} × ${formatPhysicsNumber(factor, 6)}`,
    substituted: `${formatPhysicsNumber(val.value, precision)} ${from} × ${formatPhysicsNumber(factor, 6)}`,
    resultValue: out,
    formattedResult: formatPhysicsNumber(out, precision),
    unit: to,
  };
}

// 4. Basic Electronics: Resistor Color Code (4-band & 5-band)
export type ResistorColor =
  | 'black'
  | 'brown'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'blue'
  | 'violet'
  | 'grey'
  | 'white'
  | 'gold'
  | 'silver';

export interface ResistorColorMeta {
  id: ResistorColor;
  label: string;
  hex: string;
  textHex: string;
  digit?: number;
  multiplier?: number;
  tolerance?: number;
}

export const RESISTOR_COLORS: readonly ResistorColorMeta[] = [
  { id: 'black', label: 'Black', hex: '#111827', textHex: '#FFFFFF', digit: 0, multiplier: 1 },
  { id: 'brown', label: 'Brown', hex: '#78350F', textHex: '#FFFFFF', digit: 1, multiplier: 10, tolerance: 1 },
  { id: 'red', label: 'Red', hex: '#DC2626', textHex: '#FFFFFF', digit: 2, multiplier: 100, tolerance: 2 },
  { id: 'orange', label: 'Orange', hex: '#EA580C', textHex: '#FFFFFF', digit: 3, multiplier: 1_000 },
  { id: 'yellow', label: 'Yellow', hex: '#EAB308', textHex: '#111827', digit: 4, multiplier: 10_000 },
  { id: 'green', label: 'Green', hex: '#16A34A', textHex: '#FFFFFF', digit: 5, multiplier: 100_000, tolerance: 0.5 },
  { id: 'blue', label: 'Blue', hex: '#2563EB', textHex: '#FFFFFF', digit: 6, multiplier: 1_000_000, tolerance: 0.25 },
  { id: 'violet', label: 'Violet', hex: '#7C3AED', textHex: '#FFFFFF', digit: 7, multiplier: 10_000_000, tolerance: 0.1 },
  { id: 'grey', label: 'Grey', hex: '#6B7280', textHex: '#FFFFFF', digit: 8, multiplier: 100_000_000, tolerance: 0.05 },
  { id: 'white', label: 'White', hex: '#F8FAFC', textHex: '#111827', digit: 9, multiplier: 1_000_000_000 },
  { id: 'gold', label: 'Gold', hex: '#D97706', textHex: '#FFFFFF', multiplier: 0.1, tolerance: 5 },
  { id: 'silver', label: 'Silver', hex: '#CBD5E1', textHex: '#111827', multiplier: 0.01, tolerance: 10 },
] as const;

export function formatResistanceWithPrefix(ohms: number, precision = 4): { value: string; unit: string } {
  if (ohms >= 1_000_000_000) {
    return { value: formatPhysicsNumber(ohms / 1_000_000_000, precision), unit: 'GΩ' };
  }
  if (ohms >= 1_000_000) {
    return { value: formatPhysicsNumber(ohms / 1_000_000, precision), unit: 'MΩ' };
  }
  if (ohms >= 1_000) {
    return { value: formatPhysicsNumber(ohms / 1_000, precision), unit: 'kΩ' };
  }
  return { value: formatPhysicsNumber(ohms, precision), unit: 'Ω' };
}

export function solveResistorColorCode(
  bandsCount: 4 | 5,
  band1: ResistorColor,
  band2: ResistorColor,
  band3: ResistorColor,
  multiplierColor: ResistorColor,
  toleranceColor: ResistorColor
): PhysicsOutcome {
  const b1 = RESISTOR_COLORS.find((c) => c.id === band1);
  const b2 = RESISTOR_COLORS.find((c) => c.id === band2);
  const b3 = RESISTOR_COLORS.find((c) => c.id === band3);
  const mult = RESISTOR_COLORS.find((c) => c.id === multiplierColor);
  const tol = RESISTOR_COLORS.find((c) => c.id === toleranceColor);

  if (b1?.digit === undefined || b2?.digit === undefined || (bandsCount === 5 && b3?.digit === undefined)) {
    return { ok: false, error: 'Significant digit bands cannot use Gold or Silver.' };
  }
  if (mult?.multiplier === undefined) {
    return { ok: false, error: 'Select a valid multiplier band color.' };
  }
  if (tol?.tolerance === undefined) {
    return { ok: false, error: 'Select a valid tolerance band color.' };
  }

  const baseDigits =
    bandsCount === 4
      ? b1.digit * 10 + b2.digit
      : b1.digit * 100 + b2.digit * 10 + (b3?.digit ?? 0);

  const ohms = baseDigits * mult.multiplier;
  const formatted = formatResistanceWithPrefix(ohms, 4);
  const minOhms = ohms * (1 - tol.tolerance / 100);
  const maxOhms = ohms * (1 + tol.tolerance / 100);
  const minFmt = formatResistanceWithPrefix(minOhms, 4);
  const maxFmt = formatResistanceWithPrefix(maxOhms, 4);

  const formula =
    bandsCount === 4
      ? 'R = (10·D₁ + D₂) × Multiplier ± Tolerance'
      : 'R = (100·D₁ + 10·D₂ + D₃) × Multiplier ± Tolerance';

  return {
    ok: true,
    formula,
    substituted: `R = ${baseDigits} × ${mult.multiplier} Ω ± ${tol.tolerance}%`,
    resultValue: ohms,
    formattedResult: `${formatted.value} ${formatted.unit} ±${tol.tolerance}%`,
    unit: formatted.unit,
    extras: [
      { label: 'Exact Ohms', value: `${formatPhysicsNumber(ohms, 4)} Ω` },
      { label: 'Tolerance Range', value: `${minFmt.value} ${minFmt.unit} – ${maxFmt.value} ${maxFmt.unit}` },
    ],
  };
}

// 5. Computer Engineering: Data Transfer, CPU Execution Time, Addressable Memory
export type ComputerEngMode = 'transfer' | 'cpu-time' | 'memory';

export function solveComputerEngineering(
  mode: ComputerEngMode,
  inputs: { a?: string; b?: string; c?: string },
  precision = 6
): PhysicsOutcome {
  if (mode === 'transfer') {
    const sizeMB = parsePhysicsInput(inputs.a ?? '', 'Data Size (MB)', { positiveOnly: true });
    if (!sizeMB.ok) return sizeMB;
    const speedMbps = parsePhysicsInput(inputs.b ?? '', 'Bandwidth (Mbps)', { positiveOnly: true });
    if (!speedMbps.ok) return speedMbps;

    const totalMegabits = sizeMB.value * 8;
    const seconds = totalMegabits / speedMbps.value;
    return {
      ok: true,
      formula: 'Time = (Size_MB × 8) / Bandwidth_Mbps',
      substituted: `Time = (${formatPhysicsNumber(sizeMB.value, precision)} MB × 8) / ${formatPhysicsNumber(speedMbps.value, precision)} Mbps`,
      resultValue: seconds,
      formattedResult: formatPhysicsNumber(seconds, precision),
      unit: 's',
      extras: [
        { label: 'Total Bits', value: `${formatPhysicsNumber(totalMegabits, precision)} Mb` },
        { label: 'In Minutes', value: `${formatPhysicsNumber(seconds / 60, precision)} min` },
      ],
    };
  }

  if (mode === 'cpu-time') {
    const icMillions = parsePhysicsInput(inputs.a ?? '', 'Instruction Count (Millions)', {
      positiveOnly: true,
    });
    if (!icMillions.ok) return icMillions;
    const cpi = parsePhysicsInput(inputs.b ?? '', 'Cycles Per Instruction (CPI)', {
      positiveOnly: true,
    });
    if (!cpi.ok) return cpi;
    const clockGHz = parsePhysicsInput(inputs.c ?? '', 'Clock Frequency (GHz)', {
      positiveOnly: true,
    });
    if (!clockGHz.ok) return clockGHz;

    const ic = icMillions.value * 1e6;
    const clockHz = clockGHz.value * 1e9;
    const cpuSec = (ic * cpi.value) / clockHz;
    const mips = (clockGHz.value * 1000) / cpi.value;
    return {
      ok: true,
      formula: 'T_cpu = (IC × CPI) / f_clk',
      substituted: `T_cpu = (${formatPhysicsNumber(icMillions.value, precision)}×10⁶ × ${formatPhysicsNumber(cpi.value, precision)}) / (${formatPhysicsNumber(clockGHz.value, precision)}×10⁹ Hz)`,
      resultValue: cpuSec * 1000,
      formattedResult: formatPhysicsNumber(cpuSec * 1000, precision),
      unit: 'ms',
      extras: [
        { label: 'In Seconds', value: `${formatPhysicsNumber(cpuSec, precision)} s` },
        { label: 'Throughput (MIPS)', value: `${formatPhysicsNumber(mips, 2)} MIPS` },
      ],
    };
  }

  const busBits = parsePhysicsInput(inputs.a ?? '', 'Address Bus Width (bits)', {
    positiveOnly: true,
  });
  if (!busBits.ok) return busBits;
  if (!Number.isInteger(busBits.value) || busBits.value > 48) {
    return { ok: false, error: 'Address bus width must be an integer between 1 and 48 bits.' };
  }
  const wordBytes = parsePhysicsInput(inputs.b?.trim() ? inputs.b : '1', 'Word Size (Bytes)', {
    positiveOnly: true,
  });
  if (!wordBytes.ok) return wordBytes;

  const addresses = Math.pow(2, busBits.value);
  const totalBytes = addresses * wordBytes.value;
  let formattedCap = `${formatPhysicsNumber(totalBytes, 4)} B`;
  if (totalBytes >= 1024 ** 4) {
    formattedCap = `${formatPhysicsNumber(totalBytes / 1024 ** 4, 4)} TiB`;
  } else if (totalBytes >= 1024 ** 3) {
    formattedCap = `${formatPhysicsNumber(totalBytes / 1024 ** 3, 4)} GiB`;
  } else if (totalBytes >= 1024 ** 2) {
    formattedCap = `${formatPhysicsNumber(totalBytes / 1024 ** 2, 4)} MiB`;
  } else if (totalBytes >= 1024) {
    formattedCap = `${formatPhysicsNumber(totalBytes / 1024, 4)} KiB`;
  }

  return {
    ok: true,
    formula: 'Memory = 2ⁿ × Word Size',
    substituted: `Memory = 2^${busBits.value} × ${formatPhysicsNumber(wordBytes.value, precision)} B`,
    resultValue: totalBytes,
    formattedResult: formattedCap,
    unit: '',
    extras: [{ label: 'Addressable Locations', value: addresses.toLocaleString() }],
  };
}
