import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { FormulaResultCard } from '@/components/calculators/formula-result-card';
import { CalculateButton } from '@/components/ui/calculate-button';
import { TactilePressable as Pressable } from '@/components/ui/tactile-pressable';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import {
  solve2DShape,
  solve3DShape,
  solveTriangle,
  type PhysicsOutcome,
  type Shape2DId,
  type Shape3DId,
  type TriangleSolverMode,
} from '@/engines/geometry-engine';

interface GeometryViewProps {
  categoryId: string;
  categoryName: string;
  initialTopic?: string;
  lockTopic?: boolean;
}

type GeometryTab = '2d' | '3d' | 'triangle';

const TABS: { id: GeometryTab; label: string }[] = [
  { id: '2d', label: '2D Shapes' },
  { id: '3d', label: '3D Shapes' },
  { id: 'triangle', label: 'Triangle' },
];

export function GeometryView({
  categoryId,
  categoryName,
  initialTopic,
  lockTopic = false,
}: GeometryViewProps) {
  const { colors, decimalPrecision, recordCalculation } = useAppContext();

  const [tab, setTab] = useState<GeometryTab>(
    (TABS.some((t) => t.id === initialTopic) ? initialTopic : '2d') as GeometryTab
  );
  const [outcome, setOutcome] = useState<PhysicsOutcome | null>(null);

  // 2D
  const [shape2D, setShape2D] = useState<Shape2DId>('rectangle');
  const [d2A, setD2A] = useState('8');
  const [d2B, setD2B] = useState('5');
  const [d2C, setD2C] = useState('');
  const [d2D, setD2D] = useState('');
  const [d2H, setD2H] = useState('4');

  // 3D
  const [shape3D, setShape3D] = useState<Shape3DId>('cylinder');
  const [d3A, setD3A] = useState('3');
  const [d3B, setD3B] = useState('10');
  const [d3C, setD3C] = useState('4');

  // Triangle
  const [triMode, setTriMode] = useState<TriangleSolverMode>('pythagorean-hyp');
  const [triA, setTriA] = useState('3');
  const [triB, setTriB] = useState('4');
  const [triC, setTriC] = useState('5');
  const [triAngle1, setTriAngle1] = useState('60');
  const [triAngle2, setTriAngle2] = useState('45');

  const selectTab = (next: GeometryTab) => {
    setTab(next);
    setOutcome(null);
  };

  const handleCalculate = () => {
    let res: PhysicsOutcome;

    if (tab === '2d') {
      res = solve2DShape(
        shape2D,
        { a: d2A, b: d2B, c: d2C, d: d2D, h: d2H },
        decimalPrecision
      );
    } else if (tab === '3d') {
      res = solve3DShape(shape3D, { a: d3A, b: d3B, c: d3C }, decimalPrecision);
    } else {
      res = solveTriangle(
        triMode,
        { a: triA, b: triB, c: triC, angleDeg: triAngle1, angle2Deg: triAngle2 },
        decimalPrecision
      );
    }

    setOutcome(res);
    if (res.ok) {
      void recordCalculation({
        expression: `${res.formula} (${res.substituted})`,
        result: res.formattedResult,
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
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => selectTab(t.id)}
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
        {tab === '2d' ? (
          <>
            <OptionPills
              label="2D Shape"
              options={[
                { id: 'square', label: 'Square' },
                { id: 'rectangle', label: 'Rectangle' },
                { id: 'triangle', label: 'Triangle' },
                { id: 'circle', label: 'Circle' },
                { id: 'semicircle', label: 'Semicircle' },
                { id: 'parallelogram', label: 'Parallelogram' },
                { id: 'trapezium', label: 'Trapezium' },
              ]}
              selected={shape2D}
              onSelect={(v) => {
                setShape2D(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {shape2D === 'square' ? (
              <Field label="Side (a)" value={d2A} onChangeText={setD2A} colors={colors} />
            ) : null}
            {shape2D === 'rectangle' ? (
              <View style={styles.row2}>
                <View style={styles.flexOne}>
                  <Field label="Length (l)" value={d2A} onChangeText={setD2A} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field label="Width (w)" value={d2B} onChangeText={setD2B} colors={colors} />
                </View>
              </View>
            ) : null}
            {shape2D === 'circle' || shape2D === 'semicircle' ? (
              <Field label="Radius (r)" value={d2A} onChangeText={setD2A} colors={colors} />
            ) : null}
            {shape2D === 'triangle' ? (
              <>
                <View style={styles.row2}>
                  <View style={styles.flexOne}>
                    <Field label="Base (b)" value={d2B} onChangeText={setD2B} colors={colors} />
                  </View>
                  <View style={styles.flexOne}>
                    <Field label="Height (h)" value={d2H} onChangeText={setD2H} colors={colors} />
                  </View>
                </View>
                <View style={styles.row2}>
                  <View style={styles.flexOne}>
                    <Field
                      label="Side a (optional)"
                      value={d2A}
                      onChangeText={setD2A}
                      placeholder="For perimeter"
                      colors={colors}
                    />
                  </View>
                  <View style={styles.flexOne}>
                    <Field
                      label="Side c (optional)"
                      value={d2C}
                      onChangeText={setD2C}
                      placeholder="For perimeter"
                      colors={colors}
                    />
                  </View>
                </View>
              </>
            ) : null}
            {shape2D === 'parallelogram' ? (
              <View style={styles.row3}>
                <View style={styles.flexOne}>
                  <Field label="Base (b)" value={d2B} onChangeText={setD2B} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field label="Height (h)" value={d2H} onChangeText={setD2H} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field label="Side (a)" value={d2A} onChangeText={setD2A} colors={colors} />
                </View>
              </View>
            ) : null}
            {shape2D === 'trapezium' ? (
              <>
                <View style={styles.row3}>
                  <View style={styles.flexOne}>
                    <Field label="Base a" value={d2A} onChangeText={setD2A} colors={colors} />
                  </View>
                  <View style={styles.flexOne}>
                    <Field label="Base b" value={d2B} onChangeText={setD2B} colors={colors} />
                  </View>
                  <View style={styles.flexOne}>
                    <Field label="Height h" value={d2H} onChangeText={setD2H} colors={colors} />
                  </View>
                </View>
                <View style={styles.row2}>
                  <View style={styles.flexOne}>
                    <Field
                      label="Side c (optional)"
                      value={d2C}
                      onChangeText={setD2C}
                      placeholder="For perimeter"
                      colors={colors}
                    />
                  </View>
                  <View style={styles.flexOne}>
                    <Field
                      label="Side d (optional)"
                      value={d2D}
                      onChangeText={setD2D}
                      placeholder="For perimeter"
                      colors={colors}
                    />
                  </View>
                </View>
              </>
            ) : null}
          </>
        ) : null}

        {tab === '3d' ? (
          <>
            <OptionPills
              label="3D Solid"
              options={[
                { id: 'cube', label: 'Cube' },
                { id: 'cuboid', label: 'Cuboid' },
                { id: 'sphere', label: 'Sphere' },
                { id: 'hemisphere', label: 'Hemisphere' },
                { id: 'cylinder', label: 'Cylinder' },
                { id: 'cone', label: 'Cone' },
              ]}
              selected={shape3D}
              onSelect={(v) => {
                setShape3D(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {shape3D === 'cube' ? (
              <Field label="Side (a)" value={d3A} onChangeText={setD3A} colors={colors} />
            ) : null}
            {shape3D === 'sphere' || shape3D === 'hemisphere' ? (
              <Field label="Radius (r)" value={d3A} onChangeText={setD3A} colors={colors} />
            ) : null}
            {shape3D === 'cylinder' || shape3D === 'cone' ? (
              <View style={styles.row2}>
                <View style={styles.flexOne}>
                  <Field label="Radius (r)" value={d3A} onChangeText={setD3A} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field label="Height (h)" value={d3B} onChangeText={setD3B} colors={colors} />
                </View>
              </View>
            ) : null}
            {shape3D === 'cuboid' ? (
              <View style={styles.row3}>
                <View style={styles.flexOne}>
                  <Field label="Length (l)" value={d3A} onChangeText={setD3A} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field label="Width (w)" value={d3B} onChangeText={setD3B} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field label="Height (h)" value={d3C} onChangeText={setD3C} colors={colors} />
                </View>
              </View>
            ) : null}
          </>
        ) : null}

        {tab === 'triangle' ? (
          <>
            <OptionPills
              label="Triangle Solver"
              options={[
                { id: 'pythagorean-hyp', label: 'Pythagorean (c)' },
                { id: 'pythagorean-leg', label: 'Pythagorean (leg)' },
                { id: 'heron-sss', label: "Heron's (SSS)" },
                { id: 'sas', label: 'SAS' },
                { id: 'asa', label: 'ASA' },
              ]}
              selected={triMode}
              onSelect={(v) => {
                setTriMode(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {triMode === 'pythagorean-hyp' ? (
              <View style={styles.row2}>
                <View style={styles.flexOne}>
                  <Field label="Leg a" value={triA} onChangeText={setTriA} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field label="Leg b" value={triB} onChangeText={setTriB} colors={colors} />
                </View>
              </View>
            ) : null}
            {triMode === 'pythagorean-leg' ? (
              <View style={styles.row2}>
                <View style={styles.flexOne}>
                  <Field label="Hypotenuse (c)" value={triC} onChangeText={setTriC} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field label="Known Leg (b)" value={triB} onChangeText={setTriB} colors={colors} />
                </View>
              </View>
            ) : null}
            {triMode === 'heron-sss' ? (
              <View style={styles.row3}>
                <View style={styles.flexOne}>
                  <Field label="Side a" value={triA} onChangeText={setTriA} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field label="Side b" value={triB} onChangeText={setTriB} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field label="Side c" value={triC} onChangeText={setTriC} colors={colors} />
                </View>
              </View>
            ) : null}
            {triMode === 'sas' ? (
              <View style={styles.row3}>
                <View style={styles.flexOne}>
                  <Field label="Side a" value={triA} onChangeText={setTriA} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field label="Side b" value={triB} onChangeText={setTriB} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field label="Angle C (°)" value={triAngle1} onChangeText={setTriAngle1} colors={colors} />
                </View>
              </View>
            ) : null}
            {triMode === 'asa' ? (
              <View style={styles.row3}>
                <View style={styles.flexOne}>
                  <Field label="Angle A (°)" value={triAngle1} onChangeText={setTriAngle1} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field label="Angle B (°)" value={triAngle2} onChangeText={setTriAngle2} colors={colors} />
                </View>
                <View style={styles.flexOne}>
                  <Field label="Side c" value={triC} onChangeText={setTriC} colors={colors} />
                </View>
              </View>
            ) : null}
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
  colors,
}: {
  label: string;
  value: string;
  onChangeText: (val: string) => void;
  placeholder?: string;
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
        keyboardType="numeric"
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
  row3: {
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
});
