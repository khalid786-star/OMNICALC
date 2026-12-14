import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { FormulaResultCard } from '@/components/calculators/formula-result-card';
import { CalculateButton } from '@/components/ui/calculate-button';
import { TactilePressable as Pressable } from '@/components/ui/tactile-pressable';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAppContext } from '@/context/app-context';
import {
  solvePhysicsCoulombForce,
  solvePhysicsDensity,
  solvePhysicsElectricalEnergy,
  solvePhysicsElectricalPower,
  solvePhysicsForce,
  solvePhysicsGravitation,
  solvePhysicsMagneticForce,
  solvePhysicsMotion,
  solvePhysicsOhmsLaw,
  solvePhysicsOptics,
  solvePhysicsPressure,
  solvePhysicsThermodynamics,
  solvePhysicsWavesSound,
  solveWorkEnergyPower,
  type DensityUnknown,
  type EnergyUnknown,
  type ForceUnknown,
  type GravitationMode,
  type MotionUnknown,
  type OhmsUnknown,
  type OpticsMode,
  type PhysicsOutcome,
  type PowerUnknown,
  type PressureUnknown,
  type ThermodynamicsMode,
  type WaveSpeedUnknown,
  type WavesSoundMode,
  type WorkEnergyMode,
} from '@/engines/physics-engine';

interface PhysicsViewProps {
  categoryId: string;
  categoryName: string;
  initialTopic?: string;
  lockTopic?: boolean;
}

type PhysicsTopicId =
  | 'motion'
  | 'force'
  | 'work-energy'
  | 'gravitation'
  | 'thermodynamics'
  | 'waves-sound'
  | 'electricity'
  | 'optics'
  | 'density'
  | 'pressure';

type ExtendedElectricityFormula = 'ohms' | 'power' | 'energy' | 'coulomb' | 'magnetic';

const PHYSICS_TOPICS: { id: PhysicsTopicId; label: string }[] = [
  { id: 'motion', label: 'Motion & Kinematics' },
  { id: 'force', label: 'Force & Laws' },
  { id: 'work-energy', label: 'Work & Energy' },
  { id: 'gravitation', label: 'Gravitation' },
  { id: 'thermodynamics', label: 'Heat & Thermo' },
  { id: 'waves-sound', label: 'Waves & Sound' },
  { id: 'electricity', label: 'Electricity & Mag.' },
  { id: 'optics', label: 'Optics' },
  { id: 'density', label: 'Density' },
  { id: 'pressure', label: 'Pressure' },
];

export function PhysicsView({
  categoryId,
  categoryName,
  initialTopic,
  lockTopic = false,
}: PhysicsViewProps) {
  const { colors, decimalPrecision, recordCalculation } = useAppContext();

  const [topic, setTopic] = useState<PhysicsTopicId>(
    (PHYSICS_TOPICS.some((t) => t.id === initialTopic) ? initialTopic : 'motion') as PhysicsTopicId
  );
  const [outcome, setOutcome] = useState<PhysicsOutcome | null>(null);

  // Motion
  const [motionUnknown, setMotionUnknown] = useState<MotionUnknown>('speed');
  const [mSpeed, setMSpeed] = useState('12');
  const [mDist, setMDist] = useState('120');
  const [mTime, setMTime] = useState('10');

  // Force
  const [forceUnknown, setForceUnknown] = useState<ForceUnknown>('force');
  const [fForce, setFForce] = useState('50');
  const [fMass, setFMass] = useState('10');
  const [fAccel, setFAccel] = useState('5');
  const [fForceUnit, setFForceUnit] = useState<'N' | 'kN'>('N');
  const [fMassUnit, setFMassUnit] = useState<'kg' | 'g' | 'lb'>('kg');
  const [fAccelUnit, setFAccelUnit] = useState<'m/s²' | 'cm/s²'>('m/s²');

  // Work, Energy, Power
  const [weMode, setWeMode] = useState<WorkEnergyMode>('kinetic');
  const [weA, setWeA] = useState('10');
  const [weB, setWeB] = useState('6');
  const [weC, setWeC] = useState('5');

  // Electricity & Magnetism
  const [elecFormula, setElecFormula] = useState<ExtendedElectricityFormula>('ohms');
  const [ohmsUnknown, setOhmsUnknown] = useState<OhmsUnknown>('voltage');
  const [powerUnknown, setPowerUnknown] = useState<PowerUnknown>('power');
  const [energyUnknown, setEnergyUnknown] = useState<EnergyUnknown>('energy');
  const [elV, setElV] = useState('12');
  const [elI, setElI] = useState('2');
  const [elR, setElR] = useState('6');
  const [elP, setElP] = useState('24');
  const [elE, setElE] = useState('3600');
  const [elT, setElT] = useState('60');
  const [coulQ1, setCoulQ1] = useState('0.000002');
  const [coulQ2, setCoulQ2] = useState('-0.000003');
  const [coulR, setCoulR] = useState('0.5');
  const [magB, setMagB] = useState('0.4');
  const [magI, setMagI] = useState('5');
  const [magL, setMagL] = useState('0.8');
  const [magAngle, setMagAngle] = useState('90');

  // Gravitation
  const [gravMode, setGravMode] = useState<GravitationMode>('force');
  const [gravM1, setGravM1] = useState('5.972e24');
  const [gravM2, setGravM2] = useState('70');
  const [gravR, setGravR] = useState('6371000');

  // Thermodynamics
  const [thermoMode, setThermoMode] = useState<ThermodynamicsMode>('heat');
  const [thA, setThA] = useState('2');
  const [thB, setThB] = useState('4184');
  const [thC, setThC] = useState('25');

  // Waves & Sound
  const [waveMode, setWaveMode] = useState<WavesSoundMode>('wave-speed');
  const [waveUnknown, setWaveUnknown] = useState<WaveSpeedUnknown>('wavelength');
  const [wvSpeed, setWvSpeed] = useState('343');
  const [wvFreq, setWvFreq] = useState('440');
  const [wvLambda, setWvLambda] = useState('0.78');
  const [wvIntensity, setWvIntensity] = useState('0.001');
  const [wvVo, setWvVo] = useState('0');
  const [wvVs, setWvVs] = useState('20');

  // Optics
  const [opticsMode, setOpticsMode] = useState<OpticsMode>('lens');
  const [optA, setOptA] = useState('0.3');
  const [optB, setOptB] = useState('0.6');
  const [optC, setOptC] = useState('1.5');

  // Density
  const [densityUnknown, setDensityUnknown] = useState<DensityUnknown>('density');
  const [denVal, setDenVal] = useState('1000');
  const [denMass, setDenMass] = useState('50');
  const [denVol, setDenVol] = useState('0.05');

  // Pressure
  const [pressureUnknown, setPressureUnknown] = useState<PressureUnknown>('pressure');
  const [presVal, setPresVal] = useState('500');
  const [presForce, setPresForce] = useState('200');
  const [presArea, setPresArea] = useState('0.4');

  const selectTopic = (next: PhysicsTopicId) => {
    setTopic(next);
    setOutcome(null);
  };

  const handleCalculate = () => {
    let result: PhysicsOutcome;

    switch (topic) {
      case 'motion':
        result = solvePhysicsMotion(
          motionUnknown,
          { speed: mSpeed, distance: mDist, time: mTime },
          decimalPrecision
        );
        break;
      case 'force': {
        const parsedForce = Number(fForce);
        const parsedMass = Number(fMass);
        const parsedAccel = Number(fAccel);
        const normalizedForce =
          Number.isFinite(parsedForce) && fForceUnit === 'kN'
            ? String(parsedForce * 1000)
            : fForce;
        const normalizedMass =
          Number.isFinite(parsedMass)
            ? fMassUnit === 'g'
              ? String(parsedMass / 1000)
              : fMassUnit === 'lb'
                ? String(parsedMass * 0.45359237)
                : fMass
            : fMass;
        const normalizedAccel =
          Number.isFinite(parsedAccel) && fAccelUnit === 'cm/s²'
            ? String(parsedAccel / 100)
            : fAccel;
        result = solvePhysicsForce(
          forceUnknown,
          { force: normalizedForce, mass: normalizedMass, acceleration: normalizedAccel },
          decimalPrecision
        );
        break;
      }
      case 'work-energy':
        result = solveWorkEnergyPower(
          weMode,
          { a: weA, b: weB, c: weC },
          decimalPrecision
        );
        break;
      case 'electricity':
        if (elecFormula === 'ohms') {
          result = solvePhysicsOhmsLaw(
            ohmsUnknown,
            { voltage: elV, current: elI, resistance: elR },
            decimalPrecision
          );
        } else if (elecFormula === 'power') {
          result = solvePhysicsElectricalPower(
            powerUnknown,
            { power: elP, voltage: elV, current: elI },
            decimalPrecision
          );
        } else if (elecFormula === 'energy') {
          result = solvePhysicsElectricalEnergy(
            energyUnknown,
            { energy: elE, power: elP, time: elT },
            decimalPrecision
          );
        } else if (elecFormula === 'coulomb') {
          result = solvePhysicsCoulombForce(coulQ1, coulQ2, coulR, decimalPrecision);
        } else {
          result = solvePhysicsMagneticForce(magB, magI, magL, magAngle, decimalPrecision);
        }
        break;
      case 'gravitation':
        result = solvePhysicsGravitation(
          gravMode,
          { m1: gravM1, m2: gravM2, r: gravR },
          decimalPrecision
        );
        break;
      case 'thermodynamics':
        result = solvePhysicsThermodynamics(
          thermoMode,
          { a: thA, b: thB, c: thC },
          decimalPrecision
        );
        break;
      case 'waves-sound':
        result = solvePhysicsWavesSound(
          waveMode,
          {
            unknown: waveUnknown,
            v: wvSpeed,
            f: wvFreq,
            lambda: wvLambda,
            intensity: wvIntensity,
            vo: wvVo,
            vs: wvVs,
          },
          decimalPrecision
        );
        break;
      case 'optics':
        result = solvePhysicsOptics(
          opticsMode,
          { a: optA, b: optB, c: optC },
          decimalPrecision
        );
        break;
      case 'density':
        result = solvePhysicsDensity(
          densityUnknown,
          { density: denVal, mass: denMass, volume: denVol },
          decimalPrecision
        );
        break;
      case 'pressure':
        result = solvePhysicsPressure(
          pressureUnknown,
          { pressure: presVal, force: presForce, area: presArea },
          decimalPrecision
        );
        break;
    }

    setOutcome(result);
    if (result.ok) {
      void recordCalculation({
        expression: `${result.formula} (${result.substituted})`,
        result: `${result.formattedResult} ${result.unit}`,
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
          {PHYSICS_TOPICS.map((t) => {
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
        {topic === 'motion' ? (
          <>
            <UnknownSelector
              label="Solve For"
              options={[
                { id: 'speed', label: 'Speed (m/s)' },
                { id: 'distance', label: 'Distance (m)' },
                { id: 'time', label: 'Time (s)' },
              ]}
              selected={motionUnknown}
              onSelect={(v) => {
                setMotionUnknown(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {motionUnknown !== 'distance' ? (
              <NumField label="Distance (m)" value={mDist} onChangeText={setMDist} colors={colors} />
            ) : null}
            {motionUnknown !== 'speed' ? (
              <NumField label="Speed (m/s)" value={mSpeed} onChangeText={setMSpeed} colors={colors} />
            ) : null}
            {motionUnknown !== 'time' ? (
              <NumField label="Time (s)" value={mTime} onChangeText={setMTime} colors={colors} />
            ) : null}
          </>
        ) : null}

        {topic === 'force' ? (
          <>
            <UnknownSelector
              label="Solve For"
              options={[
                { id: 'force', label: 'Force (N)' },
                { id: 'mass', label: 'Mass (kg)' },
                { id: 'acceleration', label: 'Accel (m/s²)' },
              ]}
              selected={forceUnknown}
              onSelect={(v) => {
                setForceUnknown(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {forceUnknown !== 'force' ? (
              <NumFieldWithUnit
                label={`Force (${fForceUnit})`}
                value={fForce}
                onChangeText={setFForce}
                unit={fForceUnit}
                units={['N', 'kN']}
                onSelectUnit={setFForceUnit}
                colors={colors}
              />
            ) : null}
            {forceUnknown !== 'mass' ? (
              <NumFieldWithUnit
                label={`Mass (${fMassUnit})`}
                value={fMass}
                onChangeText={setFMass}
                unit={fMassUnit}
                units={['kg', 'g', 'lb']}
                onSelectUnit={setFMassUnit}
                colors={colors}
              />
            ) : null}
            {forceUnknown !== 'acceleration' ? (
              <NumFieldWithUnit
                label={`Acceleration (${fAccelUnit})`}
                value={fAccel}
                onChangeText={setFAccel}
                unit={fAccelUnit}
                units={['m/s²', 'cm/s²']}
                onSelectUnit={setFAccelUnit}
                colors={colors}
              />
            ) : null}
          </>
        ) : null}

        {topic === 'work-energy' ? (
          <>
            <UnknownSelector
              label="Formula"
              options={[
                { id: 'work', label: 'Work (F×d)' },
                { id: 'kinetic', label: 'Kinetic (½mv²)' },
                { id: 'potential', label: 'Potential (mgh)' },
                { id: 'power', label: 'Power (W/t)' },
              ]}
              selected={weMode}
              onSelect={(v) => {
                setWeMode(v);
                if (v === 'potential') setWeB('9.80665');
                setOutcome(null);
              }}
              colors={colors}
            />
            {weMode === 'work' ? (
              <>
                <NumField label="Force (N)" value={weA} onChangeText={setWeA} colors={colors} />
                <NumField label="Distance (m)" value={weB} onChangeText={setWeB} colors={colors} />
              </>
            ) : null}
            {weMode === 'kinetic' ? (
              <>
                <NumField label="Mass (kg)" value={weA} onChangeText={setWeA} colors={colors} />
                <NumField label="Velocity (m/s)" value={weB} onChangeText={setWeB} colors={colors} />
              </>
            ) : null}
            {weMode === 'potential' ? (
              <>
                <NumField label="Mass (kg)" value={weA} onChangeText={setWeA} colors={colors} />
                <NumField label="Gravity g (m/s²)" value={weB} onChangeText={setWeB} colors={colors} />
                <NumField label="Height (m)" value={weC} onChangeText={setWeC} colors={colors} />
              </>
            ) : null}
            {weMode === 'power' ? (
              <>
                <NumField label="Work (J)" value={weA} onChangeText={setWeA} colors={colors} />
                <NumField label="Time (s)" value={weB} onChangeText={setWeB} colors={colors} />
              </>
            ) : null}
          </>
        ) : null}

        {topic === 'electricity' ? (
          <>
            <UnknownSelector
              label="Law / Formula"
              options={[
                { id: 'ohms', label: "Ohm's (V=IR)" },
                { id: 'power', label: 'Power (P=VI)' },
                { id: 'energy', label: 'Energy (E=Pt)' },
                { id: 'coulomb', label: 'Coulomb (F)' },
                { id: 'magnetic', label: 'Magnetic (BIL)' },
              ]}
              selected={elecFormula}
              onSelect={(v) => {
                setElecFormula(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {elecFormula === 'ohms' ? (
              <>
                <UnknownSelector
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
                  <NumField label="Voltage (V)" value={elV} onChangeText={setElV} colors={colors} />
                ) : null}
                {ohmsUnknown !== 'current' ? (
                  <NumField label="Current (A)" value={elI} onChangeText={setElI} colors={colors} />
                ) : null}
                {ohmsUnknown !== 'resistance' ? (
                  <NumField label="Resistance (Ω)" value={elR} onChangeText={setElR} colors={colors} />
                ) : null}
              </>
            ) : null}

            {elecFormula === 'power' ? (
              <>
                <UnknownSelector
                  label="Solve For"
                  options={[
                    { id: 'power', label: 'Power (W)' },
                    { id: 'voltage', label: 'Voltage (V)' },
                    { id: 'current', label: 'Current (A)' },
                  ]}
                  selected={powerUnknown}
                  onSelect={(v) => {
                    setPowerUnknown(v);
                    setOutcome(null);
                  }}
                  colors={colors}
                />
                {powerUnknown !== 'power' ? (
                  <NumField label="Power (W)" value={elP} onChangeText={setElP} colors={colors} />
                ) : null}
                {powerUnknown !== 'voltage' ? (
                  <NumField label="Voltage (V)" value={elV} onChangeText={setElV} colors={colors} />
                ) : null}
                {powerUnknown !== 'current' ? (
                  <NumField label="Current (A)" value={elI} onChangeText={setElI} colors={colors} />
                ) : null}
              </>
            ) : null}

            {elecFormula === 'energy' ? (
              <>
                <UnknownSelector
                  label="Solve For"
                  options={[
                    { id: 'energy', label: 'Energy (J)' },
                    { id: 'power', label: 'Power (W)' },
                    { id: 'time', label: 'Time (s)' },
                  ]}
                  selected={energyUnknown}
                  onSelect={(v) => {
                    setEnergyUnknown(v);
                    setOutcome(null);
                  }}
                  colors={colors}
                />
                {energyUnknown !== 'energy' ? (
                  <NumField label="Energy (J)" value={elE} onChangeText={setElE} colors={colors} />
                ) : null}
                {energyUnknown !== 'power' ? (
                  <NumField label="Power (W)" value={elP} onChangeText={setElP} colors={colors} />
                ) : null}
                {energyUnknown !== 'time' ? (
                  <NumField label="Time (s)" value={elT} onChangeText={setElT} colors={colors} />
                ) : null}
              </>
            ) : null}

            {elecFormula === 'coulomb' ? (
              <>
                <NumField label="Charge q₁ (C)" value={coulQ1} onChangeText={setCoulQ1} colors={colors} />
                <NumField label="Charge q₂ (C)" value={coulQ2} onChangeText={setCoulQ2} colors={colors} />
                <NumField label="Distance r (m)" value={coulR} onChangeText={setCoulR} colors={colors} />
              </>
            ) : null}

            {elecFormula === 'magnetic' ? (
              <>
                <NumField label="Magnetic Field B (T)" value={magB} onChangeText={setMagB} colors={colors} />
                <NumField label="Current I (A)" value={magI} onChangeText={setMagI} colors={colors} />
                <NumField label="Length L (m)" value={magL} onChangeText={setMagL} colors={colors} />
                <NumField label="Angle θ (deg)" value={magAngle} onChangeText={setMagAngle} colors={colors} />
              </>
            ) : null}
          </>
        ) : null}

        {topic === 'gravitation' ? (
          <>
            <UnknownSelector
              label="Gravitation Tool"
              options={[
                { id: 'force', label: 'Gravity Force' },
                { id: 'field', label: 'g-Field' },
                { id: 'escape', label: 'Escape Speed' },
                { id: 'orbital', label: 'Orbital Speed' },
              ]}
              selected={gravMode}
              onSelect={(v) => {
                setGravMode(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            <NumField
              label={gravMode === 'force' ? 'Mass m₁ (kg)' : 'Central Mass M (kg)'}
              value={gravM1}
              onChangeText={setGravM1}
              colors={colors}
            />
            {gravMode === 'force' ? (
              <NumField label="Mass m₂ (kg)" value={gravM2} onChangeText={setGravM2} colors={colors} />
            ) : null}
            <NumField label="Distance / Radius r (m)" value={gravR} onChangeText={setGravR} colors={colors} />
          </>
        ) : null}

        {topic === 'thermodynamics' ? (
          <>
            <UnknownSelector
              label="Thermodynamics Tool"
              options={[
                { id: 'heat', label: 'Heat (mcΔT)' },
                { id: 'latent', label: 'Latent (mL)' },
                { id: 'carnot', label: 'Carnot η' },
                { id: 'expansion', label: 'Expansion ΔL' },
              ]}
              selected={thermoMode}
              onSelect={(v) => {
                setThermoMode(v);
                if (v === 'carnot') {
                  setThA('500');
                  setThB('300');
                } else if (v === 'latent') {
                  setThA('2');
                  setThB('334000');
                } else if (v === 'expansion') {
                  setThA('0.000012');
                  setThB('10');
                  setThC('30');
                } else {
                  setThA('2');
                  setThB('4184');
                  setThC('25');
                }
                setOutcome(null);
              }}
              colors={colors}
            />
            {thermoMode === 'heat' ? (
              <>
                <NumField label="Mass m (kg)" value={thA} onChangeText={setThA} colors={colors} />
                <NumField label="Specific Heat c (J/(kg·K))" value={thB} onChangeText={setThB} colors={colors} />
                <NumField label="Temperature Change ΔT (K)" value={thC} onChangeText={setThC} colors={colors} />
              </>
            ) : null}
            {thermoMode === 'latent' ? (
              <>
                <NumField label="Mass m (kg)" value={thA} onChangeText={setThA} colors={colors} />
                <NumField label="Latent Heat L (J/kg)" value={thB} onChangeText={setThB} colors={colors} />
              </>
            ) : null}
            {thermoMode === 'carnot' ? (
              <>
                <NumField label="Hot Reservoir T_h (K)" value={thA} onChangeText={setThA} colors={colors} />
                <NumField label="Cold Reservoir T_c (K)" value={thB} onChangeText={setThB} colors={colors} />
              </>
            ) : null}
            {thermoMode === 'expansion' ? (
              <>
                <NumField label="Linear Coeff. α (1/K)" value={thA} onChangeText={setThA} colors={colors} />
                <NumField label="Initial Length L₀ (m)" value={thB} onChangeText={setThB} colors={colors} />
                <NumField label="Temp Change ΔT (K)" value={thC} onChangeText={setThC} colors={colors} />
              </>
            ) : null}
          </>
        ) : null}

        {topic === 'waves-sound' ? (
          <>
            <UnknownSelector
              label="Waves & Sound Tool"
              options={[
                { id: 'wave-speed', label: 'v = f · λ' },
                { id: 'sound-db', label: 'Sound Level (dB)' },
                { id: 'doppler', label: 'Doppler Shift' },
              ]}
              selected={waveMode}
              onSelect={(v) => {
                setWaveMode(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {waveMode === 'wave-speed' ? (
              <>
                <UnknownSelector
                  label="Solve For"
                  options={[
                    { id: 'speed', label: 'Speed v (m/s)' },
                    { id: 'frequency', label: 'Freq f (Hz)' },
                    { id: 'wavelength', label: 'Wavelength λ (m)' },
                  ]}
                  selected={waveUnknown}
                  onSelect={(v) => {
                    setWaveUnknown(v);
                    setOutcome(null);
                  }}
                  colors={colors}
                />
                {waveUnknown !== 'speed' ? (
                  <NumField label="Wave Speed v (m/s)" value={wvSpeed} onChangeText={setWvSpeed} colors={colors} />
                ) : null}
                {waveUnknown !== 'frequency' ? (
                  <NumField label="Frequency f (Hz)" value={wvFreq} onChangeText={setWvFreq} colors={colors} />
                ) : null}
                {waveUnknown !== 'wavelength' ? (
                  <NumField label="Wavelength λ (m)" value={wvLambda} onChangeText={setWvLambda} colors={colors} />
                ) : null}
              </>
            ) : null}
            {waveMode === 'sound-db' ? (
              <NumField label="Sound Intensity I (W/m²)" value={wvIntensity} onChangeText={setWvIntensity} colors={colors} />
            ) : null}
            {waveMode === 'doppler' ? (
              <>
                <NumField label="Source Frequency f (Hz)" value={wvFreq} onChangeText={setWvFreq} colors={colors} />
                <NumField label="Wave Speed v (m/s)" value={wvSpeed} onChangeText={setWvSpeed} colors={colors} />
                <NumField label="Observer Velocity vₒ (m/s, + toward)" value={wvVo} onChangeText={setWvVo} colors={colors} />
                <NumField label="Source Velocity vₛ (m/s, + toward)" value={wvVs} onChangeText={setWvVs} colors={colors} />
              </>
            ) : null}
          </>
        ) : null}

        {topic === 'optics' ? (
          <>
            <UnknownSelector
              label="Optics Tool"
              options={[
                { id: 'lens', label: 'Thin Lens' },
                { id: 'snell', label: "Snell's Law" },
                { id: 'power', label: 'Lens Power (D)' },
              ]}
              selected={opticsMode}
              onSelect={(v) => {
                setOpticsMode(v);
                if (v === 'snell') {
                  setOptA('1.0');
                  setOptB('30');
                  setOptC('1.5');
                } else if (v === 'power') {
                  setOptA('0.25');
                } else {
                  setOptA('0.3');
                  setOptB('0.6');
                }
                setOutcome(null);
              }}
              colors={colors}
            />
            {opticsMode === 'lens' ? (
              <>
                <NumField label="Object Distance u (m)" value={optA} onChangeText={setOptA} colors={colors} />
                <NumField label="Image Distance v (m)" value={optB} onChangeText={setOptB} colors={colors} />
              </>
            ) : null}
            {opticsMode === 'snell' ? (
              <>
                <NumField label="Medium 1 Index n₁" value={optA} onChangeText={setOptA} colors={colors} />
                <NumField label="Incident Angle θ₁ (deg)" value={optB} onChangeText={setOptB} colors={colors} />
                <NumField label="Medium 2 Index n₂" value={optC} onChangeText={setOptC} colors={colors} />
              </>
            ) : null}
            {opticsMode === 'power' ? (
              <NumField label="Focal Length f (m)" value={optA} onChangeText={setOptA} colors={colors} />
            ) : null}
          </>
        ) : null}

        {topic === 'density' ? (
          <>
            <UnknownSelector
              label="Solve For"
              options={[
                { id: 'density', label: 'Density (kg/m³)' },
                { id: 'mass', label: 'Mass (kg)' },
                { id: 'volume', label: 'Volume (m³)' },
              ]}
              selected={densityUnknown}
              onSelect={(v) => {
                setDensityUnknown(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {densityUnknown !== 'density' ? (
              <NumField label="Density (kg/m³)" value={denVal} onChangeText={setDenVal} colors={colors} />
            ) : null}
            {densityUnknown !== 'mass' ? (
              <NumField label="Mass (kg)" value={denMass} onChangeText={setDenMass} colors={colors} />
            ) : null}
            {densityUnknown !== 'volume' ? (
              <NumField label="Volume (m³)" value={denVol} onChangeText={setDenVol} colors={colors} />
            ) : null}
          </>
        ) : null}

        {topic === 'pressure' ? (
          <>
            <UnknownSelector
              label="Solve For"
              options={[
                { id: 'pressure', label: 'Pressure (Pa)' },
                { id: 'force', label: 'Force (N)' },
                { id: 'area', label: 'Area (m²)' },
              ]}
              selected={pressureUnknown}
              onSelect={(v) => {
                setPressureUnknown(v);
                setOutcome(null);
              }}
              colors={colors}
            />
            {pressureUnknown !== 'pressure' ? (
              <NumField label="Pressure (Pa)" value={presVal} onChangeText={setPresVal} colors={colors} />
            ) : null}
            {pressureUnknown !== 'force' ? (
              <NumField label="Force (N)" value={presForce} onChangeText={setPresForce} colors={colors} />
            ) : null}
            {pressureUnknown !== 'area' ? (
              <NumField label="Area (m²)" value={presArea} onChangeText={setPresArea} colors={colors} />
            ) : null}
          </>
        ) : null}

        <CalculateButton onPress={handleCalculate} />
      </View>

      <FormulaResultCard outcome={outcome} />
    </View>
  );
}

function UnknownSelector<T extends string>({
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

function NumFieldWithUnit<U extends string>({
  label,
  value,
  onChangeText,
  unit,
  units,
  onSelectUnit,
  colors,
}: {
  label: string;
  value: string;
  onChangeText: (val: string) => void;
  unit: U;
  units: readonly U[];
  onSelectUnit: (next: U) => void;
  colors: ReturnType<typeof useAppContext>['colors'];
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      <View style={styles.inputWithUnitsRow}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          keyboardType="numeric"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.textInput,
            styles.inputFlex,
            {
              color: colors.text,
              backgroundColor: colors.backgroundElement,
              borderColor: colors.border,
            },
          ]}
        />
        <View style={styles.unitPillGroup}>
          {units.map((u) => {
            const active = u === unit;
            return (
              <Pressable
                key={u}
                onPress={() => onSelectUnit(u)}
                style={[
                  styles.unitPill,
                  {
                    backgroundColor: active ? colors.primarySoft : colors.backgroundElement,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.unitPillText,
                    { color: active ? colors.primary : colors.textSecondary },
                  ]}>
                  {u}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

function NumField({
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
  textInput: {
    minHeight: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 15,
    fontWeight: '600',
    fontFamily: Fonts.mono,
  },
  inputWithUnitsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputFlex: {
    flex: 1,
  },
  unitPillGroup: {
    flexDirection: 'row',
    gap: 4,
  },
  unitPill: {
    minHeight: 44,
    paddingHorizontal: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitPillText: {
    fontSize: 12.5,
    fontWeight: '700',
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
