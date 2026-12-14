import { formatPhysicsNumber, parsePhysicsInput, type PhysicsOutcome } from './physics-engine';

export interface YmdDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

export interface HmsTime {
  hours: number;
  minutes: number;
  seconds: number;
}

const MS_PER_DAY = 86_400_000;
const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(year: number, month: number): number {
  const baseDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (month === 2 && isLeapYear(year)) return 29;
  return baseDays[month - 1] ?? 0;
}

export function todayYmd(): YmdDate {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

export function formatYmd(d: YmdDate): string {
  const y = String(d.year).padStart(4, '0');
  const m = String(d.month).padStart(2, '0');
  const day = String(d.day).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function ymdToUtcMs(d: YmdDate): number {
  const ms = Date.UTC(d.year, d.month - 1, d.day);
  // Fix 2-digit year JS quirk (years 0..99 map to 1900..1999 in Date.UTC)
  if (d.year >= 0 && d.year < 100) {
    const dt = new Date(ms);
    dt.setUTCFullYear(d.year);
    return dt.getTime();
  }
  return ms;
}

export function utcMsToYmd(ms: number): YmdDate {
  const dt = new Date(ms);
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  };
}

export function getDayOfWeekName(d: YmdDate): string {
  const dt = new Date(ymdToUtcMs(d));
  return DAY_NAMES[dt.getUTCDay()];
}

export function parseYmd(
  raw: string,
  label = 'Date',
): { ok: true; date: YmdDate } | { ok: false; error: string } {
  const trimmed = raw.trim();
  const match = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(trimmed);
  if (!match) {
    return {
      ok: false,
      error: `${label} must use YYYY-MM-DD format (e.g. 2026-03-15).`,
    };
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (!Number.isInteger(year) || year < 1 || year > 9999) {
    return { ok: false, error: `${label}: year must be between 0001 and 9999.` };
  }
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    return { ok: false, error: `${label}: month must be between 01 and 12.` };
  }
  const maxDay = getDaysInMonth(year, month);
  if (!Number.isInteger(day) || day < 1 || day > maxDay) {
    return {
      ok: false,
      error: `${label}: ${MONTH_NAMES[month - 1]} ${year} only has ${maxDay} days.`,
    };
  }

  return { ok: true, date: { year, month, day } };
}

function compareYmd(a: YmdDate, b: YmdDate): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

function diffCalendarYmd(earlier: YmdDate, later: YmdDate): {
  years: number;
  months: number;
  days: number;
} {
  let years = later.year - earlier.year;
  let months = later.month - earlier.month;
  let days = later.day - earlier.day;

  if (days < 0) {
    let prevMonth = later.month - 1;
    let prevYear = later.year;
    if (prevMonth === 0) {
      prevMonth = 12;
      prevYear -= 1;
    }
    days += getDaysInMonth(prevYear, prevMonth);
    months -= 1;
  }

  if (months < 0) {
    months += 12;
    years -= 1;
  }

  return { years, months, days };
}

function addMonthsWithClamp(d: YmdDate, deltaMonths: number): {
  date: YmdDate;
  clampedFrom?: number;
} {
  const zeroBasedMonth = d.month - 1 + deltaMonths;
  const targetYear = d.year + Math.floor(zeroBasedMonth / 12);
  let targetMonth = (zeroBasedMonth % 12) + 1;
  if (targetMonth <= 0) targetMonth += 12;

  const maxDay = getDaysInMonth(targetYear, targetMonth);
  const day = Math.min(d.day, maxDay);
  return {
    date: { year: targetYear, month: targetMonth, day },
    clampedFrom: d.day > maxDay ? d.day : undefined,
  };
}

// ============================================================================
// MODULE 1: DATE CALCULATOR
// ============================================================================

export function calculateDateAge(rawDob: string, rawTarget?: string): PhysicsOutcome {
  const dobRes = parseYmd(rawDob, 'Date of birth');
  if (!dobRes.ok) return dobRes;

  const targetRes =
    rawTarget && rawTarget.trim().length > 0
      ? parseYmd(rawTarget, 'Selected date')
      : { ok: true as const, date: todayYmd() };
  if (!targetRes.ok) return targetRes;

  const dob = dobRes.date;
  const target = targetRes.date;
  if (compareYmd(dob, target) > 0) {
    return { ok: false, error: 'Date of birth cannot be after the target date.' };
  }

  const { years, months, days } = diffCalendarYmd(dob, target);
  const totalDays = Math.round((ymdToUtcMs(target) - ymdToUtcMs(dob)) / MS_PER_DAY);
  const totalMonthsApprox = years * 12 + months;
  const totalWeeks = Math.floor(totalDays / 7);
  const remDays = totalDays % 7;

  return {
    ok: true,
    formula: 'Calendar Age (Years, Months, Days)',
    substituted: `${formatYmd(dob)} → ${formatYmd(target)}`,
    resultValue: years,
    formattedResult: `${years} yr${years === 1 ? '' : 's'}, ${months} mo, ${days} day${days === 1 ? '' : 's'}`,
    unit: '',
    extras: [
      { label: 'Born On', value: `${formatYmd(dob)} (${getDayOfWeekName(dob)})` },
      { label: 'As Of', value: `${formatYmd(target)} (${getDayOfWeekName(target)})` },
      { label: 'Total Days Lived', value: `${totalDays.toLocaleString()} days` },
      { label: 'Total Weeks', value: `${totalWeeks.toLocaleString()} wks, ${remDays} d` },
      { label: 'Completed Months', value: `${totalMonthsApprox} months, ${days} days` },
    ],
  };
}

export function calculateDateDifference(rawStart: string, rawEnd: string): PhysicsOutcome {
  const startRes = parseYmd(rawStart, 'Start date');
  if (!startRes.ok) return startRes;
  const endRes = parseYmd(rawEnd, 'End date');
  if (!endRes.ok) return endRes;

  const start = startRes.date;
  const end = endRes.date;
  const cmp = compareYmd(start, end);
  const earlier = cmp <= 0 ? start : end;
  const later = cmp <= 0 ? end : start;

  const { years, months, days } = diffCalendarYmd(earlier, later);
  const signedDays = Math.round((ymdToUtcMs(end) - ymdToUtcMs(start)) / MS_PER_DAY);
  const totalDays = Math.abs(signedDays);
  const weeks = Math.floor(totalDays / 7);
  const remDays = totalDays % 7;
  const totalMonths = years * 12 + months;

  return {
    ok: true,
    formula: 'ΔDate = End Date − Start Date',
    substituted: `${formatYmd(start)} → ${formatYmd(end)}`,
    resultValue: totalDays,
    formattedResult: `${years}y ${months}m ${days}d (${totalDays.toLocaleString()} days)`,
    unit: '',
    extras: [
      { label: 'Direction', value: cmp > 0 ? 'End date is earlier (absolute shown)' : 'Forward' },
      { label: 'Total Days', value: `${totalDays.toLocaleString()} days (signed ${signedDays >= 0 ? `+${signedDays}` : signedDays})` },
      { label: 'Total Weeks', value: `${weeks.toLocaleString()} weeks, ${remDays} days` },
      { label: 'Total Calendar Months', value: `${totalMonths} months, ${days} days` },
      { label: 'Approximate Years', value: `${formatPhysicsNumber(totalDays / 365.2425, 4)} yrs` },
    ],
  };
}

export function addOrSubtractDate(
  rawStart: string,
  operation: 'add' | 'subtract',
  offsets: { years?: string; months?: string; weeks?: string; days?: string },
): PhysicsOutcome {
  const startRes = parseYmd(rawStart, 'Start date');
  if (!startRes.ok) return startRes;

  const parseOffset = (val: string | undefined, name: string) => {
    const clean = (val ?? '').trim();
    if (!clean) return { ok: true as const, value: 0 };
    const parsed = parsePhysicsInput(clean, name);
    if (!parsed.ok) return parsed;
    if (!Number.isInteger(parsed.value) || parsed.value < 0) {
      return { ok: false as const, error: `${name} must be a non-negative integer.` };
    }
    return { ok: true as const, value: parsed.value };
  };

  const yOff = parseOffset(offsets.years, 'Years');
  if (!yOff.ok) return yOff;
  const mOff = parseOffset(offsets.months, 'Months');
  if (!mOff.ok) return mOff;
  const wOff = parseOffset(offsets.weeks, 'Weeks');
  if (!wOff.ok) return wOff;
  const dOff = parseOffset(offsets.days, 'Days');
  if (!dOff.ok) return dOff;

  const sign = operation === 'add' ? 1 : -1;
  const totalMonthsDelta = sign * (yOff.value * 12 + mOff.value);
  const monthShifted = addMonthsWithClamp(startRes.date, totalMonthsDelta);

  const totalDayDelta = sign * (wOff.value * 7 + dOff.value);
  const finalMs = ymdToUtcMs(monthShifted.date) + totalDayDelta * MS_PER_DAY;
  const finalDate = utcMsToYmd(finalMs);

  if (finalDate.year < 1 || finalDate.year > 9999) {
    return { ok: false, error: 'Resulting date falls outside supported years (0001–9999).' };
  }

  const formatted = formatYmd(finalDate);
  const extras: { label: string; value: string }[] = [
    { label: 'Result Day of Week', value: getDayOfWeekName(finalDate) },
    { label: 'Start Date', value: `${formatYmd(startRes.date)} (${getDayOfWeekName(startRes.date)})` },
    {
      label: 'Offset Applied',
      value: `${operation === 'add' ? '+' : '−'}(${yOff.value}y, ${mOff.value}m, ${wOff.value}w, ${dOff.value}d)`,
    },
  ];
  if (monthShifted.clampedFrom !== undefined) {
    extras.push({
      label: 'Month-End Adjustment',
      value: `Day ${monthShifted.clampedFrom} clamped to ${monthShifted.date.day} (${MONTH_NAMES[monthShifted.date.month - 1]} ${monthShifted.date.year})`,
    });
  }

  return {
    ok: true,
    formula: operation === 'add' ? 'Date + Duration' : 'Date − Duration',
    substituted: `${formatYmd(startRes.date)} ${operation === 'add' ? '+' : '−'} ${yOff.value}y ${mOff.value}m ${wOff.value}w ${dOff.value}d`,
    resultValue: finalMs,
    formattedResult: formatted,
    unit: '',
    extras,
  };
}

export function calculateDaysCalculator(
  mode: 'between' | 'until' | 'since',
  rawPrimary: string,
  rawSecondary?: string,
): PhysicsOutcome {
  if (mode === 'between') {
    const aRes = parseYmd(rawPrimary, 'First date');
    if (!aRes.ok) return aRes;
    const bRes = parseYmd(rawSecondary ?? '', 'Second date');
    if (!bRes.ok) return bRes;
    const diffDays = Math.round((ymdToUtcMs(bRes.date) - ymdToUtcMs(aRes.date)) / MS_PER_DAY);
    const absDays = Math.abs(diffDays);
    return {
      ok: true,
      formula: 'Days Between = |Date₂ − Date₁|',
      substituted: `${formatYmd(aRes.date)} to ${formatYmd(bRes.date)}`,
      resultValue: absDays,
      formattedResult: `${absDays.toLocaleString()} days`,
      unit: '',
      extras: [
        { label: 'Signed Difference', value: `${diffDays >= 0 ? `+${diffDays}` : diffDays} days` },
        { label: 'Weeks + Days', value: `${Math.floor(absDays / 7)} weeks, ${absDays % 7} days` },
        { label: 'Inclusive Day Count', value: `${(absDays + 1).toLocaleString()} days` },
      ],
    };
  }

  const selRes = parseYmd(rawPrimary, 'Selected date');
  if (!selRes.ok) return selRes;
  const refRes =
    rawSecondary && rawSecondary.trim().length > 0
      ? parseYmd(rawSecondary, 'Reference date')
      : { ok: true as const, date: todayYmd() };
  if (!refRes.ok) return refRes;

  const delta = Math.round((ymdToUtcMs(selRes.date) - ymdToUtcMs(refRes.date)) / MS_PER_DAY);
  if (mode === 'until') {
    const status =
      delta > 0
        ? `${delta.toLocaleString()} days remaining`
        : delta === 0
          ? 'Selected date is today (0 days)'
          : `Passed ${Math.abs(delta).toLocaleString()} days ago`;
    return {
      ok: true,
      formula: 'Days Remaining = Target − Reference',
      substituted: `${formatYmd(selRes.date)} − ${formatYmd(refRes.date)}`,
      resultValue: delta,
      formattedResult: status,
      unit: '',
      extras: [
        { label: 'Reference Date', value: formatYmd(refRes.date) },
        { label: 'Target Date', value: `${formatYmd(selRes.date)} (${getDayOfWeekName(selRes.date)})` },
      ],
    };
  }

  const since = -delta;
  const status =
    since > 0
      ? `${since.toLocaleString()} days ago`
      : since === 0
        ? 'Selected date is today (0 days)'
        : `${Math.abs(since).toLocaleString()} days in the future`;
  return {
    ok: true,
    formula: 'Days Since = Reference − Past Date',
    substituted: `${formatYmd(refRes.date)} − ${formatYmd(selRes.date)}`,
    resultValue: since,
    formattedResult: status,
    unit: '',
    extras: [
      { label: 'Past Date', value: `${formatYmd(selRes.date)} (${getDayOfWeekName(selRes.date)})` },
      { label: 'Reference Date', value: formatYmd(refRes.date) },
    ],
  };
}

export function calculateBirthday(rawDob: string, rawReference?: string): PhysicsOutcome {
  const dobRes = parseYmd(rawDob, 'Date of birth');
  if (!dobRes.ok) return dobRes;
  const refRes =
    rawReference && rawReference.trim().length > 0
      ? parseYmd(rawReference, 'Reference date')
      : { ok: true as const, date: todayYmd() };
  if (!refRes.ok) return refRes;

  const dob = dobRes.date;
  const ref = refRes.date;
  if (compareYmd(dob, ref) > 0) {
    return { ok: false, error: 'Date of birth cannot be in the future relative to reference date.' };
  }

  const birthDow = getDayOfWeekName(dob);

  const birthdayForYear = (yr: number): YmdDate => {
    if (dob.month === 2 && dob.day === 29 && !isLeapYear(yr)) {
      return { year: yr, month: 2, day: 28 };
    }
    return { year: yr, month: dob.month, day: dob.day };
  };

  let nextYear = ref.year;
  let nextBday = birthdayForYear(nextYear);
  if (compareYmd(nextBday, ref) <= 0) {
    nextYear += 1;
    nextBday = birthdayForYear(nextYear);
  }

  const daysUntil = Math.round((ymdToUtcMs(nextBday) - ymdToUtcMs(ref)) / MS_PER_DAY);
  const turningAge = nextYear - dob.year;

  const extras: { label: string; value: string }[] = [
    { label: 'Next Birthday Date', value: `${formatYmd(nextBday)} (${getDayOfWeekName(nextBday)})` },
    { label: 'Turning Age', value: `${turningAge} years` },
    { label: 'Day of Week of Birth', value: birthDow },
    { label: 'Reference Date', value: formatYmd(ref) },
  ];

  if (dob.month === 2 && dob.day === 29) {
    let leapYr = nextYear;
    while (!isLeapYear(leapYr)) leapYr += 1;
    extras.push({
      label: 'Next Exact Feb 29 Leap Birthday',
      value: `${leapYr}-02-29 (non-leap observed Feb 28)`,
    });
  }

  return {
    ok: true,
    formula: 'Birthday Countdown & Birth Weekday',
    substituted: `DOB ${formatYmd(dob)} from ${formatYmd(ref)}`,
    resultValue: daysUntil,
    formattedResult: `${daysUntil} day${daysUntil === 1 ? '' : 's'} remaining`,
    unit: '',
    extras,
  };
}

export function getIsoWeekInfo(d: YmdDate): { isoYear: number; isoWeek: number } {
  const utcMs = ymdToUtcMs(d);
  const dt = new Date(utcMs);
  const dayNum = dt.getUTCDay() || 7; // Mon=1 .. Sun=7
  // Shift to nearest Thursday
  dt.setUTCDate(dt.getUTCDate() + 4 - dayNum);
  const isoYear = dt.getUTCFullYear();
  const yearStart = Date.UTC(isoYear, 0, 1);
  const isoWeek = Math.ceil(((dt.getTime() - yearStart) / MS_PER_DAY + 1) / 7);
  return { isoYear, isoWeek };
}

export function calculateCalendarInfo(rawDate: string): PhysicsOutcome {
  const dateRes = parseYmd(rawDate, 'Date');
  if (!dateRes.ok) return dateRes;
  const d = dateRes.date;

  const dow = getDayOfWeekName(d);
  const leap = isLeapYear(d.year);
  const daysInMonth = getDaysInMonth(d.year, d.month);
  const yearStartMs = ymdToUtcMs({ year: d.year, month: 1, day: 1 });
  const dayOfYear = Math.round((ymdToUtcMs(d) - yearStartMs) / MS_PER_DAY) + 1;
  const totalDaysInYear = leap ? 366 : 365;
  const { isoYear, isoWeek } = getIsoWeekInfo(d);

  return {
    ok: true,
    formula: 'Calendar & ISO-8601 Metadata',
    substituted: formatYmd(d),
    resultValue: dayOfYear,
    formattedResult: `${dow} (Day ${dayOfYear} of ${totalDaysInYear})`,
    unit: '',
    extras: [
      { label: 'Day of the Week', value: dow },
      { label: 'Day of the Year', value: `${dayOfYear} / ${totalDaysInYear}` },
      { label: 'ISO Week Number', value: `Week ${isoWeek} (${isoYear})` },
      {
        label: `Leap Year (${d.year})`,
        value: leap ? 'Yes — Leap Year (366 days)' : 'No — Common Year (365 days)',
      },
      { label: `Days in ${MONTH_NAMES[d.month - 1]}`, value: `${daysInMonth} days` },
    ],
  };
}

// ============================================================================
// MODULE 2: TIME CALCULATOR
// ============================================================================

export function formatTotalSecondsHms(totalSeconds: number): string {
  const sign = totalSeconds < 0 ? '-' : '';
  const abs = Math.round(Math.abs(totalSeconds));
  const h = Math.floor(abs / 3600);
  const m = Math.floor((abs % 3600) / 60);
  const s = abs % 60;
  return `${sign}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function calculateTimeDuration(
  operation: 'add' | 'subtract',
  a: { hours: string; minutes: string; seconds: string },
  b: { hours: string; minutes: string; seconds: string },
): PhysicsOutcome {
  const parsePart = (raw: string, label: string) => {
    const clean = raw.trim() === '' ? '0' : raw;
    const res = parsePhysicsInput(clean, label);
    if (!res.ok) return res;
    if (res.value < 0) {
      return { ok: false as const, error: `${label} must be non-negative (≥ 0).` };
    }
    return { ok: true as const, value: res.value };
  };

  const ah = parsePart(a.hours, 'Duration 1 hours');
  if (!ah.ok) return ah;
  const am = parsePart(a.minutes, 'Duration 1 minutes');
  if (!am.ok) return am;
  const as = parsePart(a.seconds, 'Duration 1 seconds');
  if (!as.ok) return as;

  const bh = parsePart(b.hours, 'Duration 2 hours');
  if (!bh.ok) return bh;
  const bm = parsePart(b.minutes, 'Duration 2 minutes');
  if (!bm.ok) return bm;
  const bs = parsePart(b.seconds, 'Duration 2 seconds');
  if (!bs.ok) return bs;

  const secA = Math.round(ah.value * 3600 + am.value * 60 + as.value);
  const secB = Math.round(bh.value * 3600 + bm.value * 60 + bs.value);
  const totalSec = operation === 'add' ? secA + secB : secA - secB;
  const hms = formatTotalSecondsHms(totalSec);

  return {
    ok: true,
    formula: operation === 'add' ? 'Duration₁ + Duration₂' : 'Duration₁ − Duration₂',
    substituted: `${formatTotalSecondsHms(secA)} ${operation === 'add' ? '+' : '−'} ${formatTotalSecondsHms(secB)}`,
    resultValue: totalSec,
    formattedResult: hms,
    unit: '',
    extras: [
      { label: 'Total Seconds', value: `${totalSec.toLocaleString()} s` },
      { label: 'Total Minutes', value: `${formatPhysicsNumber(totalSec / 60, 4)} min` },
      { label: 'Decimal Hours', value: `${formatPhysicsNumber(totalSec / 3600, 4)} hr` },
      ...(totalSec < 0 ? [{ label: 'Sign Notice', value: 'Negative duration (Duration 2 > Duration 1)' }] : []),
    ],
  };
}

export type TimeConversionUnit = 'seconds' | 'minutes' | 'hours' | 'days' | 'weeks';

const UNIT_TO_SECONDS: Record<TimeConversionUnit, number> = {
  seconds: 1,
  minutes: 60,
  hours: 3600,
  days: 86400,
  weeks: 604800,
};

export function convertTimeUnits(
  rawValue: string,
  fromUnit: TimeConversionUnit,
): PhysicsOutcome {
  const valRes = parsePhysicsInput(rawValue, 'Time value');
  if (!valRes.ok) return valRes;
  if (valRes.value < 0) {
    return { ok: false, error: 'Time value must be ≥ 0.' };
  }

  const seconds = valRes.value * UNIT_TO_SECONDS[fromUnit];
  return {
    ok: true,
    formula: 'Time Unit Conversion',
    substituted: `${formatPhysicsNumber(valRes.value, 6)} ${fromUnit}`,
    resultValue: seconds,
    formattedResult: formatTotalSecondsHms(seconds),
    unit: 'HH:MM:SS',
    extras: [
      { label: 'Seconds', value: formatPhysicsNumber(seconds, 6) },
      { label: 'Minutes', value: formatPhysicsNumber(seconds / 60, 6) },
      { label: 'Hours', value: formatPhysicsNumber(seconds / 3600, 6) },
      { label: 'Days (24h)', value: formatPhysicsNumber(seconds / 86400, 6) },
      { label: 'Weeks (7d)', value: formatPhysicsNumber(seconds / 604800, 6) },
    ],
  };
}

export function parseClockTime(
  raw: string,
  label = 'Time',
): { ok: true; time: HmsTime; totalSeconds: number } | { ok: false; error: string } {
  const trimmed = raw.trim();
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);
  if (!match) {
    return { ok: false, error: `${label} must use HH:MM or HH:MM:SS (24-hour, e.g. 09:30 or 17:45).` };
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = match[3] ? Number(match[3]) : 0;

  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59 || seconds < 0 || seconds > 59) {
    return {
      ok: false,
      error: `${label}: hours must be 00–23, minutes 00–59, seconds 00–59.`,
    };
  }

  return {
    ok: true,
    time: { hours, minutes, seconds },
    totalSeconds: hours * 3600 + minutes * 60 + seconds,
  };
}

export function calculateTimeDifference(
  rawStart: string,
  rawEnd: string,
  crossMidnight = true,
): PhysicsOutcome {
  const startRes = parseClockTime(rawStart, 'Start time');
  if (!startRes.ok) return startRes;
  const endRes = parseClockTime(rawEnd, 'End time');
  if (!endRes.ok) return endRes;

  let diffSec = endRes.totalSeconds - startRes.totalSeconds;
  let crossed = false;
  if (diffSec < 0 && crossMidnight) {
    diffSec += 86400;
    crossed = true;
  }

  return {
    ok: true,
    formula: crossed ? '(End + 24h) − Start' : 'End Time − Start Time',
    substituted: `${rawStart.trim()} → ${rawEnd.trim()}`,
    resultValue: diffSec,
    formattedResult: formatTotalSecondsHms(diffSec),
    unit: '',
    extras: [
      { label: 'Total Minutes', value: `${formatPhysicsNumber(diffSec / 60, 4)} min` },
      { label: 'Decimal Hours', value: `${formatPhysicsNumber(diffSec / 3600, 4)} hr` },
      { label: 'Midnight Crossing', value: crossed ? 'Yes (+24:00:00 applied)' : 'No' },
    ],
  };
}

export function calculateWorkingHours(
  rawStart: string,
  rawEnd: string,
  rawBreakMinutes: string,
  crossMidnight = true,
): PhysicsOutcome {
  const startRes = parseClockTime(rawStart, 'Start time');
  if (!startRes.ok) return startRes;
  const endRes = parseClockTime(rawEnd, 'End time');
  if (!endRes.ok) return endRes;

  const breakClean = rawBreakMinutes.trim() === '' ? '0' : rawBreakMinutes;
  const breakRes = parsePhysicsInput(breakClean, 'Break duration (minutes)');
  if (!breakRes.ok) return breakRes;
  if (breakRes.value < 0) {
    return { ok: false, error: 'Break duration cannot be negative.' };
  }

  let grossSec = endRes.totalSeconds - startRes.totalSeconds;
  let crossed = false;
  if (grossSec < 0 && crossMidnight) {
    grossSec += 86400;
    crossed = true;
  } else if (grossSec < 0) {
    return {
      ok: false,
      error: 'End time is before start time (enable midnight crossing for overnight shifts).',
    };
  }

  const breakSec = Math.round(breakRes.value * 60);
  if (breakSec > grossSec) {
    return {
      ok: false,
      error: 'Break duration cannot exceed the total shift duration.',
    };
  }

  const netSec = grossSec - breakSec;
  return {
    ok: true,
    formula: 'Working Time = (End − Start) − Break',
    substituted: `${formatTotalSecondsHms(grossSec)} − ${formatTotalSecondsHms(breakSec)}`,
    resultValue: netSec,
    formattedResult: formatTotalSecondsHms(netSec),
    unit: '',
    extras: [
      { label: 'Net Decimal Hours', value: `${formatPhysicsNumber(netSec / 3600, 4)} hrs` },
      { label: 'Gross Shift Duration', value: formatTotalSecondsHms(grossSec) },
      { label: 'Break Deducted', value: `${formatPhysicsNumber(breakRes.value, 2)} min (${formatTotalSecondsHms(breakSec)})` },
      { label: 'Overnight / Midnight Shift', value: crossed ? 'Yes (+24h shift)' : 'Same day' },
    ],
  };
}

export function parseDateTimeString(
  raw: string,
  label = 'Target date & time',
): { ok: true; utcCalendarMs: number; date: YmdDate; time: HmsTime } | { ok: false; error: string } {
  const trimmed = raw.trim();
  const parts = trimmed.split(/\s+|T/);
  if (parts.length < 1 || parts.length > 2) {
    return { ok: false, error: `${label} must use YYYY-MM-DD HH:MM(:SS) format.` };
  }
  const dateRes = parseYmd(parts[0], label);
  if (!dateRes.ok) return dateRes;
  const timeRes =
    parts.length === 2
      ? parseClockTime(parts[1], `${label} time`)
      : { ok: true as const, time: { hours: 0, minutes: 0, seconds: 0 }, totalSeconds: 0 };
  if (!timeRes.ok) return timeRes;

  const utcCalendarMs = ymdToUtcMs(dateRes.date) + timeRes.totalSeconds * 1000;
  return { ok: true, utcCalendarMs, date: dateRes.date, time: timeRes.time };
}

export function calculateCountdown(
  rawTargetDateTime: string,
  rawReferenceDateTime?: string,
): PhysicsOutcome {
  const targetRes = parseDateTimeString(rawTargetDateTime, 'Target date/time');
  if (!targetRes.ok) return targetRes;

  let refUtcMs: number;
  let refLabel: string;
  if (rawReferenceDateTime && rawReferenceDateTime.trim().length > 0) {
    const refRes = parseDateTimeString(rawReferenceDateTime, 'Reference date/time');
    if (!refRes.ok) return refRes;
    refUtcMs = refRes.utcCalendarMs;
    refLabel = `${formatYmd(refRes.date)} ${formatTotalSecondsHms(
      refRes.time.hours * 3600 + refRes.time.minutes * 60 + refRes.time.seconds,
    )}`;
  } else {
    const now = new Date();
    const ymd: YmdDate = {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
    };
    const sec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    refUtcMs = ymdToUtcMs(ymd) + sec * 1000;
    refLabel = `${formatYmd(ymd)} ${formatTotalSecondsHms(sec)}`;
  }

  const diffSec = Math.round((targetRes.utcCalendarMs - refUtcMs) / 1000);
  const absSec = Math.abs(diffSec);
  const days = Math.floor(absSec / 86400);
  const hours = Math.floor((absSec % 86400) / 3600);
  const minutes = Math.floor((absSec % 3600) / 60);
  const seconds = absSec % 60;

  const formattedSpan = `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;

  return {
    ok: true,
    formula: 'Countdown = Target Timestamp − Reference',
    substituted: `${rawTargetDateTime.trim()} − ${refLabel}`,
    resultValue: diffSec,
    formattedResult:
      diffSec > 0
        ? formattedSpan
        : diffSec === 0
          ? '0d 00h 00m 00s (Target reached)'
          : `Passed ${formattedSpan} ago`,
    unit: '',
    extras: [
      { label: 'Target', value: rawTargetDateTime.trim() },
      { label: 'Reference (Current)', value: refLabel },
      { label: 'Total Remaining Hours', value: `${formatPhysicsNumber(diffSec / 3600, 4)} hr` },
      { label: 'Total Remaining Seconds', value: `${diffSec.toLocaleString()} s` },
    ],
  };
}
