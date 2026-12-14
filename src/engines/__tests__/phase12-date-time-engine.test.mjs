import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  addOrSubtractDate,
  calculateBirthday,
  calculateCalendarInfo,
  calculateCountdown,
  calculateDateAge,
  calculateDateDifference,
  calculateDaysCalculator,
  calculateTimeDifference,
  calculateTimeDuration,
  calculateWorkingHours,
  convertTimeUnits,
  getDaysInMonth,
  isLeapYear,
} from '../date-time-engine.ts';

describe('Phase 12: Date & Time Calculator Engine', () => {
  it('handles leap years, February dates, and invalid date rejection accurately', () => {
    assert.equal(isLeapYear(2000), true);
    assert.equal(isLeapYear(1900), false);
    assert.equal(isLeapYear(2024), true);
    assert.equal(isLeapYear(2026), false);

    assert.equal(getDaysInMonth(2024, 2), 29);
    assert.equal(getDaysInMonth(2025, 2), 28);

    // Invalid February 29 on non-leap year, invalid month/day
    assert.equal(calculateCalendarInfo('2025-02-29').ok, false);
    assert.equal(calculateCalendarInfo('2024-02-29').ok, true);
    assert.equal(calculateCalendarInfo('2026-13-01').ok, false);
    assert.equal(calculateCalendarInfo('2026-04-31').ok, false);
    assert.equal(calculateCalendarInfo('not-a-date').ok, false);
  });

  it('calculates age on selected date, date difference, and days calculator', () => {
    const age = calculateDateAge('2000-02-28', '2026-03-01');
    assert.equal(age.ok, true);
    if (age.ok) {
      assert.equal(age.resultValue, 26);
      assert.equal(age.formattedResult, '26 yrs, 0 mo, 1 day');
    }
    const leapAge = calculateDateAge('2000-02-29', '2026-03-01');
    assert.equal(leapAge.ok, true);
    if (leapAge.ok) {
      assert.equal(leapAge.resultValue, 26);
      assert.equal(leapAge.formattedResult, '26 yrs, 0 mo, 0 days');
    }
    assert.equal(calculateDateAge('2028-01-01', '2026-01-01').ok, false);

    const diff = calculateDateDifference('2024-01-01', '2024-03-01');
    assert.equal(diff.ok, true);
    if (diff.ok) {
      // 2024 is leap year: Jan (31) + Feb (29) = 60 days
      assert.equal(diff.resultValue, 60);
    }

    const daysBetween = calculateDaysCalculator('between', '2026-02-27', '2026-03-02');
    assert.equal(daysBetween.ok, true);
    if (daysBetween.ok) assert.equal(daysBetween.resultValue, 3);

    const daysUntil = calculateDaysCalculator('until', '2026-12-31', '2026-12-25');
    assert.equal(daysUntil.ok, true);
    if (daysUntil.ok) assert.equal(daysUntil.resultValue, 6);

    const daysSince = calculateDaysCalculator('since', '2026-12-01', '2026-12-10');
    assert.equal(daysSince.ok, true);
    if (daysSince.ok) assert.equal(daysSince.resultValue, 9);
  });

  it('handles month-end clamping on Add/Subtract Dates, Birthdays, and Calendar Info', () => {
    // Month-end clamp: Jan 31 + 1 month -> Feb 28 (2026) or Feb 29 (2024)
    const addNonLeap = addOrSubtractDate('2026-01-31', 'add', { months: '1' });
    assert.equal(addNonLeap.ok, true);
    if (addNonLeap.ok) assert.equal(addNonLeap.formattedResult, '2026-02-28');

    const addLeap = addOrSubtractDate('2024-01-31', 'add', { months: '1' });
    assert.equal(addLeap.ok, true);
    if (addLeap.ok) assert.equal(addLeap.formattedResult, '2024-02-29');

    const subYear = addOrSubtractDate('2024-02-29', 'subtract', { years: '1' });
    assert.equal(subYear.ok, true);
    if (subYear.ok) assert.equal(subYear.formattedResult, '2023-02-28');

    const bday = calculateBirthday('2000-02-29', '2026-02-01');
    assert.equal(bday.ok, true);
    if (bday.ok) {
      // Observed non-leap birthday Feb 28 -> 27 days from Feb 1; born on Tuesday (2000-02-29)
      assert.equal(bday.resultValue, 27);
      const birthRow = bday.extras?.find((e) => e.label === 'Day of Week of Birth');
      assert.equal(birthRow?.value, 'Tuesday');
    }

    const cal = calculateCalendarInfo('2024-12-31');
    assert.equal(cal.ok, true);
    if (cal.ok) {
      assert.equal(cal.resultValue, 366);
      const weekRow = cal.extras?.find((e) => e.label === 'ISO Week Number');
      assert.equal(weekRow?.value, 'Week 1 (2025)');
    }
  });

  it('handles time duration (including negative durations), conversions, working hours, countdown, and midnight crossing', () => {
    const durAdd = calculateTimeDuration(
      'add',
      { hours: '1', minutes: '45', seconds: '40' },
      { hours: '0', minutes: '30', seconds: '30' },
    );
    assert.equal(durAdd.ok, true);
    if (durAdd.ok) assert.equal(durAdd.formattedResult, '02:16:10');

    const durNeg = calculateTimeDuration(
      'subtract',
      { hours: '1', minutes: '0', seconds: '0' },
      { hours: '1', minutes: '30', seconds: '15' },
    );
    assert.equal(durNeg.ok, true);
    if (durNeg.ok) {
      assert.equal(durNeg.formattedResult, '-00:30:15');
      assert.equal(durNeg.resultValue, -1815);
    }

    const conv = convertTimeUnits('2', 'hours');
    assert.equal(conv.ok, true);
    if (conv.ok) assert.equal(conv.resultValue, 7200);

    // Night shift crossing midnight: 22:00 -> 06:30 (8h30m) minus 45m break = 07:45:00
    const work = calculateWorkingHours('22:00', '06:30', '45', true);
    assert.equal(work.ok, true);
    if (work.ok) assert.equal(work.formattedResult, '07:45:00');

    // Break longer than shift must fail cleanly
    assert.equal(calculateWorkingHours('09:00', '10:00', '90', true).ok, false);

    // Time difference crossing midnight vs signed negative
    const diffCross = calculateTimeDifference('23:30', '01:15', true);
    assert.equal(diffCross.ok, true);
    if (diffCross.ok) assert.equal(diffCross.formattedResult, '01:45:00');

    const diffSigned = calculateTimeDifference('10:00', '09:15', false);
    assert.equal(diffSigned.ok, true);
    if (diffSigned.ok) assert.equal(diffSigned.formattedResult, '-00:45:00');

    // Countdown between two explicit timestamps across a leap day
    const countdown = calculateCountdown('2024-03-01 01:02:03', '2024-02-28 00:00:00');
    assert.equal(countdown.ok, true);
    if (countdown.ok) {
      assert.equal(countdown.formattedResult, '2d 01h 02m 03s');
    }

    assert.equal(calculateWorkingHours('25:99', '10:00', '0', true).ok, false);
  });
});
