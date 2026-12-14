import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { FormulaResultCard } from '@/components/calculators/formula-result-card';
import { CalculateButton } from '@/components/ui/calculate-button';
import { TactilePressable as Pressable } from '@/components/ui/tactile-pressable';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import {
  RESISTOR_COLORS,
  solveBrickQuantity,
  solveCivilArea,
  solveCivilUnitConversion,
  solveComputerEngineering,
  solveConcreteVolume,
  solveEfficiency,
  solveMechanicalAdvantage,
  solvePhysicsDensity,
  solvePhysicsElectricalEnergy,
  solvePhysicsElectricalPower,
  solvePhysicsOhmsLaw,
  solvePhysicsPressure,
  solveResistorColorCode,
  solveResistorsNetwork,
  solveTorque,
  type CivilAreaShape,
  type CivilUnitKey,
  type ComputerEngMode,
  type OhmsUnknown,
  type PhysicsOutcome,
  type ResistorColor,
  type TorqueUnknown,
} from '@/engines/engineering-engine';

interface EngineeringViewProps {
  categoryId: string;
  categoryName: string;
  initialTopic?: string;
  lockTopic?: boolean;
}

type DisciplineId = 'electrical' | 'mechanical' | 'civil' | 'electronics' | 'computer';
type ElectricalSub = 'ohms' | 'power' | 'series' | 'parallel' | 'energy';
type MechanicalSub = 'torque' | 'ma' | 'efficiency' | 'pressure' | 'density';
type CivilSub = 'area' | 'concrete' | 'bricks' | 'units';
type ElectronicsSub = 'color-code' | 'series' | 'parallel' | 'ohms';

const DISCIPLINES: { id: DisciplineId; label: string }[] = [
  { id: 'electrical', label: 'Electrical' },
  { id: 'mechanical', label: 'Mechanical' },
  { id: 'civil', label: 'Civil' },
  { id: 'electronics', label: 'Electronics' },
  { id: 'computer', label: 'Computer Eng.' },
];

export function EngineeringView({
  categoryId,
  categoryName,
  initialTopic,
  lockTopic = false,
}: EngineeringViewProps) {
  const { colors, decimalPrecision, recordCalculation } = useAppContext();

  const [discipline, setDiscipline] = useState<DisciplineId>(
    (DISCIPLINES.some((d) => d.id === initialTopic) ? initialTopic : 'electrical') as DisciplineId
  );
  const [outcome, setOutcome] = useState<PhysicsOutcome | null>(null);

  // Electrical
  const [elecSub, setElecSub] = useState<ElectricalSub>('ohms');
  const [ohmsUnknown, setOhmsUnknown] = useState<OhmsUnknown>('voltage');
  const [elV, setElV] = useState('24');
  const [elI, setElI] = useState('2');
  const [elR, setElR] = useState('12');
  const [resList, setResList] = useState('100, 220, 330');
  const [elP, setElP] = useState('1500');
  const [elTime, setElTime] = useState('3600');

  // Mechanical
  const [mechSub, setMechSub] = useState<MechanicalSub>('torque');
  const [torqueUnknown, setTorqueUnknown] = useState<TorqueUnknown>('torque');
  const [tqVal, setTqVal] = useState('50');
  const [tqForce, setTqForce] = useState('100');
  const [tqRadius, setTqRadius] = useState('0.5');
  const [maLoad, setMaLoad] = useState('450');
  const [maEffort, setMaEffort] = useState('90');
  const [effOut, setEffOut] = useState('85');
  const [effIn, setEffIn] = useState('100');
  const [mechArea, setMechArea] = useState('0.25');
  const [mechMass, setMechMass] = useState('7850');
  const [mechVol, setMechVol] = useState('1');

  // Civil
  const [civilSub, setCivilSub] = useState<CivilSub>('area');
  const [areaShape, setAreaShape] = useState<CivilAreaShape>('rectangle');
  const [civilA, setCivilA] = useState('10');
  const [civilB, setCivilB] = useState('5');
  const [civilC, setCivilC] = useState('0.15');
  const [wallL, setWallL] = useState('5');
  const [wallH, setWallH] = useState('3');
  const [wallT, setWallT] = useState('0.23');
  const [brickL, setBrickL] = useState('190');
  const [brickW, setBrickW] = useState('90');
  const [brickH, setBrickH] = useState('90');
  const [mortarMm, setMortarMm] = useState('10');
  const [civilFrom, setCivilFrom] = useState<CivilUnitKey>('m');
  const [civilTo, setCivilTo] = useState<CivilUnitKey>('ft');

  // Basic Electronics
  const [elxSub, setElxSub] = useState<ElectronicsSub>('color-code');
  const [bandsCount, setBandsCount] = useState<4 | 5>(4);
  const [band1, setBand1] = useState<ResistorColor>('brown');
  const [band2, setBand2] = useState<ResistorColor>('black');
  const [band3, setBand3] = useState<ResistorColor>('black');
  const [multBand, setMultBand] = useState<ResistorColor>('red');
  const [tolBand, setTolBand] = useState<ResistorColor>('gold');

  // Computer Engineering
  const [compSub, setCompSub] = useState<ComputerEngMode>('transfer');
  const [compA, setCompA] = useState('500');
  const [compB, setCompB] = useState('100');
  const [compC, setCompC] = useState('2.5');

  const selectDiscipline = (next: DisciplineId) => {
    setDiscipline(next);
    setOutcome(null);
  };

  const handleCalculate = () => {
    let res: PhysicsOutcome;

    if (discipline === 'electrical') {
      if (elecSub === 'ohms') {
        res = solvePhysicsOhmsLaw(
          ohmsUnknown,
          { voltage: elV, current: elI, resistance: elR },
          decimalPrecision
        );
      } else if (elecSub === 'power') {
        res = solvePhysicsElectricalPower(
          'power',
          { voltage: elV, current: elI },
          decimalPrecision
        );
      } else if (elecSub === 'series' || elecSub === 'parallel') {
        res = solveResistorsNetwork(elecSub, resList, decimalPrecision);
      } else {
        res = solvePhysicsElectricalEnergy(
          'energy',
          { power: elP, time: elTime },
          decimalPrecision
        );
      }
    } else if (discipline === 'mechanical') {
      if (mechSub === 'torque') {
        res = solveTorque(
          torqueUnknown,
          { torque: tqVal, force: tqForce, radius: tqRadius },
          decimalPrecision
        );
      } else if (mechSub === 'ma') {
        res = solveMechanicalAdvantage(maLoad, maEffort, decimalPrecision);
      } else if (mechSub === 'efficiency') {
        res = solveEfficiency(effOut, effIn, decimalPrecision);
      } else if (mechSub === 'pressure') {
        res = solvePhysicsPressure(
          'pressure',
          { force: tqForce, area: mechArea },
          decimalPrecision
        );
      } else {
        res = solvePhysicsDensity(
          'density',
          { mass: mechMass, volume: mechVol },
          decimalPrecision
        );
      }
    } else if (discipline === 'civil') {
      if (civilSub === 'area') {
        res = solveCivilArea(areaShape, civilA, civilB, decimalPrecision);
      } else if (civilSub === 'concrete') {
        res = solveConcreteVolume(civilA, civilB, civilC, decimalPrecision);
      } else if (civilSub === 'bricks') {
        res = solveBrickQuantity(
          {
            wallLengthM: wallL,
            wallHeightM: wallH,
            wallThicknessM: wallT,
            brickLengthMm: brickL,
            brickWidthMm: brickW,
            brickHeightMm: brickH,
            mortarMm,
          },
          decimalPrecision
        );
      } else {
        res = solveCivilUnitConversion(civilA, civilFrom, civilTo, decimalPrecision);
      }
    } else if (discipline === 'electronics') {
      if (elxSub === 'color-code') {
        res = solveResistorColorCode(bandsCount, band1, band2, band3, multBand, tolBand);
      } else if (elxSub === 'series' || elxSub === 'parallel') {
        res = solveResistorsNetwork(elxSub, resList, decimalPrecision);
      } else {
        res = solvePhysicsOhmsLaw(
          ohmsUnknown,
          { voltage: elV, current: elI, resistance: elR },
          decimalPrecision
        );
      }
    } else {
      res = solveComputerEngineering(
        compSub,
        { a: compA, b: compB, c: compC },
        decimalPrecision
      );
    }

    setOutcome(res);
    if (res.ok) {
      void recordCalculation({
        expression: `${res.formula} (${res.substituted})`,
        result: `${res.formattedResult}${res.formattedResult.includes(res.unit) ? '' : ` ${res.unit}`}`,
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
          {DISCIPLINES.map((d) => {
            const active = discipline === d.id;
            return (
              <Pressable
                key={d.id}
                onPress={() => selectDiscipline(d.id)}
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
                  {d.label}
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
        {discipline === 'electrical' ? (
          <>
            <OptionPills
              label="Electrical Tool"
              options={[
                { id: 'ohms', label: "Ohm's Law" },
                { id: 'power', label: 'Power (VI)' },
                { id: 'series', label: 'Series R' },
                { id: 'parallel', label: 'Parallel R' },
                { id: 'energy', label: 'Energy (Pt)' },
              ]}
              selected={elecSub}
              onSelect={(v) => {
                setElecSub(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {elecSub === 'ohms' ? (
              <>
                <OptionPills
                  label="Solve For"
                  options={[
                    { id: 'voltage', label: 'Voltage (V)' },
                    { id: 'current', label: 'Current (A)' },
                    { id: 'resistance', label: 'Resistance (Ω)' },
                  ]}
                  selected={ohmsUnknown}
                  onSelect={(v) => {
                    setOhmsUnknown(v);
                    setOutcome(null);
                  }}
                  colors={colors}
                />
                {ohmsUnknown !== 'voltage' ? (
                  <Field label="Voltage (V)" value={elV} onChangeText={setElV} colors={colors} />
                ) : null}
                {ohmsUnknown !== 'current' ? (
                  <Field label="Current (A)" value={elI} onChangeText={setElI} colors={colors} />
                ) : null}
                {ohmsUnknown !== 'resistance' ? (
                  <Field label="Resistance (Ω)" value={elR} onChangeText={setElR} colors={colors} />
                ) : null}
              </>
            ) : null}
            {elecSub === 'power' ? (
              <>
                <Field label="Voltage (V)" value={elV} onChangeText={setElV} colors={colors} />
                <Field label="Current (A)" value={elI} onChangeText={setElI} colors={colors} />
              </>
            ) : null}
            {elecSub === 'series' || elecSub === 'parallel' ? (
              <Field
                label="Resistors in Ω (comma separated)"
                value={resList}
                onChangeText={setResList}
                keyboardType="default"
                colors={colors}
              />
            ) : null}
            {elecSub === 'energy' ? (
              <>
                <Field label="Power (W)" value={elP} onChangeText={setElP} colors={colors} />
                <Field label="Time (s)" value={elTime} onChangeText={setElTime} colors={colors} />
              </>
            ) : null}
          </>
        ) : null}

        {discipline === 'mechanical' ? (
          <>
            <OptionPills
              label="Mechanical Tool"
              options={[
                { id: 'torque', label: 'Torque' },
                { id: 'ma', label: 'Mech. Advantage' },
                { id: 'efficiency', label: 'Efficiency' },
                { id: 'pressure', label: 'Pressure' },
                { id: 'density', label: 'Density' },
              ]}
              selected={mechSub}
              onSelect={(v) => {
                setMechSub(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {mechSub === 'torque' ? (
              <>
                <OptionPills
                  label="Solve For"
                  options={[
                    { id: 'torque', label: 'Torque (N·m)' },
                    { id: 'force', label: 'Force (N)' },
                    { id: 'radius', label: 'Radius (m)' },
                  ]}
                  selected={torqueUnknown}
                  onSelect={(v) => {
                    setTorqueUnknown(v);
                    setOutcome(null);
                  }}
                  colors={colors}
                />
                {torqueUnknown !== 'torque' ? (
                  <Field label="Torque (N·m)" value={tqVal} onChangeText={setTqVal} colors={colors} />
                ) : null}
                {torqueUnknown !== 'force' ? (
                  <Field label="Force (N)" value={tqForce} onChangeText={setTqForce} colors={colors} />
                ) : null}
                {torqueUnknown !== 'radius' ? (
                  <Field label="Radius (m)" value={tqRadius} onChangeText={setTqRadius} colors={colors} />
                ) : null}
              </>
            ) : null}
            {mechSub === 'ma' ? (
              <>
                <Field label="Load Force (N)" value={maLoad} onChangeText={setMaLoad} colors={colors} />
                <Field label="Effort Force (N)" value={maEffort} onChangeText={setMaEffort} colors={colors} />
              </>
            ) : null}
            {mechSub === 'efficiency' ? (
              <>
                <Field label="Useful Output" value={effOut} onChangeText={setEffOut} colors={colors} />
                <Field label="Total Input" value={effIn} onChangeText={setEffIn} colors={colors} />
              </>
            ) : null}
            {mechSub === 'pressure' ? (
              <>
                <Field label="Force (N)" value={tqForce} onChangeText={setTqForce} colors={colors} />
                <Field label="Area (m²)" value={mechArea} onChangeText={setMechArea} colors={colors} />
              </>
            ) : null}
            {mechSub === 'density' ? (
              <>
                <Field label="Mass (kg)" value={mechMass} onChangeText={setMechMass} colors={colors} />
                <Field label="Volume (m³)" value={mechVol} onChangeText={setMechVol} colors={colors} />
              </>
            ) : null}
          </>
        ) : null}

        {discipline === 'civil' ? (
          <>
            <OptionPills
              label="Civil Tool"
              options={[
                { id: 'area', label: 'Area' },
                { id: 'concrete', label: 'Concrete Vol.' },
                { id: 'bricks', label: 'Brick Estimate' },
                { id: 'units', label: 'Unit Convert' },
              ]}
              selected={civilSub}
              onSelect={(v) => {
                setCivilSub(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {civilSub === 'area' ? (
              <>
                <OptionPills
                  label="Shape"
                  options={[
                    { id: 'rectangle', label: 'Rectangle' },
                    { id: 'square', label: 'Square' },
                    { id: 'triangle', label: 'Triangle' },
                  ]}
                  selected={areaShape}
                  onSelect={(v) => {
                    setAreaShape(v);
                    setOutcome(null);
                  }}
                  colors={colors}
                />
                <Field
                  label={areaShape === 'square' ? 'Side a (m)' : areaShape === 'triangle' ? 'Base b (m)' : 'Length l (m)'}
                  value={civilA}
                  onChangeText={setCivilA}
                  colors={colors}
                />
                {areaShape !== 'square' ? (
                  <Field
                    label={areaShape === 'triangle' ? 'Height h (m)' : 'Width w (m)'}
                    value={civilB}
                    onChangeText={setCivilB}
                    colors={colors}
                  />
                ) : null}
              </>
            ) : null}
            {civilSub === 'concrete' ? (
              <>
                <Field label="Length (m)" value={civilA} onChangeText={setCivilA} colors={colors} />
                <Field label="Width (m)" value={civilB} onChangeText={setCivilB} colors={colors} />
                <Field label="Thickness / Depth (m)" value={civilC} onChangeText={setCivilC} colors={colors} />
              </>
            ) : null}
            {civilSub === 'bricks' ? (
              <>
                <View style={styles.row3}>
                  <View style={styles.flexOne}>
                    <Field label="Wall L (m)" value={wallL} onChangeText={setWallL} colors={colors} />
                  </View>
                  <View style={styles.flexOne}>
                    <Field label="Wall H (m)" value={wallH} onChangeText={setWallH} colors={colors} />
                  </View>
                  <View style={styles.flexOne}>
                    <Field label="Thick (m)" value={wallT} onChangeText={setWallT} colors={colors} />
                  </View>
                </View>
                <View style={styles.row3}>
                  <View style={styles.flexOne}>
                    <Field label="Brick L (mm)" value={brickL} onChangeText={setBrickL} colors={colors} />
                  </View>
                  <View style={styles.flexOne}>
                    <Field label="Brick W (mm)" value={brickW} onChangeText={setBrickW} colors={colors} />
                  </View>
                  <View style={styles.flexOne}>
                    <Field label="Brick H (mm)" value={brickH} onChangeText={setBrickH} colors={colors} />
                  </View>
                </View>
                <Field label="Mortar Joint (mm)" value={mortarMm} onChangeText={setMortarMm} colors={colors} />
              </>
            ) : null}
            {civilSub === 'units' ? (
              <>
                <Field label="Value" value={civilA} onChangeText={setCivilA} colors={colors} />
                <OptionPills
                  label="From"
                  options={[
                    { id: 'mm', label: 'mm' },
                    { id: 'cm', label: 'cm' },
                    { id: 'm', label: 'm' },
                    { id: 'ft', label: 'ft' },
                    { id: 'in', label: 'in' },
                  ]}
                  selected={civilFrom}
                  onSelect={setCivilFrom}
                  colors={colors}
                />
                <OptionPills
                  label="To"
                  options={[
                    { id: 'mm', label: 'mm' },
                    { id: 'cm', label: 'cm' },
                    { id: 'm', label: 'm' },
                    { id: 'ft', label: 'ft' },
                    { id: 'in', label: 'in' },
                  ]}
                  selected={civilTo}
                  onSelect={setCivilTo}
                  colors={colors}
                />
              </>
            ) : null}
          </>
        ) : null}

        {discipline === 'electronics' ? (
          <>
            <OptionPills
              label="Electronics Tool"
              options={[
                { id: 'color-code', label: 'Resistor Colors' },
                { id: 'series', label: 'Series R' },
                { id: 'parallel', label: 'Parallel R' },
                { id: 'ohms', label: "Ohm's Law" },
              ]}
              selected={elxSub}
              onSelect={(v) => {
                setElxSub(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {elxSub === 'color-code' ? (
              <>
                <OptionPills
                  label="Band Count"
                  options={[
                    { id: '4', label: '4-Band' },
                    { id: '5', label: '5-Band' },
                  ]}
                  selected={String(bandsCount) as '4' | '5'}
                  onSelect={(v) => setBandsCount(v === '5' ? 5 : 4)}
                  colors={colors}
                />
                {/* Visual Resistor Body Preview */}
                <View style={[styles.resistorPreview, { backgroundColor: colors.backgroundElement }]}>
                  <View style={[styles.resistorLead, { backgroundColor: colors.textMuted }]} />
                  <View style={styles.resistorBody}>
                    <View style={[styles.resistorBand, { backgroundColor: getColorHex(band1) }]} />
                    <View style={[styles.resistorBand, { backgroundColor: getColorHex(band2) }]} />
                    {bandsCount === 5 ? (
                      <View style={[styles.resistorBand, { backgroundColor: getColorHex(band3) }]} />
                    ) : null}
                    <View style={[styles.resistorBand, { backgroundColor: getColorHex(multBand) }]} />
                    <View style={[styles.resistorBand, { backgroundColor: getColorHex(tolBand), marginLeft: 10 }]} />
                  </View>
                  <View style={[styles.resistorLead, { backgroundColor: colors.textMuted }]} />
                </View>

                <ColorBandPicker
                  label="Band 1 (Digit 1)"
                  items={RESISTOR_COLORS.filter((c) => c.digit !== undefined)}
                  selected={band1}
                  onSelect={setBand1}
                  colors={colors}
                />
                <ColorBandPicker
                  label="Band 2 (Digit 2)"
                  items={RESISTOR_COLORS.filter((c) => c.digit !== undefined)}
                  selected={band2}
                  onSelect={setBand2}
                  colors={colors}
                />
                {bandsCount === 5 ? (
                  <ColorBandPicker
                    label="Band 3 (Digit 3)"
                    items={RESISTOR_COLORS.filter((c) => c.digit !== undefined)}
                    selected={band3}
                    onSelect={setBand3}
                    colors={colors}
                  />
                ) : null}
                <ColorBandPicker
                  label="Multiplier"
                  items={RESISTOR_COLORS.filter((c) => c.multiplier !== undefined)}
                  selected={multBand}
                  onSelect={setMultBand}
                  colors={colors}
                />
                <ColorBandPicker
                  label="Tolerance"
                  items={RESISTOR_COLORS.filter((c) => c.tolerance !== undefined)}
                  selected={tolBand}
                  onSelect={setTolBand}
                  colors={colors}
                />
              </>
            ) : null}
            {elxSub === 'series' || elxSub === 'parallel' ? (
              <Field
                label="Resistors in Ω (comma separated)"
                value={resList}
                onChangeText={setResList}
                keyboardType="default"
                colors={colors}
              />
            ) : null}
            {elxSub === 'ohms' ? (
              <>
                <OptionPills
                  label="Solve For"
                  options={[
                    { id: 'voltage', label: 'Voltage (V)' },
                    { id: 'current', label: 'Current (A)' },
                    { id: 'resistance', label: 'Resistance (Ω)' },
                  ]}
                  selected={ohmsUnknown}
                  onSelect={setOhmsUnknown}
                  colors={colors}
                />
                {ohmsUnknown !== 'voltage' ? (
                  <Field label="Voltage (V)" value={elV} onChangeText={setElV} colors={colors} />
                ) : null}
                {ohmsUnknown !== 'current' ? (
                  <Field label="Current (A)" value={elI} onChangeText={setElI} colors={colors} />
                ) : null}
                {ohmsUnknown !== 'resistance' ? (
                  <Field label="Resistance (Ω)" value={elR} onChangeText={setElR} colors={colors} />
                ) : null}
              </>
            ) : null}
          </>
        ) : null}

        {discipline === 'computer' ? (
          <>
            <OptionPills
              label="Computer Engineering Tool"
              options={[
                { id: 'transfer', label: 'Data Transfer' },
                { id: 'cpu-time', label: 'CPU Time' },
                { id: 'memory', label: 'Memory Address' },
              ]}
              selected={compSub}
              onSelect={(v) => {
                setCompSub(v);
                if (v === 'transfer') {
                  setCompA('500');
                  setCompB('100');
                } else if (v === 'cpu-time') {
                  setCompA('500');
                  setCompB('1.6');
                  setCompC('2.5');
                } else {
                  setCompA('32');
                  setCompB('1');
                }
                setOutcome(null);
              }}
              colors={colors}
            />
            {compSub === 'transfer' ? (
              <>
                <Field label="Data Size (MB)" value={compA} onChangeText={setCompA} colors={colors} />
                <Field label="Network Bandwidth (Mbps)" value={compB} onChangeText={setCompB} colors={colors} />
              </>
            ) : null}
            {compSub === 'cpu-time' ? (
              <>
                <Field label="Instruction Count (Millions)" value={compA} onChangeText={setCompA} colors={colors} />
                <Field label="Average CPI (cycles/inst)" value={compB} onChangeText={setCompB} colors={colors} />
                <Field label="Clock Frequency (GHz)" value={compC} onChangeText={setCompC} colors={colors} />
              </>
            ) : null}
            {compSub === 'memory' ? (
              <>
                <Field label="Address Bus Width (bits, 1–48)" value={compA} onChangeText={setCompA} colors={colors} />
                <Field label="Word Size (Bytes)" value={compB} onChangeText={setCompB} colors={colors} />
              </>
            ) : null}
          </>
        ) : null}

        <CalculateButton onPress={handleCalculate} />
      </View>

      <FormulaResultCard outcome={outcome} />
    </View>
  );
}

function getColorHex(id: ResistorColor): string {
  return RESISTOR_COLORS.find((c) => c.id === id)?.hex ?? '#111827';
}

function ColorBandPicker({
  label,
  items,
  selected,
  onSelect,
  colors,
}: {
  label: string;
  items: readonly (typeof RESISTOR_COLORS)[number][];
  selected: ResistorColor;
  onSelect: (id: ResistorColor) => void;
  colors: ReturnType<typeof useAppContext>['colors'];
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bandRow}>
        {items.map((c) => {
          const active = selected === c.id;
          return (
            <Pressable
              key={`${label}-${c.id}`}
              onPress={() => onSelect(c.id)}
              style={[
                styles.bandChip,
                {
                  backgroundColor: c.hex,
                  borderColor: active ? colors.primary : colors.border,
                  borderWidth: active ? 2.5 : 1,
                },
              ]}>
              <Text style={[styles.bandChipText, { color: c.textHex }]}>{c.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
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
  keyboardType = 'numeric',
  colors,
}: {
  label: string;
  value: string;
  onChangeText: (val: string) => void;
  keyboardType?: 'numeric' | 'default';
  colors: ReturnType<typeof useAppContext>['colors'];
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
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
  resistorPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: Radius.md,
  },
  resistorLead: {
    width: 34,
    height: 4,
  },
  resistorBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#E5C99B',
  },
  resistorBand: {
    width: 10,
    height: 38,
  },
  bandRow: {
    gap: 6,
    paddingVertical: 2,
  },
  bandChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.sm,
  },
  bandChipText: {
    fontSize: 11.5,
    fontWeight: '700',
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
