import { formatPhysicsNumber, parsePhysicsInput, type PhysicsOutcome } from './physics-engine';

const ATOMIC_WEIGHTS: Record<string, number> = {
  H: 1.008, He: 4.0026, Li: 6.94, Be: 9.0122, B: 10.81, C: 12.011, N: 14.007,
  O: 15.999, F: 18.998, Ne: 20.18, Na: 22.99, Mg: 24.305, Al: 26.982, Si: 28.085,
  P: 30.974, S: 32.06, Cl: 35.45, Ar: 39.948, K: 39.098, Ca: 40.078, Sc: 44.956,
  Ti: 47.867, V: 50.942, Cr: 51.996, Mn: 54.938, Fe: 55.845, Co: 58.933, Ni: 58.693,
  Cu: 63.546, Zn: 65.38, Ga: 69.723, Ge: 72.63, As: 74.922, Se: 78.971, Br: 79.904,
  Kr: 83.798, Rb: 85.468, Sr: 87.62, Y: 88.906, Zr: 91.224, Nb: 92.906, Mo: 95.95,
  Ru: 101.07, Rh: 102.91, Pd: 106.42, Ag: 107.87, Cd: 112.41, In: 114.82, Sn: 118.71,
  Sb: 121.76, Te: 127.6, I: 126.9, Xe: 131.29, Cs: 132.91, Ba: 137.33, Pt: 195.08,
  Au: 196.97, Hg: 200.59, Pb: 207.2, U: 238.03,
};

export function solveMolarity(
  unknown: 'molarity' | 'moles' | 'volume',
  inputs: { molarity?: string; moles?: string; volume?: string },
): PhysicsOutcome {
  if (unknown === 'molarity') {
    const n = parsePhysicsInput(inputs.moles ?? '', 'Moles (n)');
    if (!n.ok) return n;
    const v = parsePhysicsInput(inputs.volume ?? '', 'Volume (V in L)');
    if (!v.ok) return v;
    if (n.value < 0 || v.value <= 0) {
      return { ok: false, error: 'Moles must be ≥ 0 and volume must be > 0 L.' };
    }
    const m = n.value / v.value;
    return {
      ok: true,
      formula: 'M = n / V',
      substituted: `${formatPhysicsNumber(n.value, 6)} mol / ${formatPhysicsNumber(v.value, 6)} L`,
      resultValue: m,
      formattedResult: formatPhysicsNumber(m, 6),
      unit: 'M (mol/L)',
    };
  }

  if (unknown === 'moles') {
    const m = parsePhysicsInput(inputs.molarity ?? '', 'Molarity (M)');
    if (!m.ok) return m;
    const v = parsePhysicsInput(inputs.volume ?? '', 'Volume (V in L)');
    if (!v.ok) return v;
    if (m.value < 0 || v.value <= 0) {
      return { ok: false, error: 'Molarity must be ≥ 0 and volume must be > 0 L.' };
    }
    const n = m.value * v.value;
    return {
      ok: true,
      formula: 'n = M · V',
      substituted: `${formatPhysicsNumber(m.value, 6)} M × ${formatPhysicsNumber(v.value, 6)} L`,
      resultValue: n,
      formattedResult: formatPhysicsNumber(n, 6),
      unit: 'mol',
    };
  }

  const m = parsePhysicsInput(inputs.molarity ?? '', 'Molarity (M)');
  if (!m.ok) return m;
  const n = parsePhysicsInput(inputs.moles ?? '', 'Moles (n)');
  if (!n.ok) return n;
  if (m.value <= 0 || n.value < 0) {
    return { ok: false, error: 'Molarity must be > 0 M and moles ≥ 0 mol.' };
  }
  const v = n.value / m.value;
  return {
    ok: true,
    formula: 'V = n / M',
    substituted: `${formatPhysicsNumber(n.value, 6)} mol / ${formatPhysicsNumber(m.value, 6)} M`,
    resultValue: v,
    formattedResult: formatPhysicsNumber(v, 6),
    unit: 'L',
    extras: [{ label: 'Volume in mL', value: `${formatPhysicsNumber(v * 1000, 4)} mL` }],
  };
}

export function solveDilution(
  unknown: 'c1' | 'v1' | 'c2' | 'v2',
  inputs: { c1?: string; v1?: string; c2?: string; v2?: string },
): PhysicsOutcome {
  const getPos = (val: string | undefined, label: string) => {
    const p = parsePhysicsInput(val ?? '', label);
    if (!p.ok) return p;
    if (p.value <= 0) return { ok: false as const, error: `${label} must be greater than 0.` };
    return p;
  };

  if (unknown === 'c1') {
    const v1 = getPos(inputs.v1, 'Initial volume V₁');
    if (!v1.ok) return v1;
    const c2 = getPos(inputs.c2, 'Final concentration C₂');
    if (!c2.ok) return c2;
    const v2 = getPos(inputs.v2, 'Final volume V₂');
    if (!v2.ok) return v2;
    const ans = (c2.value * v2.value) / v1.value;
    return {
      ok: true,
      formula: 'C₁ = (C₂ · V₂) / V₁',
      substituted: `(${formatPhysicsNumber(c2.value, 6)} × ${formatPhysicsNumber(v2.value, 6)}) / ${formatPhysicsNumber(v1.value, 6)}`,
      resultValue: ans,
      formattedResult: formatPhysicsNumber(ans, 6),
      unit: 'M',
    };
  }
  if (unknown === 'v1') {
    const c1 = getPos(inputs.c1, 'Initial concentration C₁');
    if (!c1.ok) return c1;
    const c2 = getPos(inputs.c2, 'Final concentration C₂');
    if (!c2.ok) return c2;
    const v2 = getPos(inputs.v2, 'Final volume V₂');
    if (!v2.ok) return v2;
    const ans = (c2.value * v2.value) / c1.value;
    return {
      ok: true,
      formula: 'V₁ = (C₂ · V₂) / C₁',
      substituted: `(${formatPhysicsNumber(c2.value, 6)} × ${formatPhysicsNumber(v2.value, 6)}) / ${formatPhysicsNumber(c1.value, 6)}`,
      resultValue: ans,
      formattedResult: formatPhysicsNumber(ans, 6),
      unit: 'vol',
      extras: [
        {
          label: 'Solvent to add (V₂ − V₁)',
          value: formatPhysicsNumber(v2.value - ans, 6),
        },
      ],
    };
  }
  if (unknown === 'c2') {
    const c1 = getPos(inputs.c1, 'Initial concentration C₁');
    if (!c1.ok) return c1;
    const v1 = getPos(inputs.v1, 'Initial volume V₁');
    if (!v1.ok) return v1;
    const v2 = getPos(inputs.v2, 'Final volume V₂');
    if (!v2.ok) return v2;
    const ans = (c1.value * v1.value) / v2.value;
    return {
      ok: true,
      formula: 'C₂ = (C₁ · V₁) / V₂',
      substituted: `(${formatPhysicsNumber(c1.value, 6)} × ${formatPhysicsNumber(v1.value, 6)}) / ${formatPhysicsNumber(v2.value, 6)}`,
      resultValue: ans,
      formattedResult: formatPhysicsNumber(ans, 6),
      unit: 'M',
    };
  }

  const c1 = getPos(inputs.c1, 'Initial concentration C₁');
  if (!c1.ok) return c1;
  const v1 = getPos(inputs.v1, 'Initial volume V₁');
  if (!v1.ok) return v1;
  const c2 = getPos(inputs.c2, 'Final concentration C₂');
  if (!c2.ok) return c2;
  const ans = (c1.value * v1.value) / c2.value;
  return {
    ok: true,
    formula: 'V₂ = (C₁ · V₁) / C₂',
    substituted: `(${formatPhysicsNumber(c1.value, 6)} × ${formatPhysicsNumber(v1.value, 6)}) / ${formatPhysicsNumber(c2.value, 6)}`,
    resultValue: ans,
    formattedResult: formatPhysicsNumber(ans, 6),
    unit: 'vol',
    extras: [
      { label: 'Solvent to add (V₂ − V₁)', value: formatPhysicsNumber(ans - v1.value, 6) },
    ],
  };
}

export function solveIdealGas(
  unknown: 'pressure' | 'volume' | 'moles' | 'temperature',
  pressureUnit: 'atm' | 'kPa',
  inputs: { pressure?: string; volume?: string; moles?: string; temperature?: string },
): PhysicsOutcome {
  const R = pressureUnit === 'atm' ? 0.082057366 : 8.314462618;
  const getPos = (raw: string | undefined, label: string) => {
    const p = parsePhysicsInput(raw ?? '', label);
    if (!p.ok) return p;
    if (p.value <= 0) return { ok: false as const, error: `${label} must be > 0.` };
    return p;
  };

  if (unknown === 'pressure') {
    const v = getPos(inputs.volume, 'Volume (L)');
    if (!v.ok) return v;
    const n = getPos(inputs.moles, 'Moles (mol)');
    if (!n.ok) return n;
    const t = getPos(inputs.temperature, 'Temperature (K)');
    if (!t.ok) return t;
    const pVal = (n.value * R * t.value) / v.value;
    return {
      ok: true,
      formula: 'P = (n · R · T) / V',
      substituted: `(${formatPhysicsNumber(n.value, 6)} × ${R.toFixed(6)} × ${formatPhysicsNumber(t.value, 6)}) / ${formatPhysicsNumber(v.value, 6)}`,
      resultValue: pVal,
      formattedResult: formatPhysicsNumber(pVal, 6),
      unit: pressureUnit,
      extras: [{ label: 'Gas Constant R', value: `${R.toFixed(6)} L·${pressureUnit}/(mol·K)` }],
    };
  }
  if (unknown === 'volume') {
    const p = getPos(inputs.pressure, `Pressure (${pressureUnit})`);
    if (!p.ok) return p;
    const n = getPos(inputs.moles, 'Moles (mol)');
    if (!n.ok) return n;
    const t = getPos(inputs.temperature, 'Temperature (K)');
    if (!t.ok) return t;
    const vVal = (n.value * R * t.value) / p.value;
    return {
      ok: true,
      formula: 'V = (n · R · T) / P',
      substituted: `(${formatPhysicsNumber(n.value, 6)} × ${R.toFixed(6)} × ${formatPhysicsNumber(t.value, 6)}) / ${formatPhysicsNumber(p.value, 6)}`,
      resultValue: vVal,
      formattedResult: formatPhysicsNumber(vVal, 6),
      unit: 'L',
    };
  }
  if (unknown === 'moles') {
    const p = getPos(inputs.pressure, `Pressure (${pressureUnit})`);
    if (!p.ok) return p;
    const v = getPos(inputs.volume, 'Volume (L)');
    if (!v.ok) return v;
    const t = getPos(inputs.temperature, 'Temperature (K)');
    if (!t.ok) return t;
    const nVal = (p.value * v.value) / (R * t.value);
    return {
      ok: true,
      formula: 'n = (P · V) / (R · T)',
      substituted: `(${formatPhysicsNumber(p.value, 6)} × ${formatPhysicsNumber(v.value, 6)}) / (${R.toFixed(6)} × ${formatPhysicsNumber(t.value, 6)})`,
      resultValue: nVal,
      formattedResult: formatPhysicsNumber(nVal, 6),
      unit: 'mol',
    };
  }

  const p = getPos(inputs.pressure, `Pressure (${pressureUnit})`);
  if (!p.ok) return p;
  const v = getPos(inputs.volume, 'Volume (L)');
  if (!v.ok) return v;
  const n = getPos(inputs.moles, 'Moles (mol)');
  if (!n.ok) return n;
  const tVal = (p.value * v.value) / (n.value * R);
  return {
    ok: true,
    formula: 'T = (P · V) / (n · R)',
    substituted: `(${formatPhysicsNumber(p.value, 6)} × ${formatPhysicsNumber(v.value, 6)}) / (${formatPhysicsNumber(n.value, 6)} × ${R.toFixed(6)})`,
    resultValue: tVal,
    formattedResult: formatPhysicsNumber(tVal, 6),
    unit: 'K',
    extras: [{ label: 'Celsius Equivalent', value: `${formatPhysicsNumber(tVal - 273.15, 2)} °C` }],
  };
}

export function solvePhEquilibrium(
  given: 'h' | 'oh' | 'ph' | 'poh',
  rawValue: string,
): PhysicsOutcome {
  const valRes = parsePhysicsInput(rawValue, given.toUpperCase());
  if (!valRes.ok) return valRes;
  const val = valRes.value;

  let ph: number;
  let poh: number;
  let hConc: number;
  let ohConc: number;

  if (given === 'h') {
    if (val <= 0) return { ok: false, error: '[H⁺] concentration must be greater than 0.' };
    hConc = val;
    ph = -Math.log10(hConc);
    poh = 14 - ph;
    ohConc = Math.pow(10, -poh);
  } else if (given === 'oh') {
    if (val <= 0) return { ok: false, error: '[OH⁻] concentration must be greater than 0.' };
    ohConc = val;
    poh = -Math.log10(ohConc);
    ph = 14 - poh;
    hConc = Math.pow(10, -ph);
  } else if (given === 'ph') {
    if (val < -2 || val > 16) return { ok: false, error: 'Enter pH within −2 to 16.' };
    ph = val;
    poh = 14 - ph;
    hConc = Math.pow(10, -ph);
    ohConc = Math.pow(10, -poh);
  } else {
    if (val < -2 || val > 16) return { ok: false, error: 'Enter pOH within −2 to 16.' };
    poh = val;
    ph = 14 - poh;
    hConc = Math.pow(10, -ph);
    ohConc = Math.pow(10, -poh);
  }

  const nature =
    Math.abs(ph - 7) < 1e-6 ? 'Neutral (pH = 7)' : ph < 7 ? 'Acidic (pH < 7)' : 'Basic / Alkaline (pH > 7)';

  return {
    ok: true,
    formula: 'pH = −log₁₀([H⁺]) ,  pH + pOH = 14 (25 °C)',
    substituted: `${given.toUpperCase()} = ${rawValue.trim()}`,
    resultValue: ph,
    formattedResult: `pH ${formatPhysicsNumber(ph, 4)}`,
    unit: '',
    extras: [
      { label: 'Solution Nature', value: nature },
      { label: 'pOH', value: formatPhysicsNumber(poh, 4) },
      { label: '[H⁺] (M)', value: hConc.toExponential(4) },
      { label: '[OH⁻] (M)', value: ohConc.toExponential(4) },
    ],
  };
}

export function calculateFormulaMolarMass(rawFormula: string): PhysicsOutcome {
  const trimmed = rawFormula.trim().replace(/\s+/g, '');
  if (!trimmed) {
    return { ok: false, error: 'Enter a chemical formula such as H2O, NaCl, H2SO4, or Ca(OH)2.' };
  }

  let idx = 0;
  function parseGroup(): { counts: Record<string, number> } | { error: string } {
    const counts: Record<string, number> = {};
    while (idx < trimmed.length) {
      const ch = trimmed[idx];
      if (ch === ')') {
        return { counts };
      }
      if (ch === '(') {
        idx += 1;
        const inner = parseGroup();
        if ('error' in inner) return inner;
        if (trimmed[idx] !== ')') {
          return { error: 'Unmatched opening parenthesis "(" in formula.' };
        }
        idx += 1;
        let numStr = '';
        while (idx < trimmed.length && /[0-9]/.test(trimmed[idx])) {
          numStr += trimmed[idx];
          idx += 1;
        }
        const mult = numStr ? Number(numStr) : 1;
        for (const [el, c] of Object.entries(inner.counts)) {
          counts[el] = (counts[el] ?? 0) + c * mult;
        }
        continue;
      }

      if (!/[A-Z]/.test(ch)) {
        return { error: `Unexpected character "${ch}" in formula.` };
      }
      let symbol = ch;
      idx += 1;
      while (idx < trimmed.length && /[a-z]/.test(trimmed[idx])) {
        symbol += trimmed[idx];
        idx += 1;
      }
      if (!(symbol in ATOMIC_WEIGHTS)) {
        return { error: `Unknown or unsupported element symbol "${symbol}".` };
      }
      let numStr = '';
      while (idx < trimmed.length && /[0-9]/.test(trimmed[idx])) {
        numStr += trimmed[idx];
        idx += 1;
      }
      const count = numStr ? Number(numStr) : 1;
      if (!Number.isInteger(count) || count <= 0) {
        return { error: `Invalid subscript count for ${symbol}.` };
      }
      counts[symbol] = (counts[symbol] ?? 0) + count;
    }
    return { counts };
  }

  const parsed = parseGroup();
  if ('error' in parsed) return { ok: false, error: parsed.error };
  if (idx < trimmed.length) {
    return { ok: false, error: 'Unexpected closing parenthesis ")" in formula.' };
  }

  const entries = Object.entries(parsed.counts);
  if (entries.length === 0) {
    return { ok: false, error: 'Formula must contain at least one element.' };
  }

  let totalMass = 0;
  const breakdown: { label: string; value: string }[] = [];
  for (const [el, count] of entries) {
    const wt = ATOMIC_WEIGHTS[el];
    const subtotal = wt * count;
    totalMass += subtotal;
    breakdown.push({
      label: `${el} × ${count}`,
      value: `${formatPhysicsNumber(subtotal, 4)} g/mol`,
    });
  }

  return {
    ok: true,
    formula: 'M_molar = Σ(countᵢ × Arᵢ)',
    substituted: trimmed,
    resultValue: totalMass,
    formattedResult: formatPhysicsNumber(totalMass, 4),
    unit: 'g/mol',
    extras: breakdown,
  };
}
