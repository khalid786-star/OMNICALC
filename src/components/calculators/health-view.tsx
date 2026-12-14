import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { FormulaResultCard } from '@/components/calculators/formula-result-card';
import { CalculateButton } from '@/components/ui/calculate-button';
import { TactilePressable as Pressable } from '@/components/ui/tactile-pressable';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import {
  ACTIVITY_MULTIPLIERS,
  calculateBmi,
  calculateBmr,
  calculateBodyFatNavy,
  calculateDailyCalories,
  calculateIdealWeight,
  calculatePace,
  calculateWaistToHeightRatio,
  calculateWaterIntake,
  type ActivityLevel,
  type BiologicalSex,
  type PaceMode,
  type PhysicsOutcome,
  type UnitSystem,
} from '@/engines/health-engine';

interface HealthViewProps {
  categoryId: string;
  categoryName: string;
  initialTopic?: string;
  lockTopic?: boolean;
}

type HealthTopicId =
  | 'bmi'
  | 'bmr'
  | 'calories'
  | 'ideal-weight'
  | 'body-fat'
  | 'water'
  | 'pace'
  | 'whtr';

const HEALTH_TOPICS: { id: HealthTopicId; label: string }[] = [
  { id: 'bmi', label: 'BMI' },
  { id: 'bmr', label: 'BMR' },
  { id: 'calories', label: 'Daily Calories' },
  { id: 'ideal-weight', label: 'Ideal Weight' },
  { id: 'body-fat', label: 'Body Fat' },
  { id: 'water', label: 'Water Intake' },
  { id: 'pace', label: 'Pace' },
  { id: 'whtr', label: 'Waist-to-Height' },
];

export function HealthView({
  categoryId,
  categoryName,
  initialTopic,
  lockTopic = false,
}: HealthViewProps) {
  const { colors, recordCalculation } = useAppContext();

  const [topic, setTopic] = useState<HealthTopicId>(
    (HEALTH_TOPICS.some((t) => t.id === initialTopic) ? initialTopic : 'bmi') as HealthTopicId
  );
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [sex, setSex] = useState<BiologicalSex>('male');
  const [outcome, setOutcome] = useState<PhysicsOutcome | null>(null);

  // Common body inputs
  const [age, setAge] = useState('25');
  const [weight, setWeight] = useState('70');
  const [heightPrimary, setHeightPrimary] = useState('175'); // cm or ft
  const [heightInches, setHeightInches] = useState('9');

  // Calories
  const [activity, setActivity] = useState<ActivityLevel>('moderate');
  const [goalOffset, setGoalOffset] = useState('0');

  // Body fat & WHtR
  const [neck, setNeck] = useState('38');
  const [waist, setWaist] = useState('82');
  const [hip, setHip] = useState('95');

  // Water
  const [waterRate, setWaterRate] = useState('33');
  const [exerciseMin, setExerciseMin] = useState('30');

  // Pace
  const [paceMode, setPaceMode] = useState<PaceMode>('pace');
  const [paceDist, setPaceDist] = useState('5');
  const [paceDur, setPaceDur] = useState('25');
  const [paceVal, setPaceVal] = useState('5');

  const switchUnitSystem = (next: UnitSystem) => {
    if (next === unitSystem) return;
    setUnitSystem(next);
    setOutcome(null);
    if (next === 'imperial') {
      setWeight('154');
      setHeightPrimary('5');
      setHeightInches('9');
      setNeck('15');
      setWaist('32');
      setHip('37');
    } else {
      setWeight('70');
      setHeightPrimary('175');
      setHeightInches('0');
      setNeck('38');
      setWaist('82');
      setHip('95');
    }
  };

  const selectTopic = (next: HealthTopicId) => {
    setTopic(next);
    setOutcome(null);
  };

  const handleCalculate = () => {
    let res: PhysicsOutcome;

    switch (topic) {
      case 'bmi':
        res = calculateBmi(unitSystem, weight, heightPrimary, heightInches);
        break;
      case 'bmr':
        res = calculateBmr(sex, unitSystem, age, weight, heightPrimary, heightInches);
        break;
      case 'calories':
        res = calculateDailyCalories(
          sex,
          unitSystem,
          age,
          weight,
          heightPrimary,
          activity,
          Number(goalOffset) || 0,
          heightInches
        );
        break;
      case 'ideal-weight':
        res = calculateIdealWeight(sex, unitSystem, heightPrimary, heightInches);
        break;
      case 'body-fat':
        res = calculateBodyFatNavy(
          sex,
          unitSystem,
          heightPrimary,
          neck,
          waist,
          hip,
          heightInches
        );
        break;
      case 'water':
        res = calculateWaterIntake(unitSystem, weight, waterRate, exerciseMin);
        break;
      case 'pace':
        res = calculatePace(paceMode, unitSystem, {
          distance: paceDist,
          durationMinutes: paceDur,
          paceMinutesPerUnit: paceVal,
        });
        break;
      case 'whtr':
        res = calculateWaistToHeightRatio(unitSystem, waist, heightPrimary, heightInches);
        break;
    }

    setOutcome(res);
    if (res.ok) {
      void recordCalculation({
        expression: `${res.formula} (${res.substituted})`,
        result: res.formattedResult.includes(res.unit)
          ? res.formattedResult
          : `${res.formattedResult} ${res.unit}`,
        categoryId,
        categoryName,
      });
    }
  };

  const needsSex =
    topic === 'bmr' || topic === 'calories' || topic === 'ideal-weight' || topic === 'body-fat';
  const needsWeight =
    topic === 'bmi' || topic === 'bmr' || topic === 'calories' || topic === 'water';
  const needsHeight =
    topic !== 'water' && topic !== 'pace';

  return (
    <View style={styles.container}>
      {!lockTopic ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}>
          {HEALTH_TOPICS.map((t) => {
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
        {/* Unit System Toggle */}
        <OptionPills
          label="Units"
          options={[
            { id: 'metric', label: 'Metric (kg, cm, km)' },
            { id: 'imperial', label: 'Imperial (lb, ft/in, mi)' },
          ]}
          selected={unitSystem}
          onSelect={switchUnitSystem}
          colors={colors}
        />

        {needsSex ? (
          <OptionPills
            label="Sex (for reference formula)"
            options={[
              { id: 'male', label: 'Male' },
              { id: 'female', label: 'Female' },
            ]}
            selected={sex}
            onSelect={(v) => {
              setSex(v);
              setOutcome(null);
            }}
            colors={colors}
          />
        ) : null}

        {topic === 'bmr' || topic === 'calories' ? (
          <Field label="Age (years)" value={age} onChangeText={setAge} colors={colors} />
        ) : null}

        {needsWeight ? (
          <Field
            label={unitSystem === 'metric' ? 'Weight (kg)' : 'Weight (lb)'}
            value={weight}
            onChangeText={setWeight}
            colors={colors}
          />
        ) : null}

        {needsHeight ? (
          unitSystem === 'metric' ? (
            <Field label="Height (cm)" value={heightPrimary} onChangeText={setHeightPrimary} colors={colors} />
          ) : (
            <View style={styles.row2}>
              <View style={styles.flexOne}>
                <Field label="Height (ft)" value={heightPrimary} onChangeText={setHeightPrimary} colors={colors} />
              </View>
              <View style={styles.flexOne}>
                <Field label="Height (in)" value={heightInches} onChangeText={setHeightInches} colors={colors} />
              </View>
            </View>
          )
        ) : null}

        {topic === 'calories' ? (
          <>
            <OptionPills
              label="Activity Level"
              options={(Object.keys(ACTIVITY_MULTIPLIERS) as ActivityLevel[]).map((key) => ({
                id: key,
                label: key.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
              }))}
              selected={activity}
              onSelect={setActivity}
              colors={colors}
            />
            <OptionPills
              label="Optional Calorie Goal"
              options={[
                { id: '0', label: 'Maintain' },
                { id: '-250', label: 'Mild -250' },
                { id: '-500', label: 'Moderate -500' },
                { id: '250', label: 'Surplus +250' },
              ]}
              selected={goalOffset}
              onSelect={setGoalOffset}
              colors={colors}
            />
          </>
        ) : null}

        {topic === 'body-fat' ? (
          <>
            <View style={styles.row2}>
              <View style={styles.flexOne}>
                <Field
                  label={`Neck (${unitSystem === 'metric' ? 'cm' : 'in'})`}
                  value={neck}
                  onChangeText={setNeck}
                  colors={colors}
                />
              </View>
              <View style={styles.flexOne}>
                <Field
                  label={`Waist (${unitSystem === 'metric' ? 'cm' : 'in'})`}
                  value={waist}
                  onChangeText={setWaist}
                  colors={colors}
                />
              </View>
            </View>
            {sex === 'female' ? (
              <Field
                label={`Hip (${unitSystem === 'metric' ? 'cm' : 'in'})`}
                value={hip}
                onChangeText={setHip}
                colors={colors}
              />
            ) : null}
          </>
        ) : null}

        {topic === 'whtr' ? (
          <Field
            label={`Waist Circumference (${unitSystem === 'metric' ? 'cm' : 'in'})`}
            value={waist}
            onChangeText={setWaist}
            colors={colors}
          />
        ) : null}

        {topic === 'water' ? (
          <>
            <OptionPills
              label="Hydration Rate (mL per kg)"
              options={[
                { id: '30', label: '30 mL/kg' },
                { id: '33', label: '33 mL/kg (Std)' },
                { id: '35', label: '35 mL/kg' },
                { id: '40', label: '40 mL/kg (Warm)' },
              ]}
              selected={waterRate}
              onSelect={setWaterRate}
              colors={colors}
            />
            <Field
              label="Daily Exercise (minutes)"
              value={exerciseMin}
              onChangeText={setExerciseMin}
              colors={colors}
            />
          </>
        ) : null}

        {topic === 'pace' ? (
          <>
            <OptionPills
              label="Solve For"
              options={[
                { id: 'pace', label: 'Pace & Speed' },
                { id: 'duration', label: 'Duration' },
                { id: 'distance', label: 'Distance' },
              ]}
              selected={paceMode}
              onSelect={(v) => {
                setPaceMode(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {paceMode !== 'distance' ? (
              <Field
                label={`Distance (${unitSystem === 'metric' ? 'km' : 'mi'})`}
                value={paceDist}
                onChangeText={setPaceDist}
                colors={colors}
              />
            ) : null}
            {paceMode !== 'duration' ? (
              <Field
                label="Duration (minutes)"
                value={paceDur}
                onChangeText={setPaceDur}
                colors={colors}
              />
            ) : null}
            {paceMode !== 'pace' ? (
              <Field
                label={`Pace (min/${unitSystem === 'metric' ? 'km' : 'mi'})`}
                value={paceVal}
                onChangeText={setPaceVal}
                colors={colors}
              />
            ) : null}
          </>
        ) : null}

        <CalculateButton onPress={handleCalculate} />

        <View style={[styles.noteBox, { backgroundColor: colors.backgroundElement }]}>
          <Text style={[styles.noteText, { color: colors.textSecondary }]}>
            All calculations run offline on your device and are for informational estimation only,
            not medical advice.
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
}: {
  label: string;
  value: string;
  onChangeText: (val: string) => void;
  colors: ReturnType<typeof useAppContext>['colors'];
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType="numeric"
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
  row2: {
    flexDirection: 'row',
    gap: 8,
  },
  flexOne: {
    flex: 1,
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
  noteBox: {
    padding: 10,
    borderRadius: Radius.md,
  },
  noteText: {
    fontSize: 11.5,
    lineHeight: 16,
  },
});
