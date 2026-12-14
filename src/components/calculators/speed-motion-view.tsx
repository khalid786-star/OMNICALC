import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { FormulaResultCard } from '@/components/calculators/formula-result-card';
import { CalculateButton } from '@/components/ui/calculate-button';
import { TactilePressable as Pressable } from '@/components/ui/tactile-pressable';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import {
  solveAcceleration,
  solveAverageSpeed,
  solveDistanceAndDisplacement,
  solvePhysicsMotion,
  solveRelativeSpeed,
  solveSuvatEquations,
  type AccelerationUnknown,
  type MotionUnknown,
  type PhysicsOutcome,
  type RelativeDirection,
} from '@/engines/speed-motion-engine';

interface SpeedMotionViewProps {
  categoryId: string;
  categoryName: string;
  initialTopic?: string;
  lockTopic?: boolean;
}

type SpeedTopicId = 'speed' | 'acceleration' | 'displacement' | 'suvat' | 'relative';
type SpeedSubMode = 'basic' | 'average';

const TOPICS: { id: SpeedTopicId; label: string }[] = [
  { id: 'speed', label: 'Speed' },
  { id: 'acceleration', label: 'Acceleration' },
  { id: 'displacement', label: 'Displacement' },
  { id: 'suvat', label: 'Motion Equations' },
  { id: 'relative', label: 'Relative Speed' },
];

export function SpeedMotionView({
  categoryId,
  categoryName,
  initialTopic,
  lockTopic = false,
}: SpeedMotionViewProps) {
  const { colors, decimalPrecision, recordCalculation } = useAppContext();

  const [topic, setTopic] = useState<SpeedTopicId>(
    (TOPICS.some((t) => t.id === initialTopic) ? initialTopic : 'speed') as SpeedTopicId
  );
  const [outcome, setOutcome] = useState<PhysicsOutcome | null>(null);

  // 1. Speed & Average Speed
  const [speedMode, setSpeedMode] = useState<SpeedSubMode>('basic');
  const [speedUnknown, setSpeedUnknown] = useState<MotionUnknown>('speed');
  const [sSpeed, setSSpeed] = useState('25');
  const [sDist, setSDist] = useState('500');
  const [sTime, setSTime] = useState('20');
  const [avgDists, setAvgDists] = useState('120, 180');
  const [avgTimes, setAvgTimes] = useState('10, 15');

  // 2. Acceleration
  const [accelUnknown, setAccelUnknown] = useState<AccelerationUnknown>('a');
  const [accA, setAccA] = useState('2.5');
  const [accU, setAccU] = useState('5');
  const [accV, setAccV] = useState('25');
  const [accT, setAccT] = useState('8');

  // 3. Distance & Displacement
  const [dispDx, setDispDx] = useState('30');
  const [dispDy, setDispDy] = useState('40');
  const [dispT, setDispT] = useState('10');

  // 4. SUVAT
  const [suvU, setSuvU] = useState('0');
  const [suvV, setSuvV] = useState('');
  const [suvA, setSuvA] = useState('4');
  const [suvS, setSuvS] = useState('');
  const [suvT, setSuvT] = useState('5');

  // 5. Relative Speed
  const [relDir, setRelDir] = useState<RelativeDirection>('opposite');
  const [relV1, setRelV1] = useState('20');
  const [relV2, setRelV2] = useState('15');
  const [relDist, setRelDist] = useState('700');

  const selectTopic = (next: SpeedTopicId) => {
    setTopic(next);
    setOutcome(null);
  };

  const handleCalculate = () => {
    let res: PhysicsOutcome;

    switch (topic) {
      case 'speed':
        if (speedMode === 'basic') {
          res = solvePhysicsMotion(
            speedUnknown,
            { speed: sSpeed, distance: sDist, time: sTime },
            decimalPrecision
          );
        } else {
          res = solveAverageSpeed(avgDists, avgTimes, decimalPrecision);
        }
        break;
      case 'acceleration':
        res = solveAcceleration(
          accelUnknown,
          { a: accA, u: accU, v: accV, t: accT },
          decimalPrecision
        );
        break;
      case 'displacement':
        res = solveDistanceAndDisplacement(dispDx, dispDy, dispT, decimalPrecision);
        break;
      case 'suvat':
        res = solveSuvatEquations(
          { u: suvU, v: suvV, a: suvA, s: suvS, t: suvT },
          decimalPrecision
        );
        break;
      case 'relative':
        res = solveRelativeSpeed(relDir, relV1, relV2, relDist, decimalPrecision);
        break;
    }

    setOutcome(res);
    if (res.ok) {
      const displayUnit = res.unit === 'SUVAT' ? '' : ` ${res.unit}`;
      void recordCalculation({
        expression: `${res.formula} (${res.substituted})`,
        result: `${res.formattedResult}${displayUnit}`,
        categoryId,
        categoryName,
      });
    }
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
        {topic === 'speed' ? (
          <>
            <OptionPills
              label="Mode"
              options={[
                { id: 'basic', label: 'Speed / Distance / Time' },
                { id: 'average', label: 'Average Speed' },
              ]}
              selected={speedMode}
              onSelect={(v) => {
                setSpeedMode(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {speedMode === 'basic' ? (
              <>
                <OptionPills
                  label="Solve For"
                  options={[
                    { id: 'speed', label: 'Speed (m/s)' },
                    { id: 'distance', label: 'Distance (m)' },
                    { id: 'time', label: 'Time (s)' },
                  ]}
                  selected={speedUnknown}
                  onSelect={(v) => {
                    setSpeedUnknown(v);
                    setOutcome(null);
                  }}
                  colors={colors}
                />
                {speedUnknown !== 'distance' ? (
                  <Field label="Distance (m)" value={sDist} onChangeText={setSDist} colors={colors} />
                ) : null}
                {speedUnknown !== 'speed' ? (
                  <Field label="Speed (m/s)" value={sSpeed} onChangeText={setSSpeed} colors={colors} />
                ) : null}
                {speedUnknown !== 'time' ? (
                  <Field label="Time (s)" value={sTime} onChangeText={setSTime} colors={colors} />
                ) : null}
              </>
            ) : (
              <>
                <Field
                  label="Segment Distances in m (comma separated)"
                  value={avgDists}
                  onChangeText={setAvgDists}
                  keyboardType="default"
                  colors={colors}
                />
                <Field
                  label="Segment Times in s (comma separated)"
                  value={avgTimes}
                  onChangeText={setAvgTimes}
                  keyboardType="default"
                  colors={colors}
                />
              </>
            )}
          </>
        ) : null}

        {topic === 'acceleration' ? (
          <>
            <OptionPills
              label="Solve For"
              options={[
                { id: 'a', label: 'Accel (a)' },
                { id: 'v', label: 'Final (v)' },
                { id: 'u', label: 'Initial (u)' },
                { id: 't', label: 'Time (t)' },
              ]}
              selected={accelUnknown}
              onSelect={(v) => {
                setAccelUnknown(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {accelUnknown !== 'u' ? (
              <Field label="Initial Velocity u (m/s)" value={accU} onChangeText={setAccU} colors={colors} />
            ) : null}
            {accelUnknown !== 'v' ? (
              <Field label="Final Velocity v (m/s)" value={accV} onChangeText={setAccV} colors={colors} />
            ) : null}
            {accelUnknown !== 'a' ? (
              <Field label="Acceleration a (m/s²)" value={accA} onChangeText={setAccA} colors={colors} />
            ) : null}
            {accelUnknown !== 't' ? (
              <Field label="Time t (s)" value={accT} onChangeText={setAccT} colors={colors} />
            ) : null}
          </>
        ) : null}

        {topic === 'displacement' ? (
          <>
            <Field label="Leg 1 / Δx (m)" value={dispDx} onChangeText={setDispDx} colors={colors} />
            <Field label="Leg 2 / Δy (m, 0 for 1D)" value={dispDy} onChangeText={setDispDy} colors={colors} />
            <Field label="Time t (s)" value={dispT} onChangeText={setDispT} colors={colors} />
          </>
        ) : null}

        {topic === 'suvat' ? (
          <>
            <View style={styles.suvatHintRow}>
              <Text style={[styles.hintText, { color: colors.textSecondary }]}>
                Enter any 3 known values and leave 2 blank:
              </Text>
              <Pressable
                onPress={() => {
                  setSuvU('');
                  setSuvV('');
                  setSuvA('');
                  setSuvS('');
                  setSuvT('');
                  setOutcome(null);
                }}
                style={[styles.clearSmallBtn, { backgroundColor: colors.backgroundElement }]}>
                <Text style={[styles.clearSmallText, { color: colors.textSecondary }]}>Clear</Text>
              </Pressable>
            </View>
            <View style={styles.twoCol}>
              <View style={styles.flexOne}>
                <Field label="u (m/s)" value={suvU} onChangeText={setSuvU} placeholder="Initial" colors={colors} />
              </View>
              <View style={styles.flexOne}>
                <Field label="v (m/s)" value={suvV} onChangeText={setSuvV} placeholder="Final" colors={colors} />
              </View>
            </View>
            <View style={styles.twoCol}>
              <View style={styles.flexOne}>
                <Field label="a (m/s²)" value={suvA} onChangeText={setSuvA} placeholder="Accel" colors={colors} />
              </View>
              <View style={styles.flexOne}>
                <Field label="s (m)" value={suvS} onChangeText={setSuvS} placeholder="Displ." colors={colors} />
              </View>
            </View>
            <Field label="t (s)" value={suvT} onChangeText={setSuvT} placeholder="Time" colors={colors} />
          </>
        ) : null}

        {topic === 'relative' ? (
          <>
            <OptionPills
              label="Direction"
              options={[
                { id: 'opposite', label: 'Opposite Direction' },
                { id: 'same', label: 'Same Direction' },
              ]}
              selected={relDir}
              onSelect={(v) => {
                setRelDir(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            <View style={styles.twoCol}>
              <View style={styles.flexOne}>
                <Field label="Object 1 Speed (m/s)" value={relV1} onChangeText={setRelV1} colors={colors} />
              </View>
              <View style={styles.flexOne}>
                <Field label="Object 2 Speed (m/s)" value={relV2} onChangeText={setRelV2} colors={colors} />
              </View>
            </View>
            <Field
              label="Initial Separation Distance d (m, optional)"
              value={relDist}
              onChangeText={setRelDist}
              placeholder="Optional for meeting time"
              colors={colors}
            />
          </>
        ) : null}

        <CalculateButton onPress={handleCalculate} />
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
  placeholder,
  keyboardType = 'numeric',
  colors,
}: {
  label: string;
  value: string;
  onChangeText: (val: string) => void;
  placeholder?: string;
  keyboardType?: 'numeric' | 'default';
  colors: ReturnType<typeof useAppContext>['colors'];
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        keyboardType={keyboardType}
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
  fieldLabel: {
    fontSize: 12,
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
  twoCol: {
    flexDirection: 'row',
    gap: 8,
  },
  flexOne: {
    flex: 1,
  },
  suvatHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  hintText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  clearSmallBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  clearSmallText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  textInput: {
    minHeight: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 15,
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
});
