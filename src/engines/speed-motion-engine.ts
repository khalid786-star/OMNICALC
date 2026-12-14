import {
  formatPhysicsNumber,
  parsePhysicsInput,
  solvePhysicsMotion,
  type MotionUnknown,
  type PhysicsOutcome,
} from './physics-engine';

export { solvePhysicsMotion };
export type { MotionUnknown, PhysicsOutcome };

// 1. Average Speed across multiple segments
export function solveAverageSpeed(
  rawDistances: string,
  rawTimes: string,
  precision = 6
): PhysicsOutcome {
  const dParts = rawDistances.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean);
  const tParts = rawTimes.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean);

  if (dParts.length === 0 || tParts.length === 0) {
    return { ok: false, error: 'Enter distances and times for at least one segment.' };
  }
  if (dParts.length !== tParts.length) {
    return { ok: false, error: 'Distances and Times must have the same number of entries.' };
  }

  let totalD = 0;
  let totalT = 0;

  for (let i = 0; i < dParts.length; i += 1) {
    const d = parsePhysicsInput(dParts[i], `Distance #${i + 1}`, { nonNegative: true });
    if (!d.ok) return d;
    const t = parsePhysicsInput(tParts[i], `Time #${i + 1}`, { positiveOnly: true });
    if (!t.ok) return t;
    totalD += d.value;
    totalT += t.value;
  }

  const avg = totalD / totalT;
  return {
    ok: true,
    formula: 'Average Speed = Total Distance / Total Time',
    substituted: `v_avg = ${formatPhysicsNumber(totalD, precision)} m / ${formatPhysicsNumber(totalT, precision)} s`,
    resultValue: avg,
    formattedResult: formatPhysicsNumber(avg, precision),
    unit: 'm/s',
    extras: [
      { label: 'Total Distance', value: `${formatPhysicsNumber(totalD, precision)} m` },
      { label: 'Total Time', value: `${formatPhysicsNumber(totalT, precision)} s` },
      { label: 'In km/h', value: `${formatPhysicsNumber(avg * 3.6, precision)} km/h` },
    ],
  };
}

// 2. Acceleration: a = (v - u) / t
export type AccelerationUnknown = 'a' | 'u' | 'v' | 't';

export function solveAcceleration(
  unknown: AccelerationUnknown,
  inputs: { a?: string; u?: string; v?: string; t?: string },
  precision = 6
): PhysicsOutcome {
  if (unknown === 'a') {
    const u = parsePhysicsInput(inputs.u ?? '', 'Initial Velocity (u)');
    if (!u.ok) return u;
    const v = parsePhysicsInput(inputs.v ?? '', 'Final Velocity (v)');
    if (!v.ok) return v;
    const t = parsePhysicsInput(inputs.t ?? '', 'Time (t)', { positiveOnly: true });
    if (!t.ok) return t;
    const a = (v.value - u.value) / t.value;
    return {
      ok: true,
      formula: 'a = (v - u) / t',
      substituted: `a = (${formatPhysicsNumber(v.value, precision)} - ${formatPhysicsNumber(u.value, precision)}) / ${formatPhysicsNumber(t.value, precision)}`,
      resultValue: a,
      formattedResult: formatPhysicsNumber(a, precision),
      unit: 'm/s²',
    };
  }

  if (unknown === 'v') {
    const u = parsePhysicsInput(inputs.u ?? '', 'Initial Velocity (u)');
    if (!u.ok) return u;
    const a = parsePhysicsInput(inputs.a ?? '', 'Acceleration (a)');
    if (!a.ok) return a;
    const t = parsePhysicsInput(inputs.t ?? '', 'Time (t)', { nonNegative: true });
    if (!t.ok) return t;
    const v = u.value + a.value * t.value;
    return {
      ok: true,
      formula: 'v = u + a × t',
      substituted: `v = ${formatPhysicsNumber(u.value, precision)} + (${formatPhysicsNumber(a.value, precision)} × ${formatPhysicsNumber(t.value, precision)})`,
      resultValue: v,
      formattedResult: formatPhysicsNumber(v, precision),
      unit: 'm/s',
    };
  }

  if (unknown === 'u') {
    const v = parsePhysicsInput(inputs.v ?? '', 'Final Velocity (v)');
    if (!v.ok) return v;
    const a = parsePhysicsInput(inputs.a ?? '', 'Acceleration (a)');
    if (!a.ok) return a;
    const t = parsePhysicsInput(inputs.t ?? '', 'Time (t)', { nonNegative: true });
    if (!t.ok) return t;
    const u = v.value - a.value * t.value;
    return {
      ok: true,
      formula: 'u = v - a × t',
      substituted: `u = ${formatPhysicsNumber(v.value, precision)} - (${formatPhysicsNumber(a.value, precision)} × ${formatPhysicsNumber(t.value, precision)})`,
      resultValue: u,
      formattedResult: formatPhysicsNumber(u, precision),
      unit: 'm/s',
    };
  }

  const u = parsePhysicsInput(inputs.u ?? '', 'Initial Velocity (u)');
  if (!u.ok) return u;
  const v = parsePhysicsInput(inputs.v ?? '', 'Final Velocity (v)');
  if (!v.ok) return v;
  const a = parsePhysicsInput(inputs.a ?? '', 'Acceleration (a)', { nonZero: true });
  if (!a.ok) return a;
  const t = (v.value - u.value) / a.value;
  if (t < 0) {
    return { ok: false, error: 'Computed time is negative; check velocity and acceleration signs.' };
  }
  return {
    ok: true,
    formula: 't = (v - u) / a',
    substituted: `t = (${formatPhysicsNumber(v.value, precision)} - ${formatPhysicsNumber(u.value, precision)}) / ${formatPhysicsNumber(a.value, precision)}`,
    resultValue: t,
    formattedResult: formatPhysicsNumber(t, precision),
    unit: 's',
  };
}

// 3. Distance, Displacement & Average Velocity (2D orthogonal or 1D signed legs)
export function solveDistanceAndDisplacement(
  rawDx: string,
  rawDy: string,
  rawTime: string,
  precision = 6
): PhysicsOutcome {
  const dx = parsePhysicsInput(rawDx, 'Horizontal / Leg 1 Displacement (Δx)');
  if (!dx.ok) return dx;
  const dy = parsePhysicsInput(rawDy.trim() ? rawDy : '0', 'Vertical / Leg 2 Displacement (Δy)');
  if (!dy.ok) return dy;
  const t = parsePhysicsInput(rawTime, 'Time (t)', { positiveOnly: true });
  if (!t.ok) return t;

  const totalDistance = Math.abs(dx.value) + Math.abs(dy.value);
  const displacement = Math.hypot(dx.value, dy.value);
  const avgSpeed = totalDistance / t.value;
  const avgVelocity = displacement / t.value;

  return {
    ok: true,
    formula: 'Displacement = √(Δx² + Δy²),  v_avg = Displacement / t',
    substituted: `s = √((${formatPhysicsNumber(dx.value, precision)})² + (${formatPhysicsNumber(dy.value, precision)})²), t = ${formatPhysicsNumber(t.value, precision)} s`,
    resultValue: displacement,
    formattedResult: formatPhysicsNumber(displacement, precision),
    unit: 'm',
    extras: [
      { label: 'Total Distance (|Δx|+|Δy|)', value: `${formatPhysicsNumber(totalDistance, precision)} m` },
      { label: 'Average Velocity', value: `${formatPhysicsNumber(avgVelocity, precision)} m/s` },
      { label: 'Average Speed', value: `${formatPhysicsNumber(avgSpeed, precision)} m/s` },
    ],
  };
}

// 4. Motion Equations (SUVAT): v = u + at, s = ut + ½at², v² = u² + 2as
export interface SuvatInputs {
  u?: string;
  v?: string;
  a?: string;
  s?: string;
  t?: string;
}

export function solveSuvatEquations(
  inputs: SuvatInputs,
  precision = 6
): PhysicsOutcome {
  const keys = ['u', 'v', 'a', 's', 't'] as const;
  const parsed: Partial<Record<(typeof keys)[number], number>> = {};

  for (const key of keys) {
    const raw = inputs[key]?.trim() ?? '';
    if (raw) {
      const check = parsePhysicsInput(raw, key.toUpperCase(), key === 't' ? { nonNegative: true } : {});
      if (!check.ok) return check;
      parsed[key] = check.value;
    }
  }

  const provided = keys.filter((k) => parsed[k] !== undefined);
  if (provided.length < 3) {
    return {
      ok: false,
      error: `Provide at least 3 known variables among u, v, a, s, t (currently ${provided.length} provided).`,
    };
  }
  if (provided.length > 3) {
    return {
      ok: false,
      error: 'Leave 2 variables blank so the SUVAT equations can solve for the unknowns.',
    };
  }

  let { u, v, a, s, t } = parsed;
  let formula = '';
  let substituted = '';

  // Solve across all 10 combinations of 3 knowns
  if (u !== undefined && a !== undefined && t !== undefined) {
    v = u + a * t;
    s = u * t + 0.5 * a * t * t;
    formula = 'v = u + at,  s = ut + ½at²';
    substituted = `u=${u}, a=${a}, t=${t}`;
  } else if (u !== undefined && v !== undefined && t !== undefined) {
    if (t === 0 && v !== u) {
      return { ok: false, error: 'With t = 0, initial and final velocities must match.' };
    }
    a = t === 0 ? 0 : (v - u) / t;
    s = 0.5 * (u + v) * t;
    formula = 'a = (v - u) / t,  s = ½(u + v)t';
    substituted = `u=${u}, v=${v}, t=${t}`;
  } else if (u !== undefined && v !== undefined && a !== undefined) {
    if (a === 0) {
      return { ok: false, error: 'With a = 0, t and s cannot be uniquely determined from u and v alone.' };
    }
    t = (v - u) / a;
    if (t < 0) {
      return { ok: false, error: 'Computed time is negative; check u, v, and a.' };
    }
    s = (v * v - u * u) / (2 * a);
    formula = 't = (v - u) / a,  s = (v² - u²) / (2a)';
    substituted = `u=${u}, v=${v}, a=${a}`;
  } else if (u !== undefined && a !== undefined && s !== undefined) {
    const disc = u * u + 2 * a * s;
    if (disc < 0) {
      return { ok: false, error: 'No real solution: u² + 2as < 0.' };
    }
    const sqrtDisc = Math.sqrt(disc);
    if (a === 0) {
      if (u === 0) return { ok: false, error: 'With u = 0 and a = 0, time cannot be determined.' };
      v = u;
      t = s / u;
      if (t < 0) return { ok: false, error: 'Computed time is negative.' };
    } else {
      const t1 = (-u + sqrtDisc) / a;
      const t2 = (-u - sqrtDisc) / a;
      const validT = [t1, t2].filter((cand) => cand >= 0).sort((x, y) => x - y);
      if (validT.length === 0) {
        return { ok: false, error: 'No non-negative time solution exists for these inputs.' };
      }
      t = validT[0];
      v = u + a * t;
    }
    formula = 'v² = u² + 2as,  s = ut + ½at²';
    substituted = `u=${u}, a=${a}, s=${s}`;
  } else if (u !== undefined && s !== undefined && t !== undefined) {
    if (t === 0) {
      return { ok: false, error: 'Time (t) must be greater than zero to solve for a and v.' };
    }
    a = (2 * (s - u * t)) / (t * t);
    v = u + a * t;
    formula = 'a = 2(s - ut) / t²,  v = u + at';
    substituted = `u=${u}, s=${s}, t=${t}`;
  } else if (u !== undefined && v !== undefined && s !== undefined) {
    if (u + v === 0) {
      return { ok: false, error: 'With u + v = 0, time cannot be determined uniquely from s = ½(u+v)t.' };
    }
    t = (2 * s) / (u + v);
    if (t < 0) {
      return { ok: false, error: 'Computed time is negative; check u, v, and s.' };
    }
    a = t === 0 ? 0 : (v - u) / t;
    formula = 't = 2s / (u + v),  a = (v - u) / t';
    substituted = `u=${u}, v=${v}, s=${s}`;
  } else if (v !== undefined && a !== undefined && t !== undefined) {
    u = v - a * t;
    s = v * t - 0.5 * a * t * t;
    formula = 'u = v - at,  s = vt - ½at²';
    substituted = `v=${v}, a=${a}, t=${t}`;
  } else if (v !== undefined && a !== undefined && s !== undefined) {
    const uSq = v * v - 2 * a * s;
    if (uSq < 0) {
      return { ok: false, error: 'No real solution: v² - 2as < 0.' };
    }
    if (a === 0) {
      if (v === 0) return { ok: false, error: 'With v = 0 and a = 0, time cannot be determined.' };
      u = v;
      t = s / v;
      if (t < 0) return { ok: false, error: 'Computed time is negative.' };
    } else {
      const sqrtU = Math.sqrt(uSq);
      const t1 = (v - sqrtU) / a;
      const t2 = (v + sqrtU) / a;
      const valid = [
        { candT: t1, candU: sqrtU },
        { candT: t2, candU: -sqrtU },
      ].filter((pair) => pair.candT >= 0);
      if (valid.length === 0) {
        return { ok: false, error: 'No non-negative time solution exists for these inputs.' };
      }
      valid.sort((x, y) => x.candT - y.candT);
      t = valid[0].candT;
      u = valid[0].candU;
    }
    formula = 'u² = v² - 2as,  t = (v - u) / a';
    substituted = `v=${v}, a=${a}, s=${s}`;
  } else if (v !== undefined && s !== undefined && t !== undefined) {
    if (t === 0) {
      return { ok: false, error: 'Time (t) must be greater than zero.' };
    }
    u = (2 * s) / t - v;
    a = (v - u) / t;
    formula = 'u = (2s / t) - v,  a = (v - u) / t';
    substituted = `v=${v}, s=${s}, t=${t}`;
  } else if (a !== undefined && s !== undefined && t !== undefined) {
    if (t === 0) {
      return { ok: false, error: 'Time (t) must be greater than zero.' };
    }
    u = (s - 0.5 * a * t * t) / t;
    v = u + a * t;
    formula = 'u = (s - ½at²) / t,  v = u + at';
    substituted = `a=${a}, s=${s}, t=${t}`;
  }

  return {
    ok: true,
    formula,
    substituted,
    resultValue: v ?? 0,
    formattedResult: `v = ${formatPhysicsNumber(v ?? 0, precision)} m/s`,
    unit: 'SUVAT',
    extras: [
      { label: 'Initial Velocity (u)', value: `${formatPhysicsNumber(u ?? 0, precision)} m/s` },
      { label: 'Final Velocity (v)', value: `${formatPhysicsNumber(v ?? 0, precision)} m/s` },
      { label: 'Acceleration (a)', value: `${formatPhysicsNumber(a ?? 0, precision)} m/s²` },
      { label: 'Displacement (s)', value: `${formatPhysicsNumber(s ?? 0, precision)} m` },
      { label: 'Time (t)', value: `${formatPhysicsNumber(t ?? 0, precision)} s` },
    ],
  };
}

// 5. Relative Speed
export type RelativeDirection = 'same' | 'opposite';

export function solveRelativeSpeed(
  direction: RelativeDirection,
  rawSpeed1: string,
  rawSpeed2: string,
  rawDistance = '',
  precision = 6
): PhysicsOutcome {
  const v1 = parsePhysicsInput(rawSpeed1, 'Speed 1', { nonNegative: true });
  if (!v1.ok) return v1;
  const v2 = parsePhysicsInput(rawSpeed2, 'Speed 2', { nonNegative: true });
  if (!v2.ok) return v2;

  const relSpeed =
    direction === 'opposite' ? v1.value + v2.value : Math.abs(v1.value - v2.value);

  const formula =
    direction === 'opposite'
      ? 'v_rel = v₁ + v₂ (Opposite Direction)'
      : 'v_rel = |v₁ - v₂| (Same Direction)';

  const extras: { label: string; value: string }[] = [
    { label: 'In km/h', value: `${formatPhysicsNumber(relSpeed * 3.6, precision)} km/h` },
  ];

  if (rawDistance.trim()) {
    const d = parsePhysicsInput(rawDistance, 'Initial Separation (d)', { nonNegative: true });
    if (!d.ok) return d;

    if (relSpeed === 0) {
      if (d.value > 0) {
        return {
          ok: false,
          error: 'Relative speed is 0 m/s in the same direction, so the objects will never meet.',
        };
      }
      extras.push({ label: 'Meeting Time', value: '0 s' });
    } else {
      const meetTime = d.value / relSpeed;
      const dist1 = v1.value * meetTime;
      const dist2 = v2.value * meetTime;
      extras.push(
        { label: 'Meeting / Catch-up Time', value: `${formatPhysicsNumber(meetTime, precision)} s` },
        { label: 'Object 1 Distance', value: `${formatPhysicsNumber(dist1, precision)} m` },
        { label: 'Object 2 Distance', value: `${formatPhysicsNumber(dist2, precision)} m` }
      );
    }
  }

  return {
    ok: true,
    formula,
    substituted:
      direction === 'opposite'
        ? `v_rel = ${formatPhysicsNumber(v1.value, precision)} + ${formatPhysicsNumber(v2.value, precision)}`
        : `v_rel = |${formatPhysicsNumber(v1.value, precision)} - ${formatPhysicsNumber(v2.value, precision)}|`,
    resultValue: relSpeed,
    formattedResult: formatPhysicsNumber(relSpeed, precision),
    unit: 'm/s',
    extras,
  };
}
