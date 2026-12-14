import {
  formatPhysicsNumber,
  parsePhysicsInput,
  type PhysicsOutcome,
} from './physics-engine';

export type { PhysicsOutcome };

export type UnitSystem = 'metric' | 'imperial';
export type BiologicalSex = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';

const LB_TO_KG = 0.45359237;
const IN_TO_CM = 2.54;
const MI_TO_KM = 1.609344;

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, { label: string; factor: number }> = {
  sedentary: { label: 'Sedentary (desk/little exercise)', factor: 1.2 },
  light: { label: 'Light (1–3 days/week)', factor: 1.375 },
  moderate: { label: 'Moderate (3–5 days/week)', factor: 1.55 },
  active: { label: 'Active (6–7 days/week)', factor: 1.725 },
  very_active: { label: 'Very Active (intense/physical job)', factor: 1.9 },
};

function resolveWeightKg(
  unitSystem: UnitSystem,
  rawWeight: string
): { ok: true; kg: number } | { ok: false; error: string } {
  const w = parsePhysicsInput(rawWeight, unitSystem === 'metric' ? 'Weight (kg)' : 'Weight (lb)', {
    positiveOnly: true,
  });
  if (!w.ok) return w;
  return { ok: true, kg: unitSystem === 'metric' ? w.value : w.value * LB_TO_KG };
}

function resolveHeightCm(
  unitSystem: UnitSystem,
  rawPrimary: string,
  rawInches = '0'
): { ok: true; cm: number } | { ok: false; error: string } {
  if (unitSystem === 'metric') {
    const h = parsePhysicsInput(rawPrimary, 'Height (cm)', { positiveOnly: true });
    if (!h.ok) return h;
    return { ok: true, cm: h.value };
  }

  const ft = parsePhysicsInput(rawPrimary, 'Height (ft)', { nonNegative: true });
  if (!ft.ok) return ft;
  const inc = parsePhysicsInput(rawInches.trim() ? rawInches : '0', 'Height (in)', {
    nonNegative: true,
  });
  if (!inc.ok) return inc;
  const totalInches = ft.value * 12 + inc.value;
  if (totalInches <= 0) {
    return { ok: false, error: 'Total height must be greater than zero.' };
  }
  return { ok: true, cm: totalInches * IN_TO_CM };
}

// 1. BMI Calculator
export function calculateBmi(
  unitSystem: UnitSystem,
  rawWeight: string,
  rawHeightPrimary: string,
  rawHeightInches = '0',
  precision = 1
): PhysicsOutcome {
  const weight = resolveWeightKg(unitSystem, rawWeight);
  if (!weight.ok) return weight;
  const height = resolveHeightCm(unitSystem, rawHeightPrimary, rawHeightInches);
  if (!height.ok) return height;

  const heightM = height.cm / 100;
  const bmi = weight.kg / (heightM * heightM);

  let category = 'Obesity';
  if (bmi < 18.5) category = 'Underweight';
  else if (bmi < 25) category = 'Normal weight range';
  else if (bmi < 30) category = 'Overweight';

  return {
    ok: true,
    formula:
      unitSystem === 'metric'
        ? 'BMI = weight (kg) / [height (m)]²'
        : 'BMI = 703 × weight (lb) / [height (in)]²',
    substituted: `${formatPhysicsNumber(weight.kg, 1)} kg / (${formatPhysicsNumber(heightM, 3)} m)²`,
    resultValue: bmi,
    formattedResult: formatPhysicsNumber(bmi, precision),
    unit: 'kg/m²',
    extras: [
      { label: 'Category', value: category },
      {
        label: 'Limitations',
        value:
          'BMI does not distinguish muscle from fat, bone density, or fat distribution. Not medical advice.',
      },
    ],
  };
}

// 2. BMR Calculator (Mifflin-St Jeor)
export function calculateBmr(
  sex: BiologicalSex,
  unitSystem: UnitSystem,
  rawAge: string,
  rawWeight: string,
  rawHeightPrimary: string,
  rawHeightInches = '0',
  precision = 0
): PhysicsOutcome {
  const age = parsePhysicsInput(rawAge, 'Age (years)', { positiveOnly: true });
  if (!age.ok) return age;
  if (age.value > 120) {
    return { ok: false, error: 'Enter a realistic age up to 120 years.' };
  }

  const weight = resolveWeightKg(unitSystem, rawWeight);
  if (!weight.ok) return weight;
  const height = resolveHeightCm(unitSystem, rawHeightPrimary, rawHeightInches);
  if (!height.ok) return height;

  const s = sex === 'male' ? 5 : -161;
  const bmr = 10 * weight.kg + 6.25 * height.cm - 5 * age.value + s;

  return {
    ok: true,
    formula:
      sex === 'male'
        ? 'Mifflin-St Jeor (Male): 10·W(kg) + 6.25·H(cm) − 5·Age + 5'
        : 'Mifflin-St Jeor (Female): 10·W(kg) + 6.25·H(cm) − 5·Age − 161',
    substituted: `10×${formatPhysicsNumber(weight.kg, 1)} + 6.25×${formatPhysicsNumber(height.cm, 1)} − 5×${age.value} ${s >= 0 ? `+ ${s}` : `− ${Math.abs(s)}`}`,
    resultValue: bmr,
    formattedResult: formatPhysicsNumber(bmr, precision),
    unit: 'kcal/day',
    extras: [
      {
        label: 'Assumptions',
        value:
          'Estimates resting energy expenditure in adults; actual needs vary by body composition and health. Not medical advice.',
      },
    ],
  };
}

// 3. Daily Calorie Calculator
export function calculateDailyCalories(
  sex: BiologicalSex,
  unitSystem: UnitSystem,
  rawAge: string,
  rawWeight: string,
  rawHeightPrimary: string,
  activity: ActivityLevel,
  goalOffsetKcal = 0,
  rawHeightInches = '0'
): PhysicsOutcome {
  const bmrRes = calculateBmr(
    sex,
    unitSystem,
    rawAge,
    rawWeight,
    rawHeightPrimary,
    rawHeightInches,
    0
  );
  if (!bmrRes.ok) return bmrRes;

  const mult = ACTIVITY_MULTIPLIERS[activity];
  const maintenance = bmrRes.resultValue * mult.factor;
  // Cap optional goal adjustments to gentle, non-extreme offsets (-500 to +500 kcal/day)
  const safeOffset = Math.max(-500, Math.min(500, goalOffsetKcal));
  const goalCalories = Math.max(1200, maintenance + safeOffset);

  const extras: { label: string; value: string }[] = [
    { label: 'Estimated BMR', value: `${Math.round(bmrRes.resultValue)} kcal/day` },
    { label: 'Activity Multiplier', value: `× ${mult.factor} (${mult.label})` },
  ];

  if (safeOffset !== 0) {
    extras.push({
      label: safeOffset < 0 ? 'Moderate Deficit Goal' : 'Mild Surplus Goal',
      value: `${Math.round(goalCalories)} kcal/day (${safeOffset > 0 ? '+' : ''}${safeOffset})`,
    });
  }

  extras.push({
    label: 'Notice',
    value: 'Informational estimate only, not medical or nutritional advice.',
  });

  return {
    ok: true,
    formula: 'Maintenance Calories = BMR × Activity Factor',
    substituted: `${Math.round(bmrRes.resultValue)} kcal × ${mult.factor}`,
    resultValue: maintenance,
    formattedResult: `${Math.round(maintenance)}`,
    unit: 'kcal/day',
    extras,
  };
}

// 4. Ideal Weight Estimator (Devine 1974 + Healthy BMI Range)
export function calculateIdealWeight(
  sex: BiologicalSex,
  unitSystem: UnitSystem,
  rawHeightPrimary: string,
  rawHeightInches = '0',
  precision = 1
): PhysicsOutcome {
  const height = resolveHeightCm(unitSystem, rawHeightPrimary, rawHeightInches);
  if (!height.ok) return height;

  const heightInches = height.cm / IN_TO_CM;
  const heightM = height.cm / 100;
  const baseKg = sex === 'male' ? 50.0 : 45.5;
  const devineKg = baseKg + 2.3 * Math.max(0, heightInches - 60);

  const bmiMinKg = 18.5 * heightM * heightM;
  const bmiMaxKg = 24.9 * heightM * heightM;

  const displayWeight = unitSystem === 'metric' ? devineKg : devineKg / LB_TO_KG;
  const displayUnit = unitSystem === 'metric' ? 'kg' : 'lb';
  const minDisp = unitSystem === 'metric' ? bmiMinKg : bmiMinKg / LB_TO_KG;
  const maxDisp = unitSystem === 'metric' ? bmiMaxKg : bmiMaxKg / LB_TO_KG;

  const extras: { label: string; value: string }[] = [
    {
      label: 'BMI 18.5–24.9 Range',
      value: `${formatPhysicsNumber(minDisp, 1)} – ${formatPhysicsNumber(maxDisp, 1)} ${displayUnit}`,
    },
    {
      label: 'Disclaimer',
      value:
        'There is no single ideal weight for everyone; muscle mass, frame size, and health factors vary.',
    },
  ];

  if (heightInches < 60) {
    extras.unshift({
      label: 'Height Note',
      value: 'Devine formula baseline is 5 ft (60 in); BMI range above is more informative below 5 ft.',
    });
  }

  return {
    ok: true,
    formula:
      sex === 'male'
        ? 'Devine (Male): 50.0 + 2.3 × (Height_in − 60) kg'
        : 'Devine (Female): 45.5 + 2.3 × (Height_in − 60) kg',
    substituted: `Height = ${formatPhysicsNumber(height.cm, 1)} cm (${formatPhysicsNumber(heightInches, 1)} in)`,
    resultValue: displayWeight,
    formattedResult: formatPhysicsNumber(displayWeight, precision),
    unit: displayUnit,
    extras,
  };
}

// 5. Body Fat Calculator (US Navy Method)
export function calculateBodyFatNavy(
  sex: BiologicalSex,
  unitSystem: UnitSystem,
  rawHeightPrimary: string,
  rawNeck: string,
  rawWaist: string,
  rawHip = '',
  rawHeightInches = '0',
  precision = 1
): PhysicsOutcome {
  const height = resolveHeightCm(unitSystem, rawHeightPrimary, rawHeightInches);
  if (!height.ok) return height;

  const lengthUnit = unitSystem === 'metric' ? 'cm' : 'in';
  const neckP = parsePhysicsInput(rawNeck, `Neck (${lengthUnit})`, { positiveOnly: true });
  if (!neckP.ok) return neckP;
  const waistP = parsePhysicsInput(rawWaist, `Waist (${lengthUnit})`, { positiveOnly: true });
  if (!waistP.ok) return waistP;

  const neckCm = unitSystem === 'metric' ? neckP.value : neckP.value * IN_TO_CM;
  const waistCm = unitSystem === 'metric' ? waistP.value : waistP.value * IN_TO_CM;

  let bodyFat = 0;
  let formula = '';
  let substituted = '';

  if (sex === 'male') {
    const diff = waistCm - neckCm;
    if (diff <= 0) {
      return {
        ok: false,
        error: 'For the US Navy male formula, waist circumference must be greater than neck circumference.',
      };
    }
    const denom =
      1.0324 - 0.19077 * Math.log10(diff) + 0.15456 * Math.log10(height.cm);
    bodyFat = 495 / denom - 450;
    formula =
      'US Navy (Male): 495 / (1.0324 − 0.19077·log₁₀(Waist−Neck) + 0.15456·log₁₀(Height)) − 450';
    substituted = `Waist=${formatPhysicsNumber(waistCm, 1)} cm, Neck=${formatPhysicsNumber(neckCm, 1)} cm, Height=${formatPhysicsNumber(height.cm, 1)} cm`;
  } else {
    const hipP = parsePhysicsInput(rawHip, `Hip (${lengthUnit})`, { positiveOnly: true });
    if (!hipP.ok) return hipP;
    const hipCm = unitSystem === 'metric' ? hipP.value : hipP.value * IN_TO_CM;
    const sumDiff = waistCm + hipCm - neckCm;
    if (sumDiff <= 0) {
      return {
        ok: false,
        error: 'Waist + Hip circumference must be greater than Neck circumference.',
      };
    }
    const denom =
      1.29579 - 0.35004 * Math.log10(sumDiff) + 0.221 * Math.log10(height.cm);
    bodyFat = 495 / denom - 450;
    formula =
      'US Navy (Female): 495 / (1.29579 − 0.35004·log₁₀(Waist+Hip−Neck) + 0.221·log₁₀(Height)) − 450';
    substituted = `Waist=${formatPhysicsNumber(waistCm, 1)} cm, Hip=${formatPhysicsNumber(hipCm, 1)} cm, Neck=${formatPhysicsNumber(neckCm, 1)} cm, Height=${formatPhysicsNumber(height.cm, 1)} cm`;
  }

  if (!Number.isFinite(bodyFat) || bodyFat < 2 || bodyFat > 75) {
    return {
      ok: false,
      error: 'Measurements produced an out-of-range estimate (2%–75%). Please re-check measurements.',
    };
  }

  return {
    ok: true,
    formula,
    substituted,
    resultValue: bodyFat,
    formattedResult: `${formatPhysicsNumber(bodyFat, precision)}%`,
    unit: '%',
    extras: [
      {
        label: 'Note',
        value: 'Tape-measure circumference estimate only; not a clinical body-composition scan.',
      },
    ],
  };
}

// 6. Water Intake Estimator
export function calculateWaterIntake(
  unitSystem: UnitSystem,
  rawWeight: string,
  rawMlPerKg = '33',
  rawExerciseMin = '0',
  precision = 2
): PhysicsOutcome {
  const weight = resolveWeightKg(unitSystem, rawWeight);
  if (!weight.ok) return weight;

  const mlPerKg = parsePhysicsInput(rawMlPerKg.trim() ? rawMlPerKg : '33', 'Intake Rate (mL/kg)', {
    positiveOnly: true,
  });
  if (!mlPerKg.ok) return mlPerKg;
  if (mlPerKg.value > 80) {
    return { ok: false, error: 'Intake rate should be reasonable (up to 80 mL/kg).' };
  }

  const exercise = parsePhysicsInput(
    rawExerciseMin.trim() ? rawExerciseMin : '0',
    'Exercise (minutes)',
    { nonNegative: true }
  );
  if (!exercise.ok) return exercise;

  const baseMl = weight.kg * mlPerKg.value;
  const activityMl = (exercise.value / 30) * 350;
  const totalMl = baseMl + activityMl;
  const liters = totalMl / 1000;
  const flOz = totalMl / 29.5735296;

  return {
    ok: true,
    formula: 'Water (mL) = Weight(kg) × Rate(mL/kg) + (Exercise_min / 30) × 350 mL',
    substituted: `${formatPhysicsNumber(weight.kg, 1)} kg × ${mlPerKg.value} mL/kg + ${Math.round(activityMl)} mL`,
    resultValue: liters,
    formattedResult: `${formatPhysicsNumber(liters, precision)} L/day`,
    unit: 'L/day',
    extras: [
      { label: 'Milliliters / Day', value: `${Math.round(totalMl)} mL/day` },
      { label: 'US Fluid Ounces', value: `${Math.round(flOz)} fl oz/day` },
      {
        label: 'Guidance',
        value:
          'Needs vary with climate, humidity, exercise intensity, and health circumstances. Not medical advice.',
      },
    ],
  };
}

// 7. Pace Calculator (Walking / Running)
export type PaceMode = 'pace' | 'duration' | 'distance';

function formatMinSec(totalMinutes: number): string {
  const mins = Math.floor(totalMinutes);
  let secs = Math.round((totalMinutes - mins) * 60);
  let adjMins = mins;
  if (secs === 60) {
    adjMins += 1;
    secs = 0;
  }
  return `${adjMins}:${String(secs).padStart(2, '0')}`;
}

export function calculatePace(
  mode: PaceMode,
  unitSystem: UnitSystem,
  inputs: { distance?: string; durationMinutes?: string; paceMinutesPerUnit?: string },
  precision = 2
): PhysicsOutcome {
  const distUnit = unitSystem === 'metric' ? 'km' : 'mi';

  if (mode === 'pace') {
    const dist = parsePhysicsInput(inputs.distance ?? '', `Distance (${distUnit})`, {
      positiveOnly: true,
    });
    if (!dist.ok) return dist;
    const dur = parsePhysicsInput(inputs.durationMinutes ?? '', 'Duration (minutes)', {
      positiveOnly: true,
    });
    if (!dur.ok) return dur;

    const pace = dur.value / dist.value;
    const speed = dist.value / (dur.value / 60);
    const altDist = unitSystem === 'metric' ? dist.value / MI_TO_KM : dist.value * MI_TO_KM;
    const altPace = dur.value / altDist;
    const altUnit = unitSystem === 'metric' ? 'mi' : 'km';

    return {
      ok: true,
      formula: `Pace = Duration (min) / Distance (${distUnit})`,
      substituted: `${formatPhysicsNumber(dur.value, 2)} min / ${formatPhysicsNumber(dist.value, 2)} ${distUnit}`,
      resultValue: pace,
      formattedResult: `${formatMinSec(pace)} min/${distUnit}`,
      unit: `min/${distUnit}`,
      extras: [
        { label: 'Average Speed', value: `${formatPhysicsNumber(speed, precision)} ${distUnit}/h` },
        { label: `Pace per ${altUnit}`, value: `${formatMinSec(altPace)} min/${altUnit}` },
      ],
    };
  }

  if (mode === 'duration') {
    const dist = parsePhysicsInput(inputs.distance ?? '', `Distance (${distUnit})`, {
      positiveOnly: true,
    });
    if (!dist.ok) return dist;
    const pace = parsePhysicsInput(inputs.paceMinutesPerUnit ?? '', `Pace (min/${distUnit})`, {
      positiveOnly: true,
    });
    if (!pace.ok) return pace;

    const dur = dist.value * pace.value;
    const hrs = Math.floor(dur / 60);
    const remMin = dur - hrs * 60;
    return {
      ok: true,
      formula: 'Duration = Distance × Pace',
      substituted: `${dist.value} ${distUnit} × ${pace.value} min/${distUnit}`,
      resultValue: dur,
      formattedResult: `${formatPhysicsNumber(dur, precision)} min`,
      unit: 'min',
      extras: [
        { label: 'Hours : Minutes', value: `${hrs}h ${formatMinSec(remMin)}` },
      ],
    };
  }

  const dur = parsePhysicsInput(inputs.durationMinutes ?? '', 'Duration (minutes)', {
    positiveOnly: true,
  });
  if (!dur.ok) return dur;
  const pace = parsePhysicsInput(inputs.paceMinutesPerUnit ?? '', `Pace (min/${distUnit})`, {
    positiveOnly: true,
  });
  if (!pace.ok) return pace;

  const dist = dur.value / pace.value;
  return {
    ok: true,
    formula: 'Distance = Duration / Pace',
    substituted: `${dur.value} min / ${pace.value} min/${distUnit}`,
    resultValue: dist,
    formattedResult: `${formatPhysicsNumber(dist, precision)} ${distUnit}`,
    unit: distUnit,
  };
}

// 8. Waist-to-Height Ratio
export function calculateWaistToHeightRatio(
  unitSystem: UnitSystem,
  rawWaist: string,
  rawHeightPrimary: string,
  rawHeightInches = '0',
  precision = 2
): PhysicsOutcome {
  const lengthUnit = unitSystem === 'metric' ? 'cm' : 'in';
  const waistP = parsePhysicsInput(rawWaist, `Waist (${lengthUnit})`, { positiveOnly: true });
  if (!waistP.ok) return waistP;
  const height = resolveHeightCm(unitSystem, rawHeightPrimary, rawHeightInches);
  if (!height.ok) return height;

  const waistCm = unitSystem === 'metric' ? waistP.value : waistP.value * IN_TO_CM;
  const ratio = waistCm / height.cm;

  let note = 'Below 0.40 (under typical reference band)';
  if (ratio >= 0.4 && ratio < 0.5) note = '0.40–0.49 (common standard reference range)';
  else if (ratio >= 0.5 && ratio < 0.6) note = '0.50–0.59 (above 0.5 general reference threshold)';
  else if (ratio >= 0.6) note = '0.60+ (notably above 0.5 general reference threshold)';

  return {
    ok: true,
    formula: 'WHtR = Waist / Height',
    substituted: `${formatPhysicsNumber(waistCm, 1)} cm / ${formatPhysicsNumber(height.cm, 1)} cm`,
    resultValue: ratio,
    formattedResult: formatPhysicsNumber(ratio, precision),
    unit: 'ratio',
    extras: [
      { label: 'Reference Note', value: note },
      { label: 'Disclaimer', value: 'Informational reference only, not medical advice.' },
    ],
  };
}
