export type PhysicsOutcome =
  | {
      ok: true;
      formula: string;
      substituted: string;
      resultValue: number;
      formattedResult: string;
      unit: string;
      extras?: { label: string; value: string }[];
    }
  | { ok: false; error: string };

export function formatPhysicsNumber(value: number, precision = 6): string {
  const clamped = Math.max(0, Math.min(12, Math.floor(precision)));
  if (!Number.isFinite(value)) return 'Undefined';
  const normalized = Object.is(value, -0) || Math.abs(value) < 1e-14 ? 0 : value;
  const abs = Math.abs(normalized);
  if (abs > 0 && (abs >= 1e15 || abs < 1e-8)) {
    return normalized.toExponential(Math.min(clamped, 6)).replace(/\.?0+e/, 'e');
  }
  const fixed = normalized.toFixed(clamped);
  const trimmed = fixed.includes('.') ? fixed.replace(/\.?0+$/, '') : fixed;
  return trimmed === '-0' ? '0' : trimmed;
}

export function parsePhysicsInput(
  raw: string,
  label: string,
  opts: { positiveOnly?: boolean; nonNegative?: boolean; nonZero?: boolean } = {}
): { ok: true; value: number } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: `Enter a value for ${label}.` };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    return { ok: false, error: `${label} must be a valid number.` };
  }
  if (opts.positiveOnly && num <= 0) {
    return { ok: false, error: `${label} must be greater than zero.` };
  }
  if (opts.nonNegative && num < 0) {
    return { ok: false, error: `${label} cannot be negative.` };
  }
  if (opts.nonZero && num === 0) {
    return { ok: false, error: `${label} cannot be zero (division by zero).` };
  }
  return { ok: true, value: num };
}

// 1. Motion: v = d / t
export type MotionUnknown = 'speed' | 'distance' | 'time';

export function solvePhysicsMotion(
  unknown: MotionUnknown,
  inputs: { speed?: string; distance?: string; time?: string },
  precision = 6
): PhysicsOutcome {
  if (unknown === 'speed') {
    const d = parsePhysicsInput(inputs.distance ?? '', 'Distance', { nonNegative: true });
    if (!d.ok) return d;
    const t = parsePhysicsInput(inputs.time ?? '', 'Time', { positiveOnly: true });
    if (!t.ok) return t;
    const v = d.value / t.value;
    return {
      ok: true,
      formula: 'Speed = Distance / Time',
      substituted: `Speed = ${formatPhysicsNumber(d.value, precision)} m / ${formatPhysicsNumber(t.value, precision)} s`,
      resultValue: v,
      formattedResult: formatPhysicsNumber(v, precision),
      unit: 'm/s',
      extras: [{ label: 'In km/h', value: `${formatPhysicsNumber(v * 3.6, precision)} km/h` }],
    };
  }

  if (unknown === 'distance') {
    const v = parsePhysicsInput(inputs.speed ?? '', 'Speed', { nonNegative: true });
    if (!v.ok) return v;
    const t = parsePhysicsInput(inputs.time ?? '', 'Time', { nonNegative: true });
    if (!t.ok) return t;
    const d = v.value * t.value;
    return {
      ok: true,
      formula: 'Distance = Speed × Time',
      substituted: `Distance = ${formatPhysicsNumber(v.value, precision)} m/s × ${formatPhysicsNumber(t.value, precision)} s`,
      resultValue: d,
      formattedResult: formatPhysicsNumber(d, precision),
      unit: 'm',
      extras: [{ label: 'In km', value: `${formatPhysicsNumber(d / 1000, precision)} km` }],
    };
  }

  const d = parsePhysicsInput(inputs.distance ?? '', 'Distance', { nonNegative: true });
  if (!d.ok) return d;
  const v = parsePhysicsInput(inputs.speed ?? '', 'Speed', { positiveOnly: true });
  if (!v.ok) return v;
  const t = d.value / v.value;
  return {
    ok: true,
    formula: 'Time = Distance / Speed',
    substituted: `Time = ${formatPhysicsNumber(d.value, precision)} m / ${formatPhysicsNumber(v.value, precision)} m/s`,
    resultValue: t,
    formattedResult: formatPhysicsNumber(t, precision),
    unit: 's',
  };
}

// 2. Force: F = m * a
export type ForceUnknown = 'force' | 'mass' | 'acceleration';

export function solvePhysicsForce(
  unknown: ForceUnknown,
  inputs: { force?: string; mass?: string; acceleration?: string },
  precision = 6
): PhysicsOutcome {
  if (unknown === 'force') {
    const m = parsePhysicsInput(inputs.mass ?? '', 'Mass', { positiveOnly: true });
    if (!m.ok) return m;
    const a = parsePhysicsInput(inputs.acceleration ?? '', 'Acceleration');
    if (!a.ok) return a;
    const f = m.value * a.value;
    return {
      ok: true,
      formula: 'F = m × a',
      substituted: `F = ${formatPhysicsNumber(m.value, precision)} kg × ${formatPhysicsNumber(a.value, precision)} m/s²`,
      resultValue: f,
      formattedResult: formatPhysicsNumber(f, precision),
      unit: 'N',
    };
  }

  if (unknown === 'mass') {
    const f = parsePhysicsInput(inputs.force ?? '', 'Force');
    if (!f.ok) return f;
    const a = parsePhysicsInput(inputs.acceleration ?? '', 'Acceleration', { nonZero: true });
    if (!a.ok) return a;
    const m = f.value / a.value;
    if (m <= 0) {
      return { ok: false, error: 'Force and Acceleration must produce a positive Mass.' };
    }
    return {
      ok: true,
      formula: 'm = F / a',
      substituted: `m = ${formatPhysicsNumber(f.value, precision)} N / ${formatPhysicsNumber(a.value, precision)} m/s²`,
      resultValue: m,
      formattedResult: formatPhysicsNumber(m, precision),
      unit: 'kg',
    };
  }

  const f = parsePhysicsInput(inputs.force ?? '', 'Force');
  if (!f.ok) return f;
  const m = parsePhysicsInput(inputs.mass ?? '', 'Mass', { positiveOnly: true });
  if (!m.ok) return m;
  const a = f.value / m.value;
  return {
    ok: true,
    formula: 'a = F / m',
    substituted: `a = ${formatPhysicsNumber(f.value, precision)} N / ${formatPhysicsNumber(m.value, precision)} kg`,
    resultValue: a,
    formattedResult: formatPhysicsNumber(a, precision),
    unit: 'm/s²',
  };
}

// 3. Work, Energy and Power
export type WorkEnergyMode = 'work' | 'kinetic' | 'potential' | 'power';

export function solveWorkEnergyPower(
  mode: WorkEnergyMode,
  inputs: { a?: string; b?: string; c?: string },
  precision = 6
): PhysicsOutcome {
  if (mode === 'work') {
    const f = parsePhysicsInput(inputs.a ?? '', 'Force');
    if (!f.ok) return f;
    const d = parsePhysicsInput(inputs.b ?? '', 'Distance');
    if (!d.ok) return d;
    const w = f.value * d.value;
    return {
      ok: true,
      formula: 'W = F × d',
      substituted: `W = ${formatPhysicsNumber(f.value, precision)} N × ${formatPhysicsNumber(d.value, precision)} m`,
      resultValue: w,
      formattedResult: formatPhysicsNumber(w, precision),
      unit: 'J',
    };
  }

  if (mode === 'kinetic') {
    const m = parsePhysicsInput(inputs.a ?? '', 'Mass', { nonNegative: true });
    if (!m.ok) return m;
    const v = parsePhysicsInput(inputs.b ?? '', 'Velocity');
    if (!v.ok) return v;
    const ke = 0.5 * m.value * v.value * v.value;
    return {
      ok: true,
      formula: 'KE = ½ × m × v²',
      substituted: `KE = 0.5 × ${formatPhysicsNumber(m.value, precision)} kg × (${formatPhysicsNumber(v.value, precision)} m/s)²`,
      resultValue: ke,
      formattedResult: formatPhysicsNumber(ke, precision),
      unit: 'J',
    };
  }

  if (mode === 'potential') {
    const m = parsePhysicsInput(inputs.a ?? '', 'Mass', { nonNegative: true });
    if (!m.ok) return m;
    const g = parsePhysicsInput(inputs.b?.trim() ? inputs.b : '9.80665', 'Gravity', { positiveOnly: true });
    if (!g.ok) return g;
    const h = parsePhysicsInput(inputs.c ?? '', 'Height');
    if (!h.ok) return h;
    const pe = m.value * g.value * h.value;
    return {
      ok: true,
      formula: 'PE = m × g × h',
      substituted: `PE = ${formatPhysicsNumber(m.value, precision)} kg × ${formatPhysicsNumber(g.value, precision)} m/s² × ${formatPhysicsNumber(h.value, precision)} m`,
      resultValue: pe,
      formattedResult: formatPhysicsNumber(pe, precision),
      unit: 'J',
    };
  }

  const w = parsePhysicsInput(inputs.a ?? '', 'Work');
  if (!w.ok) return w;
  const t = parsePhysicsInput(inputs.b ?? '', 'Time', { positiveOnly: true });
  if (!t.ok) return t;
  const p = w.value / t.value;
  return {
    ok: true,
    formula: 'P = W / t',
    substituted: `P = ${formatPhysicsNumber(w.value, precision)} J / ${formatPhysicsNumber(t.value, precision)} s`,
    resultValue: p,
    formattedResult: formatPhysicsNumber(p, precision),
    unit: 'W',
  };
}

// 4. Electricity: Ohm's Law (V = I * R), Power (P = V * I), Energy (E = P * t)
export type PhysicsElectricityFormula = 'ohms' | 'power' | 'energy';
export type OhmsUnknown = 'voltage' | 'current' | 'resistance';
export type PowerUnknown = 'power' | 'voltage' | 'current';
export type EnergyUnknown = 'energy' | 'power' | 'time';

export function solvePhysicsOhmsLaw(
  unknown: OhmsUnknown,
  inputs: { voltage?: string; current?: string; resistance?: string },
  precision = 6
): PhysicsOutcome {
  if (unknown === 'voltage') {
    const i = parsePhysicsInput(inputs.current ?? '', 'Current');
    if (!i.ok) return i;
    const r = parsePhysicsInput(inputs.resistance ?? '', 'Resistance', { nonNegative: true });
    if (!r.ok) return r;
    const v = i.value * r.value;
    return {
      ok: true,
      formula: 'V = I × R',
      substituted: `V = ${formatPhysicsNumber(i.value, precision)} A × ${formatPhysicsNumber(r.value, precision)} Ω`,
      resultValue: v,
      formattedResult: formatPhysicsNumber(v, precision),
      unit: 'V',
      extras: [{ label: 'Power (V × I)', value: `${formatPhysicsNumber(v * i.value, precision)} W` }],
    };
  }

  if (unknown === 'current') {
    const v = parsePhysicsInput(inputs.voltage ?? '', 'Voltage');
    if (!v.ok) return v;
    const r = parsePhysicsInput(inputs.resistance ?? '', 'Resistance', { positiveOnly: true });
    if (!r.ok) return r;
    const i = v.value / r.value;
    return {
      ok: true,
      formula: 'I = V / R',
      substituted: `I = ${formatPhysicsNumber(v.value, precision)} V / ${formatPhysicsNumber(r.value, precision)} Ω`,
      resultValue: i,
      formattedResult: formatPhysicsNumber(i, precision),
      unit: 'A',
      extras: [{ label: 'Power (V × I)', value: `${formatPhysicsNumber(v.value * i, precision)} W` }],
    };
  }

  const v = parsePhysicsInput(inputs.voltage ?? '', 'Voltage');
  if (!v.ok) return v;
  const i = parsePhysicsInput(inputs.current ?? '', 'Current', { nonZero: true });
  if (!i.ok) return i;
  const r = v.value / i.value;
  if (r < 0) {
    return { ok: false, error: 'Voltage and Current signs imply negative resistance.' };
  }
  return {
    ok: true,
    formula: 'R = V / I',
    substituted: `R = ${formatPhysicsNumber(v.value, precision)} V / ${formatPhysicsNumber(i.value, precision)} A`,
    resultValue: r,
    formattedResult: formatPhysicsNumber(r, precision),
    unit: 'Ω',
    extras: [{ label: 'Power (V × I)', value: `${formatPhysicsNumber(v.value * i.value, precision)} W` }],
  };
}

export function solvePhysicsElectricalPower(
  unknown: PowerUnknown,
  inputs: { power?: string; voltage?: string; current?: string },
  precision = 6
): PhysicsOutcome {
  if (unknown === 'power') {
    const v = parsePhysicsInput(inputs.voltage ?? '', 'Voltage');
    if (!v.ok) return v;
    const i = parsePhysicsInput(inputs.current ?? '', 'Current');
    if (!i.ok) return i;
    const p = v.value * i.value;
    return {
      ok: true,
      formula: 'P = V × I',
      substituted: `P = ${formatPhysicsNumber(v.value, precision)} V × ${formatPhysicsNumber(i.value, precision)} A`,
      resultValue: p,
      formattedResult: formatPhysicsNumber(p, precision),
      unit: 'W',
    };
  }

  if (unknown === 'voltage') {
    const p = parsePhysicsInput(inputs.power ?? '', 'Power');
    if (!p.ok) return p;
    const i = parsePhysicsInput(inputs.current ?? '', 'Current', { nonZero: true });
    if (!i.ok) return i;
    const v = p.value / i.value;
    return {
      ok: true,
      formula: 'V = P / I',
      substituted: `V = ${formatPhysicsNumber(p.value, precision)} W / ${formatPhysicsNumber(i.value, precision)} A`,
      resultValue: v,
      formattedResult: formatPhysicsNumber(v, precision),
      unit: 'V',
    };
  }

  const p = parsePhysicsInput(inputs.power ?? '', 'Power');
  if (!p.ok) return p;
  const v = parsePhysicsInput(inputs.voltage ?? '', 'Voltage', { nonZero: true });
  if (!v.ok) return v;
  const i = p.value / v.value;
  return {
    ok: true,
    formula: 'I = P / V',
    substituted: `I = ${formatPhysicsNumber(p.value, precision)} W / ${formatPhysicsNumber(v.value, precision)} V`,
    resultValue: i,
    formattedResult: formatPhysicsNumber(i, precision),
    unit: 'A',
  };
}

export function solvePhysicsElectricalEnergy(
  unknown: EnergyUnknown,
  inputs: { energy?: string; power?: string; time?: string },
  precision = 6
): PhysicsOutcome {
  if (unknown === 'energy') {
    const p = parsePhysicsInput(inputs.power ?? '', 'Power', { nonNegative: true });
    if (!p.ok) return p;
    const t = parsePhysicsInput(inputs.time ?? '', 'Time (s)', { nonNegative: true });
    if (!t.ok) return t;
    const e = p.value * t.value;
    return {
      ok: true,
      formula: 'E = P × t',
      substituted: `E = ${formatPhysicsNumber(p.value, precision)} W × ${formatPhysicsNumber(t.value, precision)} s`,
      resultValue: e,
      formattedResult: formatPhysicsNumber(e, precision),
      unit: 'J',
      extras: [{ label: 'In kWh', value: `${formatPhysicsNumber(e / 3_600_000, precision)} kWh` }],
    };
  }

  if (unknown === 'power') {
    const e = parsePhysicsInput(inputs.energy ?? '', 'Energy (J)', { nonNegative: true });
    if (!e.ok) return e;
    const t = parsePhysicsInput(inputs.time ?? '', 'Time (s)', { positiveOnly: true });
    if (!t.ok) return t;
    const p = e.value / t.value;
    return {
      ok: true,
      formula: 'P = E / t',
      substituted: `P = ${formatPhysicsNumber(e.value, precision)} J / ${formatPhysicsNumber(t.value, precision)} s`,
      resultValue: p,
      formattedResult: formatPhysicsNumber(p, precision),
      unit: 'W',
    };
  }

  const e = parsePhysicsInput(inputs.energy ?? '', 'Energy (J)', { nonNegative: true });
  if (!e.ok) return e;
  const p = parsePhysicsInput(inputs.power ?? '', 'Power (W)', { positiveOnly: true });
  if (!p.ok) return p;
  const t = e.value / p.value;
  return {
    ok: true,
    formula: 't = E / P',
    substituted: `t = ${formatPhysicsNumber(e.value, precision)} J / ${formatPhysicsNumber(p.value, precision)} W`,
    resultValue: t,
    formattedResult: formatPhysicsNumber(t, precision),
    unit: 's',
  };
}

// 5. Density: ρ = m / V
export type DensityUnknown = 'density' | 'mass' | 'volume';

export function solvePhysicsDensity(
  unknown: DensityUnknown,
  inputs: { density?: string; mass?: string; volume?: string },
  precision = 6
): PhysicsOutcome {
  if (unknown === 'density') {
    const m = parsePhysicsInput(inputs.mass ?? '', 'Mass', { nonNegative: true });
    if (!m.ok) return m;
    const v = parsePhysicsInput(inputs.volume ?? '', 'Volume', { positiveOnly: true });
    if (!v.ok) return v;
    const rho = m.value / v.value;
    return {
      ok: true,
      formula: 'ρ = m / V',
      substituted: `ρ = ${formatPhysicsNumber(m.value, precision)} kg / ${formatPhysicsNumber(v.value, precision)} m³`,
      resultValue: rho,
      formattedResult: formatPhysicsNumber(rho, precision),
      unit: 'kg/m³',
      extras: [{ label: 'In g/cm³', value: `${formatPhysicsNumber(rho / 1000, precision)} g/cm³` }],
    };
  }

  if (unknown === 'mass') {
    const rho = parsePhysicsInput(inputs.density ?? '', 'Density', { nonNegative: true });
    if (!rho.ok) return rho;
    const v = parsePhysicsInput(inputs.volume ?? '', 'Volume', { nonNegative: true });
    if (!v.ok) return v;
    const m = rho.value * v.value;
    return {
      ok: true,
      formula: 'm = ρ × V',
      substituted: `m = ${formatPhysicsNumber(rho.value, precision)} kg/m³ × ${formatPhysicsNumber(v.value, precision)} m³`,
      resultValue: m,
      formattedResult: formatPhysicsNumber(m, precision),
      unit: 'kg',
    };
  }

  const m = parsePhysicsInput(inputs.mass ?? '', 'Mass', { nonNegative: true });
  if (!m.ok) return m;
  const rho = parsePhysicsInput(inputs.density ?? '', 'Density', { positiveOnly: true });
  if (!rho.ok) return rho;
  const v = m.value / rho.value;
  return {
    ok: true,
    formula: 'V = m / ρ',
    substituted: `V = ${formatPhysicsNumber(m.value, precision)} kg / ${formatPhysicsNumber(rho.value, precision)} kg/m³`,
    resultValue: v,
    formattedResult: formatPhysicsNumber(v, precision),
    unit: 'm³',
  };
}

// 6. Pressure: P = F / A
export type PressureUnknown = 'pressure' | 'force' | 'area';

export function solvePhysicsPressure(
  unknown: PressureUnknown,
  inputs: { pressure?: string; force?: string; area?: string },
  precision = 6
): PhysicsOutcome {
  if (unknown === 'pressure') {
    const f = parsePhysicsInput(inputs.force ?? '', 'Force');
    if (!f.ok) return f;
    const a = parsePhysicsInput(inputs.area ?? '', 'Area', { positiveOnly: true });
    if (!a.ok) return a;
    const p = f.value / a.value;
    return {
      ok: true,
      formula: 'P = F / A',
      substituted: `P = ${formatPhysicsNumber(f.value, precision)} N / ${formatPhysicsNumber(a.value, precision)} m²`,
      resultValue: p,
      formattedResult: formatPhysicsNumber(p, precision),
      unit: 'Pa',
      extras: [{ label: 'In kPa', value: `${formatPhysicsNumber(p / 1000, precision)} kPa` }],
    };
  }

  if (unknown === 'force') {
    const p = parsePhysicsInput(inputs.pressure ?? '', 'Pressure');
    if (!p.ok) return p;
    const a = parsePhysicsInput(inputs.area ?? '', 'Area', { positiveOnly: true });
    if (!a.ok) return a;
    const f = p.value * a.value;
    return {
      ok: true,
      formula: 'F = P × A',
      substituted: `F = ${formatPhysicsNumber(p.value, precision)} Pa × ${formatPhysicsNumber(a.value, precision)} m²`,
      resultValue: f,
      formattedResult: formatPhysicsNumber(f, precision),
      unit: 'N',
    };
  }

  const f = parsePhysicsInput(inputs.force ?? '', 'Force', { nonNegative: true });
  if (!f.ok) return f;
  const p = parsePhysicsInput(inputs.pressure ?? '', 'Pressure', { positiveOnly: true });
  if (!p.ok) return p;
  const a = f.value / p.value;
  return {
    ok: true,
    formula: 'A = F / P',
    substituted: `A = ${formatPhysicsNumber(f.value, precision)} N / ${formatPhysicsNumber(p.value, precision)} Pa`,
    resultValue: a,
    formattedResult: formatPhysicsNumber(a, precision),
    unit: 'm²',
  };
}

// 7. Gravitation
export const GRAVITATIONAL_CONSTANT = 6.6743e-11;
export type GravitationMode = 'force' | 'field' | 'escape' | 'orbital';

export function solvePhysicsGravitation(
  mode: GravitationMode,
  inputs: { m1?: string; m2?: string; r?: string },
  precision = 6
): PhysicsOutcome {
  if (mode === 'force') {
    const m1 = parsePhysicsInput(inputs.m1 ?? '', 'Mass 1 (kg)', { positiveOnly: true });
    if (!m1.ok) return m1;
    const m2 = parsePhysicsInput(inputs.m2 ?? '', 'Mass 2 (kg)', { positiveOnly: true });
    if (!m2.ok) return m2;
    const r = parsePhysicsInput(inputs.r ?? '', 'Distance r (m)', { positiveOnly: true });
    if (!r.ok) return r;
    const force = (GRAVITATIONAL_CONSTANT * m1.value * m2.value) / (r.value * r.value);
    return {
      ok: true,
      formula: 'F = G · m₁ · m₂ / r²',
      substituted: `F = (6.6743×10⁻¹¹ × ${formatPhysicsNumber(m1.value, precision)} × ${formatPhysicsNumber(m2.value, precision)}) / (${formatPhysicsNumber(r.value, precision)})²`,
      resultValue: force,
      formattedResult: formatPhysicsNumber(force, precision),
      unit: 'N',
    };
  }

  const M = parsePhysicsInput(inputs.m1 ?? '', 'Central Mass M (kg)', { positiveOnly: true });
  if (!M.ok) return M;
  const r = parsePhysicsInput(inputs.r ?? '', 'Radius / Distance r (m)', { positiveOnly: true });
  if (!r.ok) return r;

  if (mode === 'field') {
    const g = (GRAVITATIONAL_CONSTANT * M.value) / (r.value * r.value);
    return {
      ok: true,
      formula: 'g = G · M / r²',
      substituted: `g = (6.6743×10⁻¹¹ × ${formatPhysicsNumber(M.value, precision)}) / (${formatPhysicsNumber(r.value, precision)})²`,
      resultValue: g,
      formattedResult: formatPhysicsNumber(g, precision),
      unit: 'm/s²',
    };
  }

  if (mode === 'escape') {
    const ve = Math.sqrt((2 * GRAVITATIONAL_CONSTANT * M.value) / r.value);
    return {
      ok: true,
      formula: 'vₑ = √(2 · G · M / r)',
      substituted: `vₑ = √(2 × 6.6743×10⁻¹¹ × ${formatPhysicsNumber(M.value, precision)} / ${formatPhysicsNumber(r.value, precision)})`,
      resultValue: ve,
      formattedResult: formatPhysicsNumber(ve, precision),
      unit: 'm/s',
      extras: [{ label: 'In km/s', value: `${formatPhysicsNumber(ve / 1000, precision)} km/s` }],
    };
  }

  const vo = Math.sqrt((GRAVITATIONAL_CONSTANT * M.value) / r.value);
  const period = (2 * Math.PI * r.value) / vo;
  return {
    ok: true,
    formula: 'vₒ = √(G · M / r)',
    substituted: `vₒ = √(6.6743×10⁻¹¹ × ${formatPhysicsNumber(M.value, precision)} / ${formatPhysicsNumber(r.value, precision)})`,
    resultValue: vo,
    formattedResult: formatPhysicsNumber(vo, precision),
    unit: 'm/s',
    extras: [
      { label: 'In km/s', value: `${formatPhysicsNumber(vo / 1000, precision)} km/s` },
      { label: 'Orbital Period (T)', value: `${formatPhysicsNumber(period, precision)} s` },
    ],
  };
}

// 8. Heat & Thermodynamics
export type ThermodynamicsMode = 'heat' | 'latent' | 'carnot' | 'expansion';

export function solvePhysicsThermodynamics(
  mode: ThermodynamicsMode,
  inputs: { a?: string; b?: string; c?: string },
  precision = 6
): PhysicsOutcome {
  if (mode === 'heat') {
    const m = parsePhysicsInput(inputs.a ?? '', 'Mass (kg)', { positiveOnly: true });
    if (!m.ok) return m;
    const c = parsePhysicsInput(inputs.b ?? '', 'Specific Heat c (J/(kg·K))', { positiveOnly: true });
    if (!c.ok) return c;
    const dT = parsePhysicsInput(inputs.c ?? '', 'Temperature Change ΔT (K or °C)');
    if (!dT.ok) return dT;
    const Q = m.value * c.value * dT.value;
    return {
      ok: true,
      formula: 'Q = m · c · ΔT',
      substituted: `Q = ${formatPhysicsNumber(m.value, precision)} kg × ${formatPhysicsNumber(c.value, precision)} J/(kg·K) × ${formatPhysicsNumber(dT.value, precision)} K`,
      resultValue: Q,
      formattedResult: formatPhysicsNumber(Q, precision),
      unit: 'J',
      extras: [{ label: 'In kJ', value: `${formatPhysicsNumber(Q / 1000, precision)} kJ` }],
    };
  }

  if (mode === 'latent') {
    const m = parsePhysicsInput(inputs.a ?? '', 'Mass (kg)', { positiveOnly: true });
    if (!m.ok) return m;
    const L = parsePhysicsInput(inputs.b ?? '', 'Latent Heat L (J/kg)', { positiveOnly: true });
    if (!L.ok) return L;
    const Q = m.value * L.value;
    return {
      ok: true,
      formula: 'Q = m · L',
      substituted: `Q = ${formatPhysicsNumber(m.value, precision)} kg × ${formatPhysicsNumber(L.value, precision)} J/kg`,
      resultValue: Q,
      formattedResult: formatPhysicsNumber(Q, precision),
      unit: 'J',
      extras: [{ label: 'In kJ', value: `${formatPhysicsNumber(Q / 1000, precision)} kJ` }],
    };
  }

  if (mode === 'carnot') {
    const th = parsePhysicsInput(inputs.a ?? '', 'Hot Reservoir T_h (K)', { positiveOnly: true });
    if (!th.ok) return th;
    const tc = parsePhysicsInput(inputs.b ?? '', 'Cold Reservoir T_c (K)', { positiveOnly: true });
    if (!tc.ok) return tc;
    if (tc.value >= th.value) {
      return { ok: false, error: 'Cold reservoir temperature T_c must be strictly less than T_h.' };
    }
    const eff = (1 - tc.value / th.value) * 100;
    return {
      ok: true,
      formula: 'η = (1 − T_c / T_h) × 100%',
      substituted: `η = (1 − ${formatPhysicsNumber(tc.value, precision)} K / ${formatPhysicsNumber(th.value, precision)} K) × 100%`,
      resultValue: eff,
      formattedResult: formatPhysicsNumber(eff, precision),
      unit: '%',
      extras: [
        { label: 'COP (Cooling)', value: formatPhysicsNumber(tc.value / (th.value - tc.value), precision) },
      ],
    };
  }

  const alpha = parsePhysicsInput(inputs.a ?? '', 'Coefficient α (1/K)');
  if (!alpha.ok) return alpha;
  const L0 = parsePhysicsInput(inputs.b ?? '', 'Initial Length L₀ (m)', { positiveOnly: true });
  if (!L0.ok) return L0;
  const dT = parsePhysicsInput(inputs.c ?? '', 'Temperature Change ΔT (K or °C)');
  if (!dT.ok) return dT;
  const dL = alpha.value * L0.value * dT.value;
  return {
    ok: true,
    formula: 'ΔL = α · L₀ · ΔT',
    substituted: `ΔL = ${formatPhysicsNumber(alpha.value, precision)} × ${formatPhysicsNumber(L0.value, precision)} m × ${formatPhysicsNumber(dT.value, precision)} K`,
    resultValue: dL,
    formattedResult: formatPhysicsNumber(dL, precision),
    unit: 'm',
    extras: [
      { label: 'In mm', value: `${formatPhysicsNumber(dL * 1000, precision)} mm` },
      { label: 'Final Length', value: `${formatPhysicsNumber(L0.value + dL, precision)} m` },
    ],
  };
}

// 9. Waves & Sound
export type WavesSoundMode = 'wave-speed' | 'sound-db' | 'doppler';
export type WaveSpeedUnknown = 'speed' | 'frequency' | 'wavelength';

export function solvePhysicsWavesSound(
  mode: WavesSoundMode,
  inputs: {
    unknown?: WaveSpeedUnknown;
    v?: string;
    f?: string;
    lambda?: string;
    intensity?: string;
    vo?: string;
    vs?: string;
  },
  precision = 6
): PhysicsOutcome {
  if (mode === 'wave-speed') {
    const unknown = inputs.unknown ?? 'speed';
    if (unknown === 'speed') {
      const f = parsePhysicsInput(inputs.f ?? '', 'Frequency f (Hz)', { positiveOnly: true });
      if (!f.ok) return f;
      const lam = parsePhysicsInput(inputs.lambda ?? '', 'Wavelength λ (m)', { positiveOnly: true });
      if (!lam.ok) return lam;
      const v = f.value * lam.value;
      return {
        ok: true,
        formula: 'v = f × λ',
        substituted: `v = ${formatPhysicsNumber(f.value, precision)} Hz × ${formatPhysicsNumber(lam.value, precision)} m`,
        resultValue: v,
        formattedResult: formatPhysicsNumber(v, precision),
        unit: 'm/s',
        extras: [{ label: 'Period T = 1/f', value: `${formatPhysicsNumber(1 / f.value, precision)} s` }],
      };
    }
    if (unknown === 'frequency') {
      const v = parsePhysicsInput(inputs.v ?? '', 'Wave Speed v (m/s)', { positiveOnly: true });
      if (!v.ok) return v;
      const lam = parsePhysicsInput(inputs.lambda ?? '', 'Wavelength λ (m)', { positiveOnly: true });
      if (!lam.ok) return lam;
      const f = v.value / lam.value;
      return {
        ok: true,
        formula: 'f = v / λ',
        substituted: `f = ${formatPhysicsNumber(v.value, precision)} m/s / ${formatPhysicsNumber(lam.value, precision)} m`,
        resultValue: f,
        formattedResult: formatPhysicsNumber(f, precision),
        unit: 'Hz',
        extras: [{ label: 'Period T = 1/f', value: `${formatPhysicsNumber(1 / f, precision)} s` }],
      };
    }
    const v = parsePhysicsInput(inputs.v ?? '', 'Wave Speed v (m/s)', { positiveOnly: true });
    if (!v.ok) return v;
    const f = parsePhysicsInput(inputs.f ?? '', 'Frequency f (Hz)', { positiveOnly: true });
    if (!f.ok) return f;
    const lam = v.value / f.value;
    return {
      ok: true,
      formula: 'λ = v / f',
      substituted: `λ = ${formatPhysicsNumber(v.value, precision)} m/s / ${formatPhysicsNumber(f.value, precision)} Hz`,
      resultValue: lam,
      formattedResult: formatPhysicsNumber(lam, precision),
      unit: 'm',
      extras: [{ label: 'Period T = 1/f', value: `${formatPhysicsNumber(1 / f.value, precision)} s` }],
    };
  }

  if (mode === 'sound-db') {
    const I = parsePhysicsInput(inputs.intensity ?? '', 'Sound Intensity I (W/m²)', { positiveOnly: true });
    if (!I.ok) return I;
    const I0 = 1e-12;
    const db = 10 * Math.log10(I.value / I0);
    return {
      ok: true,
      formula: 'L = 10 · log₁₀(I / I₀)',
      substituted: `L = 10 × log₁₀(${formatPhysicsNumber(I.value, precision)} / 10⁻¹²)`,
      resultValue: db,
      formattedResult: formatPhysicsNumber(db, precision),
      unit: 'dB',
      extras: [{ label: 'Reference I₀', value: '1.0 × 10⁻¹² W/m²' }],
    };
  }

  const f = parsePhysicsInput(inputs.f ?? '', 'Source Frequency f (Hz)', { positiveOnly: true });
  if (!f.ok) return f;
  const v = parsePhysicsInput(inputs.v?.trim() ? inputs.v : '343', 'Wave Speed v (m/s)', { positiveOnly: true });
  if (!v.ok) return v;
  const vo = parsePhysicsInput(inputs.vo?.trim() ? inputs.vo : '0', 'Observer Velocity vₒ (m/s)');
  if (!vo.ok) return vo;
  const vs = parsePhysicsInput(inputs.vs?.trim() ? inputs.vs : '0', 'Source Velocity vₛ (m/s)');
  if (!vs.ok) return vs;
  const denom = v.value - vs.value;
  if (denom <= 0) {
    return { ok: false, error: 'Source velocity vₛ cannot reach or exceed wave speed v.' };
  }
  const fPrime = f.value * ((v.value + vo.value) / denom);
  if (fPrime < 0) {
    return { ok: false, error: 'Observer velocity vₒ cannot recede faster than wave speed v.' };
  }
  return {
    ok: true,
    formula: "f' = f · (v + vₒ) / (v − vₛ)",
    substituted: `f' = ${formatPhysicsNumber(f.value, precision)} × (${formatPhysicsNumber(v.value, precision)} + ${formatPhysicsNumber(vo.value, precision)}) / (${formatPhysicsNumber(v.value, precision)} − ${formatPhysicsNumber(vs.value, precision)})`,
    resultValue: fPrime,
    formattedResult: formatPhysicsNumber(fPrime, precision),
    unit: 'Hz',
    extras: [{ label: 'Frequency Shift Δf', value: `${formatPhysicsNumber(fPrime - f.value, precision)} Hz` }],
  };
}

// 10. Magnetism & Electrostatics (complementing Electricity & Magnetism)
export const COULOMB_K = 8.9875517923e9;

export function solvePhysicsCoulombForce(
  rawQ1: string,
  rawQ2: string,
  rawR: string,
  precision = 6
): PhysicsOutcome {
  const q1 = parsePhysicsInput(rawQ1, 'Charge q₁ (C)');
  if (!q1.ok) return q1;
  const q2 = parsePhysicsInput(rawQ2, 'Charge q₂ (C)');
  if (!q2.ok) return q2;
  const r = parsePhysicsInput(rawR, 'Distance r (m)', { positiveOnly: true });
  if (!r.ok) return r;
  const force = (COULOMB_K * Math.abs(q1.value * q2.value)) / (r.value * r.value);
  const nature = q1.value * q2.value >= 0 ? 'Repulsive' : 'Attractive';
  return {
    ok: true,
    formula: 'F = kₑ · |q₁ · q₂| / r²',
    substituted: `F = 8.9876×10⁹ × |${formatPhysicsNumber(q1.value, precision)} × ${formatPhysicsNumber(q2.value, precision)}| / (${formatPhysicsNumber(r.value, precision)})²`,
    resultValue: force,
    formattedResult: formatPhysicsNumber(force, precision),
    unit: 'N',
    extras: [{ label: 'Interaction', value: nature }],
  };
}

export function solvePhysicsMagneticForce(
  rawB: string,
  rawI: string,
  rawL: string,
  rawAngleDeg: string,
  precision = 6
): PhysicsOutcome {
  const B = parsePhysicsInput(rawB, 'Magnetic Field B (T)', { nonNegative: true });
  if (!B.ok) return B;
  const I = parsePhysicsInput(rawI, 'Current I (A)');
  if (!I.ok) return I;
  const L = parsePhysicsInput(rawL, 'Conductor Length L (m)', { nonNegative: true });
  if (!L.ok) return L;
  const deg = parsePhysicsInput(rawAngleDeg.trim() ? rawAngleDeg : '90', 'Angle θ (deg)');
  if (!deg.ok) return deg;
  const rad = (deg.value * Math.PI) / 180;
  const F = B.value * I.value * L.value * Math.sin(rad);
  return {
    ok: true,
    formula: 'F = B · I · L · sin(θ)',
    substituted: `F = ${formatPhysicsNumber(B.value, precision)} T × ${formatPhysicsNumber(I.value, precision)} A × ${formatPhysicsNumber(L.value, precision)} m × sin(${formatPhysicsNumber(deg.value, precision)}°)`,
    resultValue: F,
    formattedResult: formatPhysicsNumber(F, precision),
    unit: 'N',
  };
}

// 11. Optics
export type OpticsMode = 'lens' | 'snell' | 'power';

export function solvePhysicsOptics(
  mode: OpticsMode,
  inputs: { a?: string; b?: string; c?: string },
  precision = 6
): PhysicsOutcome {
  if (mode === 'lens') {
    const u = parsePhysicsInput(inputs.a ?? '', 'Object Distance u (m)', { nonZero: true });
    if (!u.ok) return u;
    const v = parsePhysicsInput(inputs.b ?? '', 'Image Distance v (m)', { nonZero: true });
    if (!v.ok) return v;
    const invF = 1 / u.value + 1 / v.value;
    if (Math.abs(invF) < 1e-15) {
      return { ok: false, error: 'Image and object distances sum to infinite focal length.' };
    }
    const f = 1 / invF;
    const magnification = -v.value / u.value;
    return {
      ok: true,
      formula: '1/f = 1/u + 1/v',
      substituted: `1/f = 1/${formatPhysicsNumber(u.value, precision)} + 1/${formatPhysicsNumber(v.value, precision)}`,
      resultValue: f,
      formattedResult: formatPhysicsNumber(f, precision),
      unit: 'm',
      extras: [
        { label: 'Magnification (m = −v/u)', value: `${formatPhysicsNumber(magnification, precision)}×` },
        { label: 'Optical Power (1/f)', value: `${formatPhysicsNumber(1 / f, precision)} D` },
      ],
    };
  }

  if (mode === 'snell') {
    const n1 = parsePhysicsInput(inputs.a ?? '', 'Refractive Index n₁', { positiveOnly: true });
    if (!n1.ok) return n1;
    const theta1 = parsePhysicsInput(inputs.b ?? '', 'Incident Angle θ₁ (deg)', { nonNegative: true });
    if (!theta1.ok) return theta1;
    if (theta1.value > 90) {
      return { ok: false, error: 'Incident angle θ₁ must be between 0° and 90°.' };
    }
    const n2 = parsePhysicsInput(inputs.c ?? '', 'Refractive Index n₂', { positiveOnly: true });
    if (!n2.ok) return n2;

    const sinTheta2 = (n1.value * Math.sin((theta1.value * Math.PI) / 180)) / n2.value;
    if (sinTheta2 > 1) {
      const criticalDeg = (Math.asin(n2.value / n1.value) * 180) / Math.PI;
      return {
        ok: false,
        error: `Total Internal Reflection occurs (θ₁ exceeds critical angle ${formatPhysicsNumber(criticalDeg, 3)}°).`,
      };
    }
    const theta2 = (Math.asin(sinTheta2) * 180) / Math.PI;
    const extras: { label: string; value: string }[] = [];
    if (n1.value > n2.value) {
      const criticalDeg = (Math.asin(n2.value / n1.value) * 180) / Math.PI;
      extras.push({ label: 'Critical Angle θ_c', value: `${formatPhysicsNumber(criticalDeg, precision)}°` });
    }
    return {
      ok: true,
      formula: 'n₁ · sin(θ₁) = n₂ · sin(θ₂)',
      substituted: `θ₂ = arcsin((${formatPhysicsNumber(n1.value, precision)} / ${formatPhysicsNumber(n2.value, precision)}) × sin(${formatPhysicsNumber(theta1.value, precision)}°))`,
      resultValue: theta2,
      formattedResult: formatPhysicsNumber(theta2, precision),
      unit: '°',
      extras,
    };
  }

  const f = parsePhysicsInput(inputs.a ?? '', 'Focal Length f (m)', { nonZero: true });
  if (!f.ok) return f;
  const P = 1 / f.value;
  return {
    ok: true,
    formula: 'P = 1 / f',
    substituted: `P = 1 / ${formatPhysicsNumber(f.value, precision)} m`,
    resultValue: P,
    formattedResult: formatPhysicsNumber(P, precision),
    unit: 'D',
    extras: [{ label: 'Lens Type', value: P >= 0 ? 'Converging (+)' : 'Diverging (−)' }],
  };
}
