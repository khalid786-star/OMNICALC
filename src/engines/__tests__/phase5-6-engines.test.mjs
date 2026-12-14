import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  solveBrickQuantity,
  solveCivilArea,
  solveCivilUnitConversion,
  solveComputerEngineering,
  solveConcreteVolume,
  solveEfficiency,
  solveMechanicalAdvantage,
  solveResistorColorCode,
  solveResistorsNetwork,
  solveTorque,
} from '../engineering-engine.ts';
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
} from '../physics-engine.ts';
import {
  solveAcceleration,
  solveAverageSpeed,
  solveDistanceAndDisplacement,
  solveRelativeSpeed,
  solveSuvatEquations,
} from '../speed-motion-engine.ts';
import { convertUnitValue } from '../unit-converter-engine.ts';

describe('Phase 5: Physics Calculators', () => {
  it('solves motion (speed, distance, time) and guards zero/negative inputs', () => {
    const s = solvePhysicsMotion('speed', { distance: '150', time: '10' });
    assert.equal(s.ok, true);
    if (s.ok) {
      assert.equal(s.formattedResult, '15');
      assert.equal(s.unit, 'm/s');
    }

    const d = solvePhysicsMotion('distance', { speed: '20', time: '4.5' });
    assert.equal(d.ok, true);
    if (d.ok) assert.equal(d.formattedResult, '90');

    const t = solvePhysicsMotion('time', { distance: '300', speed: '25' });
    assert.equal(t.ok, true);
    if (t.ok) assert.equal(t.formattedResult, '12');

    assert.equal(solvePhysicsMotion('speed', { distance: '100', time: '0' }).ok, false);
    assert.equal(solvePhysicsMotion('time', { distance: '100', speed: '0' }).ok, false);
    assert.equal(solvePhysicsMotion('distance', { speed: '-5', time: '2' }).ok, false);
  });

  it('solves force (F = m * a), work, kinetic energy, potential energy, and power', () => {
    const f = solvePhysicsForce('force', { mass: '10', acceleration: '9.8' });
    assert.equal(f.ok, true);
    if (f.ok) {
      assert.equal(f.formattedResult, '98');
      assert.equal(f.unit, 'N');
    }

    const m = solvePhysicsForce('mass', { force: '50', acceleration: '2.5' });
    assert.equal(m.ok, true);
    if (m.ok) assert.equal(m.formattedResult, '20');

    const a = solvePhysicsForce('acceleration', { force: '60', mass: '12' });
    assert.equal(a.ok, true);
    if (a.ok) assert.equal(a.formattedResult, '5');

    assert.equal(solvePhysicsForce('mass', { force: '50', acceleration: '0' }).ok, false);

    const w = solveWorkEnergyPower('work', { a: '25', b: '4' });
    assert.equal(w.ok, true);
    if (w.ok) assert.equal(w.formattedResult, '100');

    const ke = solveWorkEnergyPower('kinetic', { a: '4', b: '3' });
    assert.equal(ke.ok, true);
    if (ke.ok) assert.equal(ke.formattedResult, '18');

    const pe = solveWorkEnergyPower('potential', { a: '2', b: '9.8', c: '5' });
    assert.equal(pe.ok, true);
    if (pe.ok) assert.equal(pe.formattedResult, '98');

    const p = solveWorkEnergyPower('power', { a: '500', b: '10' });
    assert.equal(p.ok, true);
    if (p.ok) assert.equal(p.formattedResult, '50');
    assert.equal(solveWorkEnergyPower('power', { a: '500', b: '0' }).ok, false);
  });

  it("solves Ohm's law, electrical power, energy, density, and pressure", () => {
    const v = solvePhysicsOhmsLaw('voltage', { current: '2', resistance: '12' });
    assert.equal(v.ok, true);
    if (v.ok) assert.equal(v.formattedResult, '24');

    const i = solvePhysicsOhmsLaw('current', { voltage: '12', resistance: '4' });
    assert.equal(i.ok, true);
    if (i.ok) assert.equal(i.formattedResult, '3');

    const r = solvePhysicsOhmsLaw('resistance', { voltage: '15', current: '3' });
    assert.equal(r.ok, true);
    if (r.ok) assert.equal(r.formattedResult, '5');

    assert.equal(solvePhysicsOhmsLaw('current', { voltage: '12', resistance: '0' }).ok, false);

    const pw = solvePhysicsElectricalPower('power', { voltage: '230', current: '5' });
    assert.equal(pw.ok, true);
    if (pw.ok) assert.equal(pw.formattedResult, '1150');

    const en = solvePhysicsElectricalEnergy('energy', { power: '1000', time: '3600' });
    assert.equal(en.ok, true);
    if (en.ok) assert.equal(en.formattedResult, '3600000');

    const rho = solvePhysicsDensity('density', { mass: '500', volume: '0.5' });
    assert.equal(rho.ok, true);
    if (rho.ok) assert.equal(rho.formattedResult, '1000');

    const prs = solvePhysicsPressure('pressure', { force: '200', area: '0.4' });
    assert.equal(prs.ok, true);
    if (prs.ok) assert.equal(prs.formattedResult, '500');
    assert.equal(solvePhysicsPressure('pressure', { force: '200', area: '0' }).ok, false);
  });
});

describe('Phase 5: Engineering Calculators', () => {
  it('computes series/parallel resistors, torque, MA, and efficiency', () => {
    const ser = solveResistorsNetwork('series', '100, 220, 330');
    assert.equal(ser.ok, true);
    if (ser.ok) assert.equal(ser.formattedResult, '650');

    const par = solveResistorsNetwork('parallel', '100, 100');
    assert.equal(par.ok, true);
    if (par.ok) assert.equal(par.formattedResult, '50');
    assert.equal(solveResistorsNetwork('parallel', '100, 0').ok, false);

    const tq = solveTorque('torque', { force: '100', radius: '0.5' });
    assert.equal(tq.ok, true);
    if (tq.ok) assert.equal(tq.formattedResult, '50');

    const ma = solveMechanicalAdvantage('450', '90');
    assert.equal(ma.ok, true);
    if (ma.ok) assert.equal(ma.formattedResult, '5');

    const eff = solveEfficiency('85', '100');
    assert.equal(eff.ok, true);
    if (eff.ok) assert.equal(eff.formattedResult, '85');
  });

  it('computes civil areas, concrete volume, brick quantity, civil units, and resistor colors', () => {
    const rect = solveCivilArea('rectangle', '10', '5');
    assert.equal(rect.ok, true);
    if (rect.ok) assert.equal(rect.formattedResult, '50');

    const tri = solveCivilArea('triangle', '8', '5');
    assert.equal(tri.ok, true);
    if (tri.ok) assert.equal(tri.formattedResult, '20');

    const conc = solveConcreteVolume('4', '5', '0.15');
    assert.equal(conc.ok, true);
    if (conc.ok) assert.equal(conc.formattedResult, '3');

    const bricks = solveBrickQuantity({
      wallLengthM: '5',
      wallHeightM: '3',
      wallThicknessM: '0.2',
      brickLengthMm: '190',
      brickWidthMm: '90',
      brickHeightMm: '90',
      mortarMm: '10',
    });
    assert.equal(bricks.ok, true);
    if (bricks.ok) assert.equal(bricks.formattedResult, '1500');

    const ft = solveCivilUnitConversion('10', 'm', 'ft', 4);
    assert.equal(ft.ok, true);
    if (ft.ok) assert.equal(ft.formattedResult, '32.8084');

    const res4 = solveResistorColorCode(4, 'brown', 'black', 'black', 'red', 'gold');
    assert.equal(res4.ok, true);
    if (res4.ok) assert.equal(res4.formattedResult, '1 kΩ ±5%');

    const res5 = solveResistorColorCode(5, 'red', 'violet', 'black', 'orange', 'brown');
    assert.equal(res5.ok, true);
    if (res5.ok) assert.equal(res5.formattedResult, '270 kΩ ±1%');
  });
});

describe('Phase 6: Speed & Motion + Unit Converter', () => {
  it('solves average speed, acceleration, displacement, SUVAT equations, and relative speed', () => {
    const avg = solveAverageSpeed('100, 200', '10, 20');
    assert.equal(avg.ok, true);
    if (avg.ok) assert.equal(avg.formattedResult, '10');

    const acc = solveAcceleration('a', { u: '5', v: '25', t: '4' });
    assert.equal(acc.ok, true);
    if (acc.ok) assert.equal(acc.formattedResult, '5');

    const disp = solveDistanceAndDisplacement('30', '40', '10');
    assert.equal(disp.ok, true);
    if (disp.ok) assert.equal(disp.formattedResult, '50');

    const suvat = solveSuvatEquations({ u: '0', a: '4', t: '5' });
    assert.equal(suvat.ok, true);
    if (suvat.ok) {
      assert.equal(suvat.formattedResult, 'v = 20 m/s');
      assert.ok(suvat.extras?.some((e) => e.label.includes('(s)') && e.value === '50 m'));
    }

    const suvat2 = solveSuvatEquations({ u: '10', a: '-2', s: '25' });
    assert.equal(suvat2.ok, true);
    if (suvat2.ok) {
      assert.ok(suvat2.extras?.some((e) => e.label.includes('(t)') && e.value === '5 s'));
    }

    assert.equal(solveSuvatEquations({ u: '0', a: '2' }).ok, false);
    assert.equal(solveSuvatEquations({ u: '0', a: '-2', s: '10' }).ok, false);

    const relOpp = solveRelativeSpeed('opposite', '20', '15', '700');
    assert.equal(relOpp.ok, true);
    if (relOpp.ok) {
      assert.equal(relOpp.formattedResult, '35');
      assert.ok(relOpp.extras?.some((e) => e.label.includes('Meeting') && e.value === '20 s'));
    }

    const relSameZero = solveRelativeSpeed('same', '20', '20', '100');
    assert.equal(relSameZero.ok, false);
  });

  it('converts accurately across all 12 Unit Converter categories and respects precision', () => {
    const len = convertUnitValue('length', '1', 'km', 'm', 4);
    assert.equal(len.ok, true);
    if (len.ok) assert.equal(len.formattedOutput, '1000');

    const mass = convertUnitValue('mass', '1', 'tonne', 'kg', 4);
    assert.equal(mass.ok, true);
    if (mass.ok) assert.equal(mass.formattedOutput, '1000');

    const time = convertUnitValue('time', '2', 'weeks', 'days', 4);
    assert.equal(time.ok, true);
    if (time.ok) assert.equal(time.formattedOutput, '14');

    const area = convertUnitValue('area', '1', 'hectare', 'm2', 4);
    assert.equal(area.ok, true);
    if (area.ok) assert.equal(area.formattedOutput, '10000');

    const vol = convertUnitValue('volume', '1', 'm3', 'L', 4);
    assert.equal(vol.ok, true);
    if (vol.ok) assert.equal(vol.formattedOutput, '1000');

    const spd = convertUnitValue('speed', '36', 'kmh', 'ms', 4);
    assert.equal(spd.ok, true);
    if (spd.ok) assert.equal(spd.formattedOutput, '10');

    const temp1 = convertUnitValue('temperature', '-40', 'celsius', 'fahrenheit', 4);
    assert.equal(temp1.ok, true);
    if (temp1.ok) assert.equal(temp1.formattedOutput, '-40');

    const temp2 = convertUnitValue('temperature', '100', 'celsius', 'kelvin', 4);
    assert.equal(temp2.ok, true);
    if (temp2.ok) assert.equal(temp2.formattedOutput, '373.15');

    assert.equal(convertUnitValue('temperature', '-300', 'celsius', 'kelvin', 4).ok, false);

    const prs = convertUnitValue('pressure', '1', 'bar', 'kPa', 4);
    assert.equal(prs.ok, true);
    if (prs.ok) assert.equal(prs.formattedOutput, '100');

    const eng = convertUnitValue('energy', '1', 'kWh', 'kilojoule', 4);
    assert.equal(eng.ok, true);
    if (eng.ok) assert.equal(eng.formattedOutput, '3600');

    const pwr = convertUnitValue('power', '2', 'kilowatt', 'watt', 4);
    assert.equal(pwr.ok, true);
    if (pwr.ok) assert.equal(pwr.formattedOutput, '2000');

    const frc = convertUnitValue('force', '5', 'kilonewton', 'newton', 4);
    assert.equal(frc.ok, true);
    if (frc.ok) assert.equal(frc.formattedOutput, '5000');

    const dat = convertUnitValue('data', '2', 'GB', 'MB', 4);
    assert.equal(dat.ok, true);
    if (dat.ok) assert.equal(dat.formattedOutput, '2048');

    const precCheck = convertUnitValue('length', '1', 'm', 'foot', 2);
    assert.equal(precCheck.ok, true);
    if (precCheck.ok) assert.equal(precCheck.formattedOutput, '3.28');

    assert.equal(convertUnitValue('length', 'abc', 'm', 'km', 4).ok, false);
    assert.equal(convertUnitValue('length', '', 'm', 'km', 4).ok, false);
  });

  it('solves Gravitation, Thermodynamics, Waves & Sound, Magnetism, Optics, and Computer Engineering', () => {
    const grav = solvePhysicsGravitation('field', { m1: '5.972e24', r: '6371000' }, 3);
    assert.equal(grav.ok, true);
    if (grav.ok) {
      assert.ok(Math.abs(grav.resultValue - 9.82) < 0.05);
      assert.equal(grav.unit, 'm/s²');
    }

    const heat = solvePhysicsThermodynamics('heat', { a: '2', b: '4184', c: '10' }, 2);
    assert.equal(heat.ok, true);
    if (heat.ok) assert.equal(heat.formattedResult, '83680');

    const carnot = solvePhysicsThermodynamics('carnot', { a: '500', b: '300' }, 2);
    assert.equal(carnot.ok, true);
    if (carnot.ok) assert.equal(carnot.formattedResult, '40');
    assert.equal(solvePhysicsThermodynamics('carnot', { a: '300', b: '500' }).ok, false);

    const wave = solvePhysicsWavesSound('wave-speed', { unknown: 'speed', f: '440', lambda: '0.75' }, 2);
    assert.equal(wave.ok, true);
    if (wave.ok) assert.equal(wave.formattedResult, '330');

    const db = solvePhysicsWavesSound('sound-db', { intensity: '0.001' }, 2);
    assert.equal(db.ok, true);
    if (db.ok) assert.equal(db.formattedResult, '90');

    const coulomb = solvePhysicsCoulombForce('1e-6', '2e-6', '0.3', 4);
    assert.equal(coulomb.ok, true);

    const mag = solvePhysicsMagneticForce('0.5', '4', '2', '90', 2);
    assert.equal(mag.ok, true);
    if (mag.ok) assert.equal(mag.formattedResult, '4');

    const lens = solvePhysicsOptics('lens', { a: '0.3', b: '0.6' }, 2);
    assert.equal(lens.ok, true);
    if (lens.ok) assert.equal(lens.formattedResult, '0.2');

    const snell = solvePhysicsOptics('snell', { a: '1.0', b: '30', c: '1.5' }, 2);
    assert.equal(snell.ok, true);
    if (snell.ok) assert.ok(Math.abs(snell.resultValue - 19.47) < 0.05);
    assert.equal(solvePhysicsOptics('snell', { a: '1.5', b: '60', c: '1.0' }).ok, false);

    const xfer = solveComputerEngineering('transfer', { a: '500', b: '100' }, 2);
    assert.equal(xfer.ok, true);
    if (xfer.ok) assert.equal(xfer.formattedResult, '40');

    const cpu = solveComputerEngineering('cpu-time', { a: '500', b: '1.6', c: '2.5' }, 2);
    assert.equal(cpu.ok, true);
    if (cpu.ok) assert.equal(cpu.formattedResult, '320');

    const mem = solveComputerEngineering('memory', { a: '20', b: '1' }, 2);
    assert.equal(mem.ok, true);
    if (mem.ok) assert.equal(mem.formattedResult, '1 MiB');
  });
});
