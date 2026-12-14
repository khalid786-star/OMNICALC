import {
  formatPhysicsNumber,
  parsePhysicsInput,
  type PhysicsOutcome,
} from './physics-engine';

export type { PhysicsOutcome };

// 1. Marks Calculator
export interface SubjectMarksInput {
  name: string;
  obtained: string;
  maximum: string;
}

export interface MarksSubjectBreakdown {
  name: string;
  obtained: number;
  maximum: number;
  percentage: number;
}

export type MarksOutcome =
  | {
      ok: true;
      totalObtained: number;
      totalMaximum: number;
      overallPercentage: number;
      formattedOverall: string;
      subjects: MarksSubjectBreakdown[];
      formula: string;
      steps: string[];
    }
  | { ok: false; error: string };

export function calculateDiplomaMarks(
  subjects: SubjectMarksInput[],
  precision = 2
): MarksOutcome {
  if (subjects.length === 0) {
    return { ok: false, error: 'Add at least one subject.' };
  }

  let totalObtained = 0;
  let totalMaximum = 0;
  const breakdown: MarksSubjectBreakdown[] = [];

  for (let i = 0; i < subjects.length; i += 1) {
    const label = subjects[i].name.trim() || `Subject ${i + 1}`;
    const obt = parsePhysicsInput(subjects[i].obtained, `${label} Obtained Marks`, {
      nonNegative: true,
    });
    if (!obt.ok) return obt;

    const max = parsePhysicsInput(subjects[i].maximum, `${label} Maximum Marks`, {
      positiveOnly: true,
    });
    if (!max.ok) return max;

    if (obt.value > max.value) {
      return {
        ok: false,
        error: `${label}: Obtained marks (${obt.value}) cannot exceed maximum marks (${max.value}).`,
      };
    }

    const pct = (obt.value / max.value) * 100;
    totalObtained += obt.value;
    totalMaximum += max.value;
    breakdown.push({
      name: label,
      obtained: obt.value,
      maximum: max.value,
      percentage: pct,
    });
  }

  const overallPercentage = (totalObtained / totalMaximum) * 100;
  const formattedOverall = `${formatPhysicsNumber(overallPercentage, precision)}%`;

  return {
    ok: true,
    totalObtained,
    totalMaximum,
    overallPercentage,
    formattedOverall,
    subjects: breakdown,
    formula: 'Overall % = (Σ Obtained Marks / Σ Maximum Marks) × 100',
    steps: [
      `Total Obtained = ${formatPhysicsNumber(totalObtained, 2)}`,
      `Total Maximum = ${formatPhysicsNumber(totalMaximum, 2)}`,
      `Overall % = (${formatPhysicsNumber(totalObtained, 2)} / ${formatPhysicsNumber(totalMaximum, 2)}) × 100 = ${formattedOverall}`,
    ],
  };
}

// 2. Attendance Calculator
export function calculateAttendance(
  rawAttended: string,
  rawTotal: string,
  rawTargetPercent = '75',
  precision = 2
): PhysicsOutcome {
  const att = parsePhysicsInput(rawAttended, 'Classes Attended', { nonNegative: true });
  if (!att.ok) return att;
  const tot = parsePhysicsInput(rawTotal, 'Total Classes', { positiveOnly: true });
  if (!tot.ok) return tot;

  if (!Number.isInteger(att.value) || !Number.isInteger(tot.value)) {
    return { ok: false, error: 'Classes Attended and Total Classes must be whole integers.' };
  }
  if (att.value > tot.value) {
    return { ok: false, error: 'Classes Attended cannot exceed Total Classes.' };
  }

  const target = parsePhysicsInput(rawTargetPercent, 'Target Percentage (%)', {
    positiveOnly: true,
  });
  if (!target.ok) return target;
  if (target.value > 100) {
    return { ok: false, error: 'Target Percentage cannot exceed 100%.' };
  }

  const currentPct = (att.value / tot.value) * 100;
  const extras: { label: string; value: string }[] = [
    { label: 'Target Percentage', value: `${formatPhysicsNumber(target.value, precision)}%` },
  ];

  if (currentPct < target.value) {
    if (target.value === 100) {
      extras.push({
        label: 'Classes Needed for 100%',
        value: 'Not reachable (missed classes > 0)',
      });
    } else {
      // (att + x) / (tot + x) >= target / 100  =>  x >= (target*tot - 100*att) / (100 - target)
      const needed = Math.ceil(
        (target.value * tot.value - 100 * att.value) / (100 - target.value)
      );
      extras.push({
        label: `Classes Needed for ${formatPhysicsNumber(target.value, 1)}%`,
        value: `${Math.max(0, needed)} consecutive classes`,
      });
    }
  } else {
    // att / (tot + m) >= target / 100  =>  m <= (100*att - target*tot) / target
    const canMiss = Math.floor((100 * att.value - target.value * tot.value) / target.value);
    extras.push({
      label: `Max Classes Can Miss (≥ ${formatPhysicsNumber(target.value, 1)}%)`,
      value: `${Math.max(0, canMiss)} classes`,
    });
  }

  return {
    ok: true,
    formula: 'Attendance % = (Attended / Total) × 100',
    substituted: `(${att.value} / ${tot.value}) × 100`,
    resultValue: currentPct,
    formattedResult: `${formatPhysicsNumber(currentPct, precision)}%`,
    unit: '%',
    extras,
  };
}

// 3. GPA / CGPA & Conversion
export interface GpaEntryInput {
  label: string;
  credits: string;
  gradePoint: string;
}

export function calculateWeightedGpa(
  mode: 'sgpa' | 'cgpa',
  entries: GpaEntryInput[],
  precision = 2
): PhysicsOutcome {
  if (entries.length === 0) {
    return {
      ok: false,
      error: mode === 'sgpa' ? 'Add at least one subject.' : 'Add at least one semester.',
    };
  }

  let weightedSum = 0;
  let totalCredits = 0;

  for (let i = 0; i < entries.length; i += 1) {
    const rowLabel =
      entries[i].label.trim() || (mode === 'sgpa' ? `Subject ${i + 1}` : `Semester ${i + 1}`);
    const cred = parsePhysicsInput(entries[i].credits, `${rowLabel} Credits`, {
      positiveOnly: true,
    });
    if (!cred.ok) return cred;

    const gp = parsePhysicsInput(
      entries[i].gradePoint,
      `${rowLabel} ${mode === 'sgpa' ? 'Grade Point' : 'SGPA'}`,
      { nonNegative: true }
    );
    if (!gp.ok) return gp;
    if (gp.value > 10) {
      return {
        ok: false,
        error: `${rowLabel}: Grade point / SGPA (${gp.value}) cannot exceed 10 on a 10-point scale.`,
      };
    }

    weightedSum += cred.value * gp.value;
    totalCredits += cred.value;
  }

  const gpa = weightedSum / totalCredits;
  const label = mode === 'sgpa' ? 'SGPA' : 'CGPA';
  return {
    ok: true,
    formula: `${label} = Σ(Credits × ${mode === 'sgpa' ? 'Grade Point' : 'SGPA'}) / Σ(Credits)`,
    substituted: `${formatPhysicsNumber(weightedSum, precision)} / ${formatPhysicsNumber(totalCredits, 2)}`,
    resultValue: gpa,
    formattedResult: `${label} = ${formatPhysicsNumber(gpa, precision)}`,
    unit: 'GPA',
    extras: [
      { label: 'Total Credits', value: formatPhysicsNumber(totalCredits, 2) },
      { label: 'Weighted Grade Points', value: formatPhysicsNumber(weightedSum, precision) },
    ],
  };
}

export function convertCgpaToPercentage(
  rawCgpa: string,
  rawMultiplier = '9.5',
  rawOffset = '0',
  precision = 2
): PhysicsOutcome {
  const cgpa = parsePhysicsInput(rawCgpa, 'CGPA', { nonNegative: true });
  if (!cgpa.ok) return cgpa;
  if (cgpa.value > 10) {
    return { ok: false, error: 'CGPA cannot exceed 10.' };
  }

  const mult = parsePhysicsInput(rawMultiplier, 'Conversion Multiplier', { positiveOnly: true });
  if (!mult.ok) return mult;
  const offset = parsePhysicsInput(rawOffset.trim() ? rawOffset : '0', 'Offset');
  if (!offset.ok) return offset;

  const pct = cgpa.value * mult.value + offset.value;
  if (pct < 0 || pct > 100) {
    return {
      ok: false,
      error: `Configured formula yielded ${formatPhysicsNumber(pct, 2)}%, which is outside 0%–100%. Adjust multiplier or offset.`,
    };
  }

  return {
    ok: true,
    formula: 'Percentage = (CGPA × Multiplier) + Offset',
    substituted: `(${formatPhysicsNumber(cgpa.value, 2)} × ${formatPhysicsNumber(mult.value, 2)}) + ${formatPhysicsNumber(offset.value, 2)}`,
    resultValue: pct,
    formattedResult: `${formatPhysicsNumber(pct, precision)}%`,
    unit: '%',
  };
}

// 4. Internal and External Marks
export interface InternalExternalSubjectInput {
  name: string;
  internalObtained: string;
  internalMax: string;
  externalObtained: string;
  externalMax: string;
}

export interface InternalExternalThreshold {
  minInternalPercent?: string;
  minExternalPercent?: string;
  minCombinedPercent?: string;
}

export interface InternalExternalSubjectResult {
  name: string;
  internalObtained: number;
  internalMax: number;
  externalObtained: number;
  externalMax: number;
  combinedObtained: number;
  combinedMax: number;
  combinedPercent: number;
  status?: 'PASS' | 'FAIL';
}

export type InternalExternalOutcome =
  | {
      ok: true;
      totalInternalObtained: number;
      totalInternalMax: number;
      totalExternalObtained: number;
      totalExternalMax: number;
      totalCombinedObtained: number;
      totalCombinedMax: number;
      overallPercent: number;
      overallStatus?: 'PASS' | 'FAIL';
      subjects: InternalExternalSubjectResult[];
      formula: string;
    }
  | { ok: false; error: string };

export function calculateInternalExternalMarks(
  subjects: InternalExternalSubjectInput[],
  thresholds: InternalExternalThreshold = {}
): InternalExternalOutcome {
  if (subjects.length === 0) {
    return { ok: false, error: 'Add at least one subject.' };
  }

  let minIntPct: number | undefined;
  let minExtPct: number | undefined;
  let minCombPct: number | undefined;

  if (thresholds.minInternalPercent?.trim()) {
    const p = parsePhysicsInput(thresholds.minInternalPercent, 'Min Internal %', {
      nonNegative: true,
    });
    if (!p.ok) return p;
    if (p.value > 100) return { ok: false, error: 'Min Internal % cannot exceed 100%.' };
    minIntPct = p.value;
  }
  if (thresholds.minExternalPercent?.trim()) {
    const p = parsePhysicsInput(thresholds.minExternalPercent, 'Min External %', {
      nonNegative: true,
    });
    if (!p.ok) return p;
    if (p.value > 100) return { ok: false, error: 'Min External % cannot exceed 100%.' };
    minExtPct = p.value;
  }
  if (thresholds.minCombinedPercent?.trim()) {
    const p = parsePhysicsInput(thresholds.minCombinedPercent, 'Min Combined %', {
      nonNegative: true,
    });
    if (!p.ok) return p;
    if (p.value > 100) return { ok: false, error: 'Min Combined % cannot exceed 100%.' };
    minCombPct = p.value;
  }

  const hasPassRules =
    minIntPct !== undefined || minExtPct !== undefined || minCombPct !== undefined;

  let totalIntObt = 0;
  let totalIntMax = 0;
  let totalExtObt = 0;
  let totalExtMax = 0;
  const results: InternalExternalSubjectResult[] = [];

  for (let i = 0; i < subjects.length; i += 1) {
    const label = subjects[i].name.trim() || `Subject ${i + 1}`;
    const iObt = parsePhysicsInput(subjects[i].internalObtained, `${label} Internal Obtained`, {
      nonNegative: true,
    });
    if (!iObt.ok) return iObt;
    const iMax = parsePhysicsInput(subjects[i].internalMax, `${label} Internal Max`, {
      nonNegative: true,
    });
    if (!iMax.ok) return iMax;
    if (iObt.value > iMax.value) {
      return { ok: false, error: `${label}: Internal marks exceed internal maximum.` };
    }

    const eObt = parsePhysicsInput(subjects[i].externalObtained, `${label} External Obtained`, {
      nonNegative: true,
    });
    if (!eObt.ok) return eObt;
    const eMax = parsePhysicsInput(subjects[i].externalMax, `${label} External Max`, {
      nonNegative: true,
    });
    if (!eMax.ok) return eMax;
    if (eObt.value > eMax.value) {
      return { ok: false, error: `${label}: External marks exceed external maximum.` };
    }

    const combMax = iMax.value + eMax.value;
    if (combMax <= 0) {
      return { ok: false, error: `${label}: Total maximum marks must be greater than zero.` };
    }

    const combObt = iObt.value + eObt.value;
    const combPct = (combObt / combMax) * 100;

    let status: 'PASS' | 'FAIL' | undefined;
    if (hasPassRules) {
      const intPct = iMax.value > 0 ? (iObt.value / iMax.value) * 100 : 100;
      const extPct = eMax.value > 0 ? (eObt.value / eMax.value) * 100 : 100;
      const intOk = minIntPct === undefined || intPct >= minIntPct;
      const extOk = minExtPct === undefined || extPct >= minExtPct;
      const combOk = minCombPct === undefined || combPct >= minCombPct;
      status = intOk && extOk && combOk ? 'PASS' : 'FAIL';
    }

    totalIntObt += iObt.value;
    totalIntMax += iMax.value;
    totalExtObt += eObt.value;
    totalExtMax += eMax.value;

    results.push({
      name: label,
      internalObtained: iObt.value,
      internalMax: iMax.value,
      externalObtained: eObt.value,
      externalMax: eMax.value,
      combinedObtained: combObt,
      combinedMax: combMax,
      combinedPercent: combPct,
      status,
    });
  }

  const totalCombObt = totalIntObt + totalExtObt;
  const totalCombMax = totalIntMax + totalExtMax;
  const overallPercent = (totalCombObt / totalCombMax) * 100;

  let overallStatus: 'PASS' | 'FAIL' | undefined;
  if (hasPassRules) {
    overallStatus = results.every((r) => r.status === 'PASS') ? 'PASS' : 'FAIL';
  }

  return {
    ok: true,
    totalInternalObtained: totalIntObt,
    totalInternalMax: totalIntMax,
    totalExternalObtained: totalExtObt,
    totalExternalMax: totalExtMax,
    totalCombinedObtained: totalCombObt,
    totalCombinedMax: totalCombMax,
    overallPercent,
    overallStatus,
    subjects: results,
    formula: 'Combined = Internal + External;  Overall % = (Total Combined / Total Max) × 100',
  };
}

// 5. Study Performance & Target Marks Calculator
export function calculateStudyPerformance(
  subjects: SubjectMarksInput[],
  rawTargetOverallPercent = '',
  rawUpcomingMaxMarks = '',
  precision = 2
): PhysicsOutcome {
  const marksRes = calculateDiplomaMarks(subjects, precision);
  if (!marksRes.ok) return marksRes;

  const sortedByPct = [...marksRes.subjects].sort((a, b) => b.percentage - a.percentage);
  const highest = sortedByPct[0];
  const lowest = sortedByPct[sortedByPct.length - 1];
  const avgMarks = marksRes.totalObtained / marksRes.subjects.length;

  const extras: { label: string; value: string }[] = [
    { label: 'Average Marks / Subject', value: formatPhysicsNumber(avgMarks, precision) },
    {
      label: 'Highest Subject',
      value: `${highest.name} (${formatPhysicsNumber(highest.percentage, precision)}%)`,
    },
    {
      label: 'Lowest Subject',
      value: `${lowest.name} (${formatPhysicsNumber(lowest.percentage, precision)}%)`,
    },
  ];

  if (rawTargetOverallPercent.trim() && rawUpcomingMaxMarks.trim()) {
    const targetPct = parsePhysicsInput(rawTargetOverallPercent, 'Target Overall %', {
      positiveOnly: true,
    });
    if (!targetPct.ok) return targetPct;
    if (targetPct.value > 100) {
      return { ok: false, error: 'Target Overall % cannot exceed 100%.' };
    }

    const upcomingMax = parsePhysicsInput(rawUpcomingMaxMarks, 'Upcoming Exam Max Marks', {
      positiveOnly: true,
    });
    if (!upcomingMax.ok) return upcomingMax;

    const newTotalMax = marksRes.totalMaximum + upcomingMax.value;
    const requiredTotal = (targetPct.value / 100) * newTotalMax;
    const requiredUpcoming = requiredTotal - marksRes.totalObtained;

    if (requiredUpcoming > upcomingMax.value) {
      extras.push({
        label: `Target ${formatPhysicsNumber(targetPct.value, 1)}% Marks Needed`,
        value: `${formatPhysicsNumber(requiredUpcoming, 2)} / ${upcomingMax.value} (Exceeds 100% max)`,
      });
    } else if (requiredUpcoming <= 0) {
      extras.push({
        label: `Target ${formatPhysicsNumber(targetPct.value, 1)}% Marks Needed`,
        value: `0 / ${upcomingMax.value} (Already achieved)`,
      });
    } else {
      extras.push({
        label: `Target ${formatPhysicsNumber(targetPct.value, 1)}% Marks Needed`,
        value: `${formatPhysicsNumber(requiredUpcoming, 2)} / ${upcomingMax.value}`,
      });
    }
  }

  return {
    ok: true,
    formula: 'Average = Σ Obtained / n,  Target = (Target% × NewTotalMax) − CurrentObtained',
    substituted: `${marksRes.subjects.length} subjects, Total = ${formatPhysicsNumber(marksRes.totalObtained, 2)} / ${formatPhysicsNumber(marksRes.totalMaximum, 2)}`,
    resultValue: marksRes.overallPercentage,
    formattedResult: `${marksRes.formattedOverall} (${formatPhysicsNumber(avgMarks, precision)} avg)`,
    unit: 'performance',
    extras,
  };
}
