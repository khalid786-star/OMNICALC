import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { FormulaResultCard } from '@/components/calculators/formula-result-card';
import { CalculateButton } from '@/components/ui/calculate-button';
import { TactilePressable as Pressable } from '@/components/ui/tactile-pressable';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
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
  formatTotalSecondsHms,
  formatYmd,
  todayYmd,
  type TimeConversionUnit,
} from '@/engines/date-time-engine';
import type { PhysicsOutcome } from '@/engines/physics-engine';

interface DateTimeViewProps {
  categoryId: string;
  categoryName: string;
  initialTopic?: string;
  lockTopic?: boolean;
}

type DateTimeTopicId =
  | 'age'
  | 'date-diff'
  | 'add-sub-date'
  | 'days'
  | 'birthday'
  | 'calendar'
  | 'time-duration'
  | 'time-convert'
  | 'working-hours'
  | 'countdown'
  | 'time-diff';

const TOPICS: { id: DateTimeTopicId; label: string }[] = [
  { id: 'age', label: 'Age' },
  { id: 'date-diff', label: 'Date Diff' },
  { id: 'add-sub-date', label: 'Add / Subtract' },
  { id: 'days', label: 'Days' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'time-duration', label: 'Time Duration' },
  { id: 'time-convert', label: 'Time Convert' },
  { id: 'working-hours', label: 'Working Hours' },
  { id: 'countdown', label: 'Countdown' },
  { id: 'time-diff', label: 'Time Diff' },
];

export function DateTimeView({
  categoryId,
  categoryName,
  initialTopic,
  lockTopic = false,
}: DateTimeViewProps) {
  const { colors, recordCalculation } = useAppContext();
  const todayStr = formatYmd(todayYmd());

  const [topic, setTopic] = useState<DateTimeTopicId>(
    (TOPICS.some((t) => t.id === initialTopic) ? initialTopic : 'age') as DateTimeTopicId
  );
  const [outcome, setOutcome] = useState<PhysicsOutcome | null>(null);

  // Module 1: Date states
  const [ageDob, setAgeDob] = useState('2002-06-15');
  const [ageUseCustomTarget, setAgeUseCustomTarget] = useState(false);
  const [ageTarget, setAgeTarget] = useState(todayStr);

  const [diffStart, setDiffStart] = useState('2024-02-29');
  const [diffEnd, setDiffEnd] = useState(todayStr);

  const [addSubStart, setAddSubStart] = useState('2026-01-31');
  const [addSubOp, setAddSubOp] = useState<'add' | 'subtract'>('add');
  const [offYears, setOffYears] = useState('0');
  const [offMonths, setOffMonths] = useState('1');
  const [offWeeks, setOffWeeks] = useState('0');
  const [offDays, setOffDays] = useState('0');

  const [daysMode, setDaysMode] = useState<'between' | 'until' | 'since'>('until');
  const [daysPrimary, setDaysPrimary] = useState('2027-01-01');
  const [daysSecondary, setDaysSecondary] = useState(todayStr);

  const [bdayDob, setBdayDob] = useState('2000-02-29');
  const [calDate, setCalDate] = useState(todayStr);

  // Module 2: Time states
  const [durOp, setDurOp] = useState<'add' | 'subtract'>('add');
  const [durAH, setDurAH] = useState('2');
  const [durAM, setDurAM] = useState('45');
  const [durAS, setDurAS] = useState('30');
  const [durBH, setDurBH] = useState('1');
  const [durBM, setDurBM] = useState('30');
  const [durBS, setDurBS] = useState('45');

  const [convValue, setConvValue] = useState('3665');
  const [convUnit, setConvUnit] = useState<TimeConversionUnit>('seconds');

  const [workStart, setWorkStart] = useState('09:00');
  const [workEnd, setWorkEnd] = useState('17:30');
  const [workBreakMin, setWorkBreakMin] = useState('45');
  const [workCrossMidnight, setWorkCrossMidnight] = useState(true);

  const [countdownTarget, setCountdownTarget] = useState(() => {
    const now = new Date();
    const yr = now.getFullYear() + 1;
    return `${yr}-01-01 00:00:00`;
  });

  const [timeDiffStart, setTimeDiffStart] = useState('22:15');
  const [timeDiffEnd, setTimeDiffEnd] = useState('06:30');
  const [timeDiffCross, setTimeDiffCross] = useState(true);

  const selectTopic = (next: DateTimeTopicId) => {
    setTopic(next);
    setOutcome(null);
  };

  const handleCalculate = () => {
    let res: PhysicsOutcome;
    switch (topic) {
      case 'age':
        res = calculateDateAge(ageDob, ageUseCustomTarget ? ageTarget : undefined);
        break;
      case 'date-diff':
        res = calculateDateDifference(diffStart, diffEnd);
        break;
      case 'add-sub-date':
        res = addOrSubtractDate(addSubStart, addSubOp, {
          years: offYears,
          months: offMonths,
          weeks: offWeeks,
          days: offDays,
        });
        break;
      case 'days':
        res = calculateDaysCalculator(
          daysMode,
          daysPrimary,
          daysMode === 'between' ? daysSecondary : undefined,
        );
        break;
      case 'birthday':
        res = calculateBirthday(bdayDob);
        break;
      case 'calendar':
        res = calculateCalendarInfo(calDate);
        break;
      case 'time-duration':
        res = calculateTimeDuration(
          durOp,
          { hours: durAH, minutes: durAM, seconds: durAS },
          { hours: durBH, minutes: durBM, seconds: durBS },
        );
        break;
      case 'time-convert':
        res = convertTimeUnits(convValue, convUnit);
        break;
      case 'working-hours':
        res = calculateWorkingHours(workStart, workEnd, workBreakMin, workCrossMidnight);
        break;
      case 'countdown':
        res = calculateCountdown(countdownTarget);
        break;
      case 'time-diff':
        res = calculateTimeDifference(timeDiffStart, timeDiffEnd, timeDiffCross);
        break;
    }

    setOutcome(res);
    if (res.ok) {
      void recordCalculation({
        expression: `${res.formula} (${res.substituted})`,
        result: res.unit ? `${res.formattedResult} ${res.unit}` : res.formattedResult,
        categoryId,
        categoryName,
      });
    }
  };

  const setCountdownNowPlusOneHour = () => {
    const dt = new Date(Date.now() + 3600_000);
    const ymd = formatYmd({
      year: dt.getFullYear(),
      month: dt.getMonth() + 1,
      day: dt.getDate(),
    });
    const hms = formatTotalSecondsHms(
      dt.getHours() * 3600 + dt.getMinutes() * 60 + dt.getSeconds(),
    );
    setCountdownTarget(`${ymd} ${hms}`);
    setOutcome(null);
  };

  return (
    <View style={styles.container}>
      {!lockTopic ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}>
          {TOPICS.map((t) => {
            const active = topic === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => selectTopic(t.id)}
                style={[
                  styles.topicChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.topicChipText,
                    { color: active ? colors.primaryText : colors.textSecondary },
                  ]}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        {topic === 'age' ? (
          <>
            <Field label="Date of Birth (YYYY-MM-DD)" value={ageDob} onChangeText={setAgeDob} colors={colors} placeholder="YYYY-MM-DD" />
            <OptionPills
              label="Calculate Age On"
              options={[
                { id: 'today', label: `Current Date (${todayStr})` },
                { id: 'custom', label: 'Selected Date' },
              ]}
              selected={ageUseCustomTarget ? 'custom' : 'today'}
              onSelect={(v) => {
                setAgeUseCustomTarget(v === 'custom');
                setOutcome(null);
              }}
              colors={colors}
            />
            {ageUseCustomTarget ? (
              <Field
                label="Selected Target Date (YYYY-MM-DD)"
                value={ageTarget}
                onChangeText={setAgeTarget}
                colors={colors}
                placeholder="YYYY-MM-DD"
              />
            ) : null}
          </>
        ) : null}

        {topic === 'date-diff' ? (
          <>
            <Field label="Start Date (YYYY-MM-DD)" value={diffStart} onChangeText={setDiffStart} colors={colors} placeholder="YYYY-MM-DD" />
            <Field
              label="End Date (YYYY-MM-DD)"
              value={diffEnd}
              onChangeText={setDiffEnd}
              colors={colors}
              placeholder="YYYY-MM-DD"
              actionLabel="Today"
              onAction={() => setDiffEnd(formatYmd(todayYmd()))}
            />
          </>
        ) : null}

        {topic === 'add-sub-date' ? (
          <>
            <Field
              label="Start Date (YYYY-MM-DD)"
              value={addSubStart}
              onChangeText={setAddSubStart}
              colors={colors}
              placeholder="YYYY-MM-DD"
              actionLabel="Today"
              onAction={() => setAddSubStart(formatYmd(todayYmd()))}
            />
            <OptionPills
              label="Operation"
              options={[
                { id: 'add', label: 'Add (+)' },
                { id: 'subtract', label: 'Subtract (−)' },
              ]}
              selected={addSubOp}
              onSelect={(v) => {
                setAddSubOp(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            <View style={styles.row2}>
              <View style={styles.flexOne}>
                <Field label="Years" value={offYears} onChangeText={setOffYears} colors={colors} numeric />
              </View>
              <View style={styles.flexOne}>
                <Field label="Months" value={offMonths} onChangeText={setOffMonths} colors={colors} numeric />
              </View>
            </View>
            <View style={styles.row2}>
              <View style={styles.flexOne}>
                <Field label="Weeks" value={offWeeks} onChangeText={setOffWeeks} colors={colors} numeric />
              </View>
              <View style={styles.flexOne}>
                <Field label="Days" value={offDays} onChangeText={setOffDays} colors={colors} numeric />
              </View>
            </View>
          </>
        ) : null}

        {topic === 'days' ? (
          <>
            <OptionPills
              label="Days Calculation"
              options={[
                { id: 'until', label: 'Days Until Date' },
                { id: 'since', label: 'Days Since Date' },
                { id: 'between', label: 'Days Between Two Dates' },
              ]}
              selected={daysMode}
              onSelect={(v) => {
                setDaysMode(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            <Field
              label={daysMode === 'between' ? 'First Date (YYYY-MM-DD)' : 'Selected Date (YYYY-MM-DD)'}
              value={daysPrimary}
              onChangeText={setDaysPrimary}
              colors={colors}
              placeholder="YYYY-MM-DD"
            />
            {daysMode === 'between' ? (
              <Field
                label="Second Date (YYYY-MM-DD)"
                value={daysSecondary}
                onChangeText={setDaysSecondary}
                colors={colors}
                placeholder="YYYY-MM-DD"
                actionLabel="Today"
                onAction={() => setDaysSecondary(formatYmd(todayYmd()))}
              />
            ) : null}
          </>
        ) : null}

        {topic === 'birthday' ? (
          <Field label="Date of Birth (YYYY-MM-DD)" value={bdayDob} onChangeText={setBdayDob} colors={colors} placeholder="YYYY-MM-DD" />
        ) : null}

        {topic === 'calendar' ? (
          <Field
            label="Calendar Date (YYYY-MM-DD)"
            value={calDate}
            onChangeText={setCalDate}
            colors={colors}
            placeholder="YYYY-MM-DD"
            actionLabel="Today"
            onAction={() => setCalDate(formatYmd(todayYmd()))}
          />
        ) : null}

        {topic === 'time-duration' ? (
          <>
            <OptionPills
              label="Duration Operation"
              options={[
                { id: 'add', label: 'Add (+)' },
                { id: 'subtract', label: 'Subtract (−)' },
              ]}
              selected={durOp}
              onSelect={(v) => {
                setDurOp(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Duration 1 (H : M : S)</Text>
            <View style={styles.row3}>
              <View style={styles.flexOne}>
                <Field label="Hours" value={durAH} onChangeText={setDurAH} colors={colors} numeric />
              </View>
              <View style={styles.flexOne}>
                <Field label="Min" value={durAM} onChangeText={setDurAM} colors={colors} numeric />
              </View>
              <View style={styles.flexOne}>
                <Field label="Sec" value={durAS} onChangeText={setDurAS} colors={colors} numeric />
              </View>
            </View>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Duration 2 (H : M : S)</Text>
            <View style={styles.row3}>
              <View style={styles.flexOne}>
                <Field label="Hours" value={durBH} onChangeText={setDurBH} colors={colors} numeric />
              </View>
              <View style={styles.flexOne}>
                <Field label="Min" value={durBM} onChangeText={setDurBM} colors={colors} numeric />
              </View>
              <View style={styles.flexOne}>
                <Field label="Sec" value={durBS} onChangeText={setDurBS} colors={colors} numeric />
              </View>
            </View>
          </>
        ) : null}

        {topic === 'time-convert' ? (
          <>
            <Field label="Time Value" value={convValue} onChangeText={setConvValue} colors={colors} numeric />
            <OptionPills
              label="From Unit"
              options={[
                { id: 'seconds', label: 'Seconds' },
                { id: 'minutes', label: 'Minutes' },
                { id: 'hours', label: 'Hours' },
                { id: 'days', label: 'Days' },
                { id: 'weeks', label: 'Weeks' },
              ]}
              selected={convUnit}
              onSelect={(v) => {
                setConvUnit(v);
                setOutcome(null);
              }}
              colors={colors}
            />
          </>
        ) : null}

        {topic === 'working-hours' ? (
          <>
            <View style={styles.row2}>
              <View style={styles.flexOne}>
                <Field label="Start Time (24h HH:MM)" value={workStart} onChangeText={setWorkStart} colors={colors} placeholder="09:00" />
              </View>
              <View style={styles.flexOne}>
                <Field label="End Time (24h HH:MM)" value={workEnd} onChangeText={setWorkEnd} colors={colors} placeholder="17:30" />
              </View>
            </View>
            <Field label="Break Duration (minutes)" value={workBreakMin} onChangeText={setWorkBreakMin} colors={colors} numeric />
            <OptionPills
              label="Overnight Shift (If End < Start)"
              options={[
                { id: 'cross', label: 'Cross Midnight (+24h)' },
                { id: 'same', label: 'Same Day Only' },
              ]}
              selected={workCrossMidnight ? 'cross' : 'same'}
              onSelect={(v) => {
                setWorkCrossMidnight(v === 'cross');
                setOutcome(null);
              }}
              colors={colors}
            />
          </>
        ) : null}

        {topic === 'countdown' ? (
          <Field
            label="Target Date & Time (YYYY-MM-DD HH:MM:SS)"
            value={countdownTarget}
            onChangeText={setCountdownTarget}
            colors={colors}
            placeholder="YYYY-MM-DD HH:MM:SS"
            actionLabel="+1 Hour"
            onAction={setCountdownNowPlusOneHour}
          />
        ) : null}

        {topic === 'time-diff' ? (
          <>
            <View style={styles.row2}>
              <View style={styles.flexOne}>
                <Field label="Start Time (HH:MM[:SS])" value={timeDiffStart} onChangeText={setTimeDiffStart} colors={colors} placeholder="22:15" />
              </View>
              <View style={styles.flexOne}>
                <Field label="End Time (HH:MM[:SS])" value={timeDiffEnd} onChangeText={setTimeDiffEnd} colors={colors} placeholder="06:30" />
              </View>
            </View>
            <OptionPills
              label="If End Time < Start Time"
              options={[
                { id: 'cross', label: 'Cross Midnight (+24h)' },
                { id: 'signed', label: 'Signed Negative (−)' },
              ]}
              selected={timeDiffCross ? 'cross' : 'signed'}
              onSelect={(v) => {
                setTimeDiffCross(v === 'cross');
                setOutcome(null);
              }}
              colors={colors}
            />
          </>
        ) : null}

        <CalculateButton onPress={handleCalculate} />

        <View style={[styles.noteBox, { backgroundColor: colors.backgroundElement }]}>
          <Text style={[styles.noteText, { color: colors.textSecondary }]}>
            Uses timezone-safe calendar date arithmetic offline, accurately handling leap years and month-end dates.
          </Text>
        </View>
      </View>

      <FormulaResultCard outcome={outcome} />
    </View>
  );
}

function OptionPills<T extends string>({
  label,
  options,
  selected,
  onSelect,
  colors,
}: {
  label: string;
  options: readonly { id: T; label: string }[];
  selected: T;
  onSelect: (id: T) => void;
  colors: ReturnType<typeof useAppContext>['colors'];
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      <View style={styles.subChipRow}>
        {options.map((opt) => {
          const active = selected === opt.id;
          return (
            <Pressable
              key={opt.id}
              onPress={() => onSelect(opt.id)}
              style={[
                styles.subChip,
                {
                  backgroundColor: active ? colors.primarySoft : colors.backgroundElement,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}>
              <Text
                style={[
                  styles.subChipText,
                  { color: active ? colors.primary : colors.textSecondary },
                ]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
  colors,
  placeholder,
  numeric,
  actionLabel,
  onAction,
}: {
  label: string;
  value: string;
  onChangeText: (val: string) => void;
  colors: ReturnType<typeof useAppContext>['colors'];
  placeholder?: string;
  numeric?: boolean;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.fieldGroup}>
      <View style={styles.labelRow}>
        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
        {actionLabel && onAction ? (
          <Pressable
            onPress={onAction}
            style={[styles.inlineAction, { backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.inlineActionText, { color: colors.primary }]}>{actionLabel}</Text>
          </Pressable>
        ) : null}
      </View>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType={numeric ? 'numeric' : 'default'}
        autoCapitalize="none"
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={[
          styles.textInput,
          {
            color: colors.text,
            backgroundColor: colors.backgroundElement,
            borderColor: colors.border,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  chipsRow: {
    gap: 8,
    paddingRight: Spacing.two,
  },
  topicChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  topicChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  card: {
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: 10,
  },
  fieldGroup: {
    gap: 5,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  inlineAction: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.sm,
  },
  inlineActionText: {
    fontSize: 11,
    fontWeight: '700',
  },
  subChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  subChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  subChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  row2: {
    flexDirection: 'row',
    gap: 8,
  },
  row3: {
    flexDirection: 'row',
    gap: 6,
  },
  flexOne: {
    flex: 1,
  },
  textInput: {
    minHeight: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 14.5,
    fontWeight: '600',
    fontFamily: Fonts.mono,
  },
  calcButton: {
    paddingVertical: 13,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  calcButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  noteBox: {
    padding: 10,
    borderRadius: Radius.md,
  },
  noteText: {
    fontSize: 11.5,
    lineHeight: 16,
  },
});
