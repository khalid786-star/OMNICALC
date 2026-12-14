import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { FormulaResultCard } from '@/components/calculators/formula-result-card';
import { CalculateButton } from '@/components/ui/calculate-button';
import { TactilePressable as Pressable } from '@/components/ui/tactile-pressable';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import {
  calculateFormulaMolarMass,
  solveDilution,
  solveIdealGas,
  solveMolarity,
  solvePhEquilibrium,
} from '@/engines/chemistry-engine';
import type { PhysicsOutcome } from '@/engines/physics-engine';

interface ChemistryViewProps {
  categoryId: string;
  categoryName: string;
  initialTopic?: string;
  lockTopic?: boolean;
}

type ChemistryTopicId = 'molarity' | 'dilution' | 'ideal-gas' | 'ph' | 'molar-mass';

const TOPICS: { id: ChemistryTopicId; label: string }[] = [
  { id: 'molarity', label: 'Molarity' },
  { id: 'dilution', label: 'Dilution (C₁V₁)' },
  { id: 'ideal-gas', label: 'Ideal Gas (PV=nRT)' },
  { id: 'ph', label: 'pH / pOH' },
  { id: 'molar-mass', label: 'Molar Mass' },
];

export function ChemistryView({
  categoryId,
  categoryName,
  initialTopic,
  lockTopic = false,
}: ChemistryViewProps) {
  const { colors, recordCalculation } = useAppContext();

  const [topic, setTopic] = useState<ChemistryTopicId>(
    (TOPICS.some((t) => t.id === initialTopic) ? initialTopic : 'molarity') as ChemistryTopicId
  );
  const [outcome, setOutcome] = useState<PhysicsOutcome | null>(null);

  // Molarity
  const [molUnknown, setMolUnknown] = useState<'molarity' | 'moles' | 'volume'>('molarity');
  const [molarityVal, setMolarityVal] = useState('0.5');
  const [molesVal, setMolesVal] = useState('0.5');
  const [volumeVal, setVolumeVal] = useState('2');

  // Dilution
  const [dilUnknown, setDilUnknown] = useState<'c1' | 'v1' | 'c2' | 'v2'>('v1');
  const [c1, setC1] = useState('6');
  const [v1, setV1] = useState('125');
  const [c2, setC2] = useState('1.5');
  const [v2, setV2] = useState('500');

  // Ideal Gas
  const [gasUnknown, setGasUnknown] = useState<'pressure' | 'volume' | 'moles' | 'temperature'>('pressure');
  const [gasUnit, setGasUnit] = useState<'atm' | 'kPa'>('atm');
  const [gasP, setGasP] = useState('1');
  const [gasV, setGasV] = useState('10');
  const [gasN, setGasN] = useState('2');
  const [gasT, setGasT] = useState('300');

  // pH / pOH
  const [phGiven, setPhGiven] = useState<'h' | 'oh' | 'ph' | 'poh'>('h');
  const [phInput, setPhInput] = useState('0.001');

  // Molar Mass
  const [chemFormula, setChemFormula] = useState('H2SO4');

  const selectTopic = (next: ChemistryTopicId) => {
    setTopic(next);
    setOutcome(null);
  };

  const handleCalculate = () => {
    let res: PhysicsOutcome;
    switch (topic) {
      case 'molarity':
        res = solveMolarity(molUnknown, {
          molarity: molarityVal,
          moles: molesVal,
          volume: volumeVal,
        });
        break;
      case 'dilution':
        res = solveDilution(dilUnknown, { c1, v1, c2, v2 });
        break;
      case 'ideal-gas':
        res = solveIdealGas(gasUnknown, gasUnit, {
          pressure: gasP,
          volume: gasV,
          moles: gasN,
          temperature: gasT,
        });
        break;
      case 'ph':
        res = solvePhEquilibrium(phGiven, phInput);
        break;
      case 'molar-mass':
        res = calculateFormulaMolarMass(chemFormula);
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
        {topic === 'molarity' ? (
          <>
            <OptionPills
              label="Solve For"
              options={[
                { id: 'molarity', label: 'Molarity (M)' },
                { id: 'moles', label: 'Moles (n)' },
                { id: 'volume', label: 'Volume (V)' },
              ]}
              selected={molUnknown}
              onSelect={(v) => {
                setMolUnknown(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {molUnknown !== 'molarity' ? (
              <Field label="Molarity M (mol/L)" value={molarityVal} onChangeText={setMolarityVal} colors={colors} />
            ) : null}
            {molUnknown !== 'moles' ? (
              <Field label="Moles n (mol)" value={molesVal} onChangeText={setMolesVal} colors={colors} />
            ) : null}
            {molUnknown !== 'volume' ? (
              <Field label="Volume V (Liters)" value={volumeVal} onChangeText={setVolumeVal} colors={colors} />
            ) : null}
          </>
        ) : null}

        {topic === 'dilution' ? (
          <>
            <OptionPills
              label="Solve For"
              options={[
                { id: 'v1', label: 'Initial Vol (V₁)' },
                { id: 'c1', label: 'Initial Conc (C₁)' },
                { id: 'v2', label: 'Final Vol (V₂)' },
                { id: 'c2', label: 'Final Conc (C₂)' },
              ]}
              selected={dilUnknown}
              onSelect={(v) => {
                setDilUnknown(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {dilUnknown !== 'c1' ? <Field label="Initial Concentration C₁ (M)" value={c1} onChangeText={setC1} colors={colors} /> : null}
            {dilUnknown !== 'v1' ? <Field label="Initial Volume V₁" value={v1} onChangeText={setV1} colors={colors} /> : null}
            {dilUnknown !== 'c2' ? <Field label="Final Concentration C₂ (M)" value={c2} onChangeText={setC2} colors={colors} /> : null}
            {dilUnknown !== 'v2' ? <Field label="Final Volume V₂" value={v2} onChangeText={setV2} colors={colors} /> : null}
          </>
        ) : null}

        {topic === 'ideal-gas' ? (
          <>
            <OptionPills
              label="Solve For"
              options={[
                { id: 'pressure', label: 'Pressure (P)' },
                { id: 'volume', label: 'Volume (V)' },
                { id: 'moles', label: 'Moles (n)' },
                { id: 'temperature', label: 'Temp (T)' },
              ]}
              selected={gasUnknown}
              onSelect={(v) => {
                setGasUnknown(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            <OptionPills
              label="Pressure Unit"
              options={[
                { id: 'atm', label: 'atm (R=0.08206)' },
                { id: 'kPa', label: 'kPa (R=8.3145)' },
              ]}
              selected={gasUnit}
              onSelect={(v) => {
                setGasUnit(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {gasUnknown !== 'pressure' ? <Field label={`Pressure (${gasUnit})`} value={gasP} onChangeText={setGasP} colors={colors} /> : null}
            {gasUnknown !== 'volume' ? <Field label="Volume (L)" value={gasV} onChangeText={setGasV} colors={colors} /> : null}
            {gasUnknown !== 'moles' ? <Field label="Moles (mol)" value={gasN} onChangeText={setGasN} colors={colors} /> : null}
            {gasUnknown !== 'temperature' ? <Field label="Absolute Temperature (K)" value={gasT} onChangeText={setGasT} colors={colors} /> : null}
          </>
        ) : null}

        {topic === 'ph' ? (
          <>
            <OptionPills
              label="Known Quantity"
              options={[
                { id: 'h', label: '[H⁺] (M)' },
                { id: 'oh', label: '[OH⁻] (M)' },
                { id: 'ph', label: 'pH' },
                { id: 'poh', label: 'pOH' },
              ]}
              selected={phGiven}
              onSelect={(v) => {
                setPhGiven(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            <Field label={`Enter ${phGiven.toUpperCase()} value`} value={phInput} onChangeText={setPhInput} colors={colors} />
          </>
        ) : null}

        {topic === 'molar-mass' ? (
          <Field
            label="Chemical Formula (case-sensitive, e.g. H2SO4, Ca(OH)2)"
            value={chemFormula}
            onChangeText={setChemFormula}
            colors={colors}
            defaultKeyboard
          />
        ) : null}

        <CalculateButton onPress={handleCalculate} />

        <View style={[styles.noteBox, { backgroundColor: colors.backgroundElement }]}>
          <Text style={[styles.noteText, { color: colors.textSecondary }]}>
            All stoichiometry, gas-law, equilibrium, and IUPAC atomic-weight calculations run locally offline.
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
  defaultKeyboard,
}: {
  label: string;
  value: string;
  onChangeText: (val: string) => void;
  colors: ReturnType<typeof useAppContext>['colors'];
  defaultKeyboard?: boolean;
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType={defaultKeyboard ? 'default' : 'numeric'}
        autoCorrect={false}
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
