import {
  formatPhysicsNumber,
  parsePhysicsInput,
  type PhysicsOutcome,
} from './physics-engine';

export type { PhysicsOutcome };

// 1. 2D Shapes (Area & Perimeter)
export type Shape2DId =
  | 'square'
  | 'rectangle'
  | 'triangle'
  | 'circle'
  | 'semicircle'
  | 'parallelogram'
  | 'trapezium';

export function solve2DShape(
  shape: Shape2DId,
  inputs: { a?: string; b?: string; c?: string; d?: string; h?: string },
  precision = 6
): PhysicsOutcome {
  switch (shape) {
    case 'square': {
      const a = parsePhysicsInput(inputs.a ?? '', 'Side (a)', { positiveOnly: true });
      if (!a.ok) return a;
      const area = a.value * a.value;
      const perimeter = 4 * a.value;
      const diag = a.value * Math.SQRT2;
      return {
        ok: true,
        formula: 'Area = a²,  Perimeter = 4a',
        substituted: `a = ${formatPhysicsNumber(a.value, precision)}`,
        resultValue: area,
        formattedResult: `Area = ${formatPhysicsNumber(area, precision)}`,
        unit: 'sq. units',
        extras: [
          { label: 'Perimeter', value: `${formatPhysicsNumber(perimeter, precision)} units` },
          { label: 'Diagonal', value: `${formatPhysicsNumber(diag, precision)} units` },
        ],
      };
    }

    case 'rectangle': {
      const l = parsePhysicsInput(inputs.a ?? '', 'Length (l)', { positiveOnly: true });
      if (!l.ok) return l;
      const w = parsePhysicsInput(inputs.b ?? '', 'Width (w)', { positiveOnly: true });
      if (!w.ok) return w;
      const area = l.value * w.value;
      const perimeter = 2 * (l.value + w.value);
      const diag = Math.hypot(l.value, w.value);
      return {
        ok: true,
        formula: 'Area = l × w,  Perimeter = 2(l + w)',
        substituted: `l = ${formatPhysicsNumber(l.value, precision)}, w = ${formatPhysicsNumber(w.value, precision)}`,
        resultValue: area,
        formattedResult: `Area = ${formatPhysicsNumber(area, precision)}`,
        unit: 'sq. units',
        extras: [
          { label: 'Perimeter', value: `${formatPhysicsNumber(perimeter, precision)} units` },
          { label: 'Diagonal', value: `${formatPhysicsNumber(diag, precision)} units` },
        ],
      };
    }

    case 'triangle': {
      const base = parsePhysicsInput(inputs.b ?? '', 'Base (b)', { positiveOnly: true });
      if (!base.ok) return base;
      const height = parsePhysicsInput(inputs.h ?? '', 'Height (h)', { positiveOnly: true });
      if (!height.ok) return height;
      const area = 0.5 * base.value * height.value;

      const extras: { label: string; value: string }[] = [];
      if (inputs.a?.trim() && inputs.c?.trim()) {
        const s1 = parsePhysicsInput(inputs.a, 'Side a', { positiveOnly: true });
        if (!s1.ok) return s1;
        const s3 = parsePhysicsInput(inputs.c, 'Side c', { positiveOnly: true });
        if (!s3.ok) return s3;
        if (
          s1.value + base.value <= s3.value ||
          s1.value + s3.value <= base.value ||
          base.value + s3.value <= s1.value
        ) {
          return { ok: false, error: 'Optional sides a, b, c do not satisfy the triangle inequality.' };
        }
        extras.push({
          label: 'Perimeter (a + b + c)',
          value: `${formatPhysicsNumber(s1.value + base.value + s3.value, precision)} units`,
        });
      }

      return {
        ok: true,
        formula: 'Area = ½ × b × h',
        substituted: `0.5 × ${formatPhysicsNumber(base.value, precision)} × ${formatPhysicsNumber(height.value, precision)}`,
        resultValue: area,
        formattedResult: `Area = ${formatPhysicsNumber(area, precision)}`,
        unit: 'sq. units',
        extras,
      };
    }

    case 'circle': {
      const r = parsePhysicsInput(inputs.a ?? '', 'Radius (r)', { positiveOnly: true });
      if (!r.ok) return r;
      const area = Math.PI * r.value * r.value;
      const circum = 2 * Math.PI * r.value;
      return {
        ok: true,
        formula: 'Area = πr²,  Circumference = 2πr',
        substituted: `r = ${formatPhysicsNumber(r.value, precision)}`,
        resultValue: area,
        formattedResult: `Area = ${formatPhysicsNumber(area, precision)}`,
        unit: 'sq. units',
        extras: [
          { label: 'Circumference (Perimeter)', value: `${formatPhysicsNumber(circum, precision)} units` },
          { label: 'Diameter', value: `${formatPhysicsNumber(2 * r.value, precision)} units` },
        ],
      };
    }

    case 'semicircle': {
      const r = parsePhysicsInput(inputs.a ?? '', 'Radius (r)', { positiveOnly: true });
      if (!r.ok) return r;
      const area = 0.5 * Math.PI * r.value * r.value;
      const arc = Math.PI * r.value;
      const perimeter = arc + 2 * r.value;
      return {
        ok: true,
        formula: 'Area = ½πr²,  Perimeter = πr + 2r',
        substituted: `r = ${formatPhysicsNumber(r.value, precision)}`,
        resultValue: area,
        formattedResult: `Area = ${formatPhysicsNumber(area, precision)}`,
        unit: 'sq. units',
        extras: [
          { label: 'Total Perimeter (πr + 2r)', value: `${formatPhysicsNumber(perimeter, precision)} units` },
          { label: 'Arc Length (πr)', value: `${formatPhysicsNumber(arc, precision)} units` },
        ],
      };
    }

    case 'parallelogram': {
      const base = parsePhysicsInput(inputs.b ?? '', 'Base (b)', { positiveOnly: true });
      if (!base.ok) return base;
      const height = parsePhysicsInput(inputs.h ?? '', 'Height (h)', { positiveOnly: true });
      if (!height.ok) return height;
      const side = parsePhysicsInput(inputs.a ?? '', 'Slant Side (a)', { positiveOnly: true });
      if (!side.ok) return side;
      if (height.value > side.value) {
        return { ok: false, error: 'Perpendicular height (h) cannot exceed slant side (a).' };
      }
      const area = base.value * height.value;
      const perimeter = 2 * (base.value + side.value);
      return {
        ok: true,
        formula: 'Area = b × h,  Perimeter = 2(a + b)',
        substituted: `b = ${base.value}, h = ${height.value}, a = ${side.value}`,
        resultValue: area,
        formattedResult: `Area = ${formatPhysicsNumber(area, precision)}`,
        unit: 'sq. units',
        extras: [
          { label: 'Perimeter', value: `${formatPhysicsNumber(perimeter, precision)} units` },
        ],
      };
    }

    case 'trapezium': {
      const a = parsePhysicsInput(inputs.a ?? '', 'Top Base (a)', { positiveOnly: true });
      if (!a.ok) return a;
      const b = parsePhysicsInput(inputs.b ?? '', 'Bottom Base (b)', { positiveOnly: true });
      if (!b.ok) return b;
      const h = parsePhysicsInput(inputs.h ?? '', 'Height (h)', { positiveOnly: true });
      if (!h.ok) return h;
      const area = 0.5 * (a.value + b.value) * h.value;

      const extras: { label: string; value: string }[] = [];
      if (inputs.c?.trim() && inputs.d?.trim()) {
        const c = parsePhysicsInput(inputs.c, 'Left Side (c)', { positiveOnly: true });
        if (!c.ok) return c;
        const d = parsePhysicsInput(inputs.d, 'Right Side (d)', { positiveOnly: true });
        if (!d.ok) return d;
        extras.push({
          label: 'Perimeter (a + b + c + d)',
          value: `${formatPhysicsNumber(a.value + b.value + c.value + d.value, precision)} units`,
        });
      }

      return {
        ok: true,
        formula: 'Area = ½(a + b) × h',
        substituted: `0.5 × (${a.value} + ${b.value}) × ${h.value}`,
        resultValue: area,
        formattedResult: `Area = ${formatPhysicsNumber(area, precision)}`,
        unit: 'sq. units',
        extras,
      };
    }
  }
}

// 2. 3D Shapes (Volume & Surface Area)
export type Shape3DId = 'cube' | 'cuboid' | 'sphere' | 'hemisphere' | 'cylinder' | 'cone';

export function solve3DShape(
  shape: Shape3DId,
  inputs: { a?: string; b?: string; c?: string },
  precision = 6
): PhysicsOutcome {
  switch (shape) {
    case 'cube': {
      const a = parsePhysicsInput(inputs.a ?? '', 'Side (a)', { positiveOnly: true });
      if (!a.ok) return a;
      const vol = a.value ** 3;
      const tsa = 6 * a.value * a.value;
      const lsa = 4 * a.value * a.value;
      return {
        ok: true,
        formula: 'V = a³,  SA = 6a²',
        substituted: `a = ${formatPhysicsNumber(a.value, precision)}`,
        resultValue: vol,
        formattedResult: `Volume = ${formatPhysicsNumber(vol, precision)}`,
        unit: 'cu. units',
        extras: [
          { label: 'Total Surface Area (6a²)', value: `${formatPhysicsNumber(tsa, precision)} sq. units` },
          { label: 'Lateral Surface Area (4a²)', value: `${formatPhysicsNumber(lsa, precision)} sq. units` },
        ],
      };
    }

    case 'cuboid': {
      const l = parsePhysicsInput(inputs.a ?? '', 'Length (l)', { positiveOnly: true });
      if (!l.ok) return l;
      const w = parsePhysicsInput(inputs.b ?? '', 'Width (w)', { positiveOnly: true });
      if (!w.ok) return w;
      const h = parsePhysicsInput(inputs.c ?? '', 'Height (h)', { positiveOnly: true });
      if (!h.ok) return h;
      const vol = l.value * w.value * h.value;
      const tsa = 2 * (l.value * w.value + l.value * h.value + w.value * h.value);
      const diag = Math.sqrt(l.value ** 2 + w.value ** 2 + h.value ** 2);
      return {
        ok: true,
        formula: 'V = lwh,  SA = 2(lw + lh + wh)',
        substituted: `l=${l.value}, w=${w.value}, h=${h.value}`,
        resultValue: vol,
        formattedResult: `Volume = ${formatPhysicsNumber(vol, precision)}`,
        unit: 'cu. units',
        extras: [
          { label: 'Total Surface Area', value: `${formatPhysicsNumber(tsa, precision)} sq. units` },
          { label: 'Space Diagonal', value: `${formatPhysicsNumber(diag, precision)} units` },
        ],
      };
    }

    case 'sphere': {
      const r = parsePhysicsInput(inputs.a ?? '', 'Radius (r)', { positiveOnly: true });
      if (!r.ok) return r;
      const vol = (4 / 3) * Math.PI * r.value ** 3;
      const sa = 4 * Math.PI * r.value ** 2;
      return {
        ok: true,
        formula: 'V = (4/3)πr³,  SA = 4πr²',
        substituted: `r = ${formatPhysicsNumber(r.value, precision)}`,
        resultValue: vol,
        formattedResult: `Volume = ${formatPhysicsNumber(vol, precision)}`,
        unit: 'cu. units',
        extras: [
          { label: 'Surface Area (4πr²)', value: `${formatPhysicsNumber(sa, precision)} sq. units` },
        ],
      };
    }

    case 'hemisphere': {
      const r = parsePhysicsInput(inputs.a ?? '', 'Radius (r)', { positiveOnly: true });
      if (!r.ok) return r;
      const vol = (2 / 3) * Math.PI * r.value ** 3;
      const tsa = 3 * Math.PI * r.value ** 2;
      const csa = 2 * Math.PI * r.value ** 2;
      return {
        ok: true,
        formula: 'V = (2/3)πr³,  Total SA = 3πr²',
        substituted: `r = ${formatPhysicsNumber(r.value, precision)}`,
        resultValue: vol,
        formattedResult: `Volume = ${formatPhysicsNumber(vol, precision)}`,
        unit: 'cu. units',
        extras: [
          { label: 'Total Surface Area (3πr²)', value: `${formatPhysicsNumber(tsa, precision)} sq. units` },
          { label: 'Curved Surface Area (2πr²)', value: `${formatPhysicsNumber(csa, precision)} sq. units` },
        ],
      };
    }

    case 'cylinder': {
      const r = parsePhysicsInput(inputs.a ?? '', 'Radius (r)', { positiveOnly: true });
      if (!r.ok) return r;
      const h = parsePhysicsInput(inputs.b ?? '', 'Height (h)', { positiveOnly: true });
      if (!h.ok) return h;
      const vol = Math.PI * r.value ** 2 * h.value;
      const csa = 2 * Math.PI * r.value * h.value;
      const tsa = 2 * Math.PI * r.value * (r.value + h.value);
      return {
        ok: true,
        formula: 'V = πr²h,  Total SA = 2πr(r + h)',
        substituted: `r=${r.value}, h=${h.value}`,
        resultValue: vol,
        formattedResult: `Volume = ${formatPhysicsNumber(vol, precision)}`,
        unit: 'cu. units',
        extras: [
          { label: 'Total Surface Area', value: `${formatPhysicsNumber(tsa, precision)} sq. units` },
          { label: 'Curved Surface Area', value: `${formatPhysicsNumber(csa, precision)} sq. units` },
        ],
      };
    }

    case 'cone': {
      const r = parsePhysicsInput(inputs.a ?? '', 'Radius (r)', { positiveOnly: true });
      if (!r.ok) return r;
      const h = parsePhysicsInput(inputs.b ?? '', 'Height (h)', { positiveOnly: true });
      if (!h.ok) return h;
      const slant = Math.hypot(r.value, h.value);
      const vol = (1 / 3) * Math.PI * r.value ** 2 * h.value;
      const csa = Math.PI * r.value * slant;
      const tsa = Math.PI * r.value * (r.value + slant);
      return {
        ok: true,
        formula: 'V = (1/3)πr²h,  Total SA = πr(r + l)',
        substituted: `r=${r.value}, h=${h.value}, l=${formatPhysicsNumber(slant, precision)}`,
        resultValue: vol,
        formattedResult: `Volume = ${formatPhysicsNumber(vol, precision)}`,
        unit: 'cu. units',
        extras: [
          { label: 'Slant Height (l)', value: `${formatPhysicsNumber(slant, precision)} units` },
          { label: 'Total Surface Area', value: `${formatPhysicsNumber(tsa, precision)} sq. units` },
          { label: 'Curved Surface Area', value: `${formatPhysicsNumber(csa, precision)} sq. units` },
        ],
      };
    }
  }
}

// 3. Triangle Calculator
export type TriangleSolverMode = 'pythagorean-hyp' | 'pythagorean-leg' | 'heron-sss' | 'sas' | 'asa';

function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function solveTriangle(
  mode: TriangleSolverMode,
  inputs: { a?: string; b?: string; c?: string; angleDeg?: string; angle2Deg?: string },
  precision = 6
): PhysicsOutcome {
  if (mode === 'pythagorean-hyp') {
    const a = parsePhysicsInput(inputs.a ?? '', 'Leg a', { positiveOnly: true });
    if (!a.ok) return a;
    const b = parsePhysicsInput(inputs.b ?? '', 'Leg b', { positiveOnly: true });
    if (!b.ok) return b;
    const c = Math.hypot(a.value, b.value);
    const angleA = radToDeg(Math.atan2(a.value, b.value));
    const angleB = 90 - angleA;
    const area = 0.5 * a.value * b.value;
    return {
      ok: true,
      formula: 'c = √(a² + b²)',
      substituted: `c = √(${a.value}² + ${b.value}²)`,
      resultValue: c,
      formattedResult: `c = ${formatPhysicsNumber(c, precision)}`,
      unit: 'units',
      extras: [
        { label: 'Angles (A, B, C)', value: `${formatPhysicsNumber(angleA, 2)}°, ${formatPhysicsNumber(angleB, 2)}°, 90°` },
        { label: 'Area', value: `${formatPhysicsNumber(area, precision)} sq. units` },
        { label: 'Perimeter', value: `${formatPhysicsNumber(a.value + b.value + c, precision)} units` },
      ],
    };
  }

  if (mode === 'pythagorean-leg') {
    const c = parsePhysicsInput(inputs.c ?? '', 'Hypotenuse (c)', { positiveOnly: true });
    if (!c.ok) return c;
    const b = parsePhysicsInput(inputs.b ?? '', 'Known Leg (b)', { positiveOnly: true });
    if (!b.ok) return b;
    if (c.value <= b.value) {
      return { ok: false, error: 'Hypotenuse (c) must be strictly greater than leg (b).' };
    }
    const a = Math.sqrt(c.value * c.value - b.value * b.value);
    const angleA = radToDeg(Math.atan2(a, b.value));
    const angleB = 90 - angleA;
    const area = 0.5 * a * b.value;
    return {
      ok: true,
      formula: 'a = √(c² - b²)',
      substituted: `a = √(${c.value}² - ${b.value}²)`,
      resultValue: a,
      formattedResult: `a = ${formatPhysicsNumber(a, precision)}`,
      unit: 'units',
      extras: [
        { label: 'Angles (A, B, C)', value: `${formatPhysicsNumber(angleA, 2)}°, ${formatPhysicsNumber(angleB, 2)}°, 90°` },
        { label: 'Area', value: `${formatPhysicsNumber(area, precision)} sq. units` },
        { label: 'Perimeter', value: `${formatPhysicsNumber(a + b.value + c.value, precision)} units` },
      ],
    };
  }

  if (mode === 'heron-sss') {
    const a = parsePhysicsInput(inputs.a ?? '', 'Side a', { positiveOnly: true });
    if (!a.ok) return a;
    const b = parsePhysicsInput(inputs.b ?? '', 'Side b', { positiveOnly: true });
    if (!b.ok) return b;
    const c = parsePhysicsInput(inputs.c ?? '', 'Side c', { positiveOnly: true });
    if (!c.ok) return c;

    if (
      a.value + b.value <= c.value ||
      a.value + c.value <= b.value ||
      b.value + c.value <= a.value
    ) {
      return { ok: false, error: 'Sides violate the triangle inequality (sum of any two sides must exceed the third).' };
    }

    const s = (a.value + b.value + c.value) / 2;
    const area = Math.sqrt(s * (s - a.value) * (s - b.value) * (s - c.value));
    const cosA = Math.max(-1, Math.min(1, (b.value ** 2 + c.value ** 2 - a.value ** 2) / (2 * b.value * c.value)));
    const cosB = Math.max(-1, Math.min(1, (a.value ** 2 + c.value ** 2 - b.value ** 2) / (2 * a.value * c.value)));
    const angleA = radToDeg(Math.acos(cosA));
    const angleB = radToDeg(Math.acos(cosB));
    const angleC = 180 - angleA - angleB;

    return {
      ok: true,
      formula: "Heron's: A = √[s(s-a)(s-b)(s-c)]",
      substituted: `s = ${formatPhysicsNumber(s, precision)}, sides = (${a.value}, ${b.value}, ${c.value})`,
      resultValue: area,
      formattedResult: `Area = ${formatPhysicsNumber(area, precision)}`,
      unit: 'sq. units',
      extras: [
        { label: 'Perimeter', value: `${formatPhysicsNumber(2 * s, precision)} units` },
        { label: 'Semi-perimeter (s)', value: `${formatPhysicsNumber(s, precision)} units` },
        { label: 'Angles (A, B, C)', value: `${formatPhysicsNumber(angleA, 2)}°, ${formatPhysicsNumber(angleB, 2)}°, ${formatPhysicsNumber(angleC, 2)}°` },
      ],
    };
  }

  if (mode === 'sas') {
    const a = parsePhysicsInput(inputs.a ?? '', 'Side a', { positiveOnly: true });
    if (!a.ok) return a;
    const b = parsePhysicsInput(inputs.b ?? '', 'Side b', { positiveOnly: true });
    if (!b.ok) return b;
    const angleC = parsePhysicsInput(inputs.angleDeg ?? '', 'Included Angle C (°)', {
      positiveOnly: true,
    });
    if (!angleC.ok) return angleC;
    if (angleC.value >= 180) {
      return { ok: false, error: 'Included angle C must be strictly between 0° and 180°.' };
    }

    const radC = degToRad(angleC.value);
    const c = Math.sqrt(a.value ** 2 + b.value ** 2 - 2 * a.value * b.value * Math.cos(radC));
    const area = 0.5 * a.value * b.value * Math.sin(radC);
    const cosA = Math.max(-1, Math.min(1, (b.value ** 2 + c ** 2 - a.value ** 2) / (2 * b.value * c)));
    const angleA = radToDeg(Math.acos(cosA));
    const angleB = 180 - angleA - angleC.value;

    return {
      ok: true,
      formula: 'c = √(a² + b² - 2ab·cos C)',
      substituted: `a=${a.value}, b=${b.value}, C=${angleC.value}°`,
      resultValue: c,
      formattedResult: `Side c = ${formatPhysicsNumber(c, precision)}`,
      unit: 'units',
      extras: [
        { label: 'Angles (A, B, C)', value: `${formatPhysicsNumber(angleA, 2)}°, ${formatPhysicsNumber(angleB, 2)}°, ${formatPhysicsNumber(angleC.value, 2)}°` },
        { label: 'Area', value: `${formatPhysicsNumber(area, precision)} sq. units` },
        { label: 'Perimeter', value: `${formatPhysicsNumber(a.value + b.value + c, precision)} units` },
      ],
    };
  }

  // ASA: Angles A, B and included side c (or opposite side a via Law of Sines -> using A, B, and side a)
  const angleA = parsePhysicsInput(inputs.angleDeg ?? '', 'Angle A (°)', { positiveOnly: true });
  if (!angleA.ok) return angleA;
  const angleB = parsePhysicsInput(inputs.angle2Deg ?? '', 'Angle B (°)', { positiveOnly: true });
  if (!angleB.ok) return angleB;
  if (angleA.value + angleB.value >= 180) {
    return { ok: false, error: 'Sum of angles A + B must be strictly less than 180°.' };
  }
  const c = parsePhysicsInput(inputs.c ?? '', 'Included Side c', { positiveOnly: true });
  if (!c.ok) return c;

  const angleC = 180 - angleA.value - angleB.value;
  const sinC = Math.sin(degToRad(angleC));
  const a = (c.value * Math.sin(degToRad(angleA.value))) / sinC;
  const b = (c.value * Math.sin(degToRad(angleB.value))) / sinC;
  const area = 0.5 * a * b * sinC;

  return {
    ok: true,
    formula: 'Law of Sines: a/sin A = b/sin B = c/sin C',
    substituted: `A=${angleA.value}°, B=${angleB.value}°, C=${formatPhysicsNumber(angleC, 2)}°, c=${c.value}`,
    resultValue: area,
    formattedResult: `a = ${formatPhysicsNumber(a, precision)}, b = ${formatPhysicsNumber(b, precision)}`,
    unit: 'units',
    extras: [
      { label: 'Third Angle (C)', value: `${formatPhysicsNumber(angleC, 2)}°` },
      { label: 'Area', value: `${formatPhysicsNumber(area, precision)} sq. units` },
      { label: 'Perimeter', value: `${formatPhysicsNumber(a + b + c.value, precision)} units` },
    ],
  };
}
