import { formatPhysicsNumber } from './physics-engine';

export type UnitCategoryId =
  | 'length'
  | 'mass'
  | 'time'
  | 'area'
  | 'volume'
  | 'speed'
  | 'temperature'
  | 'pressure'
  | 'energy'
  | 'power'
  | 'force'
  | 'angle'
  | 'data';

export interface UnitDefinition {
  id: string;
  label: string;
  symbol: string;
  toBaseFactor?: number;
}

export interface UnitCategory {
  id: UnitCategoryId;
  name: string;
  baseUnitLabel: string;
  units: readonly UnitDefinition[];
}

export const UNIT_CATEGORIES: readonly UnitCategory[] = [
  {
    id: 'length',
    name: 'Length',
    baseUnitLabel: 'm',
    units: [
      { id: 'mm', label: 'Millimeter', symbol: 'mm', toBaseFactor: 0.001 },
      { id: 'cm', label: 'Centimeter', symbol: 'cm', toBaseFactor: 0.01 },
      { id: 'm', label: 'Meter', symbol: 'm', toBaseFactor: 1 },
      { id: 'km', label: 'Kilometer', symbol: 'km', toBaseFactor: 1000 },
      { id: 'inch', label: 'Inch', symbol: 'in', toBaseFactor: 0.0254 },
      { id: 'foot', label: 'Foot', symbol: 'ft', toBaseFactor: 0.3048 },
      { id: 'yard', label: 'Yard', symbol: 'yd', toBaseFactor: 0.9144 },
      { id: 'mile', label: 'Mile', symbol: 'mi', toBaseFactor: 1609.344 },
    ],
  },
  {
    id: 'mass',
    name: 'Mass',
    baseUnitLabel: 'kg',
    units: [
      { id: 'mg', label: 'Milligram', symbol: 'mg', toBaseFactor: 1e-6 },
      { id: 'g', label: 'Gram', symbol: 'g', toBaseFactor: 0.001 },
      { id: 'kg', label: 'Kilogram', symbol: 'kg', toBaseFactor: 1 },
      { id: 'tonne', label: 'Metric Tonne', symbol: 't', toBaseFactor: 1000 },
      { id: 'ounce', label: 'Ounce', symbol: 'oz', toBaseFactor: 0.028349523125 },
      { id: 'pound', label: 'Pound', symbol: 'lb', toBaseFactor: 0.45359237 },
    ],
  },
  {
    id: 'time',
    name: 'Time',
    baseUnitLabel: 's',
    units: [
      { id: 'milliseconds', label: 'Millisecond', symbol: 'ms', toBaseFactor: 0.001 },
      { id: 'seconds', label: 'Second', symbol: 's', toBaseFactor: 1 },
      { id: 'minutes', label: 'Minute', symbol: 'min', toBaseFactor: 60 },
      { id: 'hours', label: 'Hour', symbol: 'h', toBaseFactor: 3600 },
      { id: 'days', label: 'Day', symbol: 'd', toBaseFactor: 86400 },
      { id: 'weeks', label: 'Week', symbol: 'wk', toBaseFactor: 604800 },
    ],
  },
  {
    id: 'area',
    name: 'Area',
    baseUnitLabel: 'm²',
    units: [
      { id: 'mm2', label: 'Square Millimeter', symbol: 'mm²', toBaseFactor: 1e-6 },
      { id: 'cm2', label: 'Square Centimeter', symbol: 'cm²', toBaseFactor: 1e-4 },
      { id: 'm2', label: 'Square Meter', symbol: 'm²', toBaseFactor: 1 },
      { id: 'km2', label: 'Square Kilometer', symbol: 'km²', toBaseFactor: 1_000_000 },
      { id: 'hectare', label: 'Hectare', symbol: 'ha', toBaseFactor: 10_000 },
      { id: 'acre', label: 'Acre', symbol: 'ac', toBaseFactor: 4046.8564224 },
    ],
  },
  {
    id: 'volume',
    name: 'Volume',
    baseUnitLabel: 'L',
    units: [
      { id: 'mL', label: 'Milliliter', symbol: 'mL', toBaseFactor: 0.001 },
      { id: 'L', label: 'Liter', symbol: 'L', toBaseFactor: 1 },
      { id: 'm3', label: 'Cubic Meter', symbol: 'm³', toBaseFactor: 1000 },
      { id: 'gallon', label: 'US Gallon', symbol: 'gal', toBaseFactor: 3.785411784 },
    ],
  },
  {
    id: 'speed',
    name: 'Speed',
    baseUnitLabel: 'm/s',
    units: [
      { id: 'ms', label: 'Meters / sec', symbol: 'm/s', toBaseFactor: 1 },
      { id: 'kmh', label: 'Kilometers / hour', symbol: 'km/h', toBaseFactor: 1 / 3.6 },
      { id: 'mph', label: 'Miles / hour', symbol: 'mph', toBaseFactor: 0.44704 },
      { id: 'knots', label: 'Knots', symbol: 'kn', toBaseFactor: 1852 / 3600 },
    ],
  },
  {
    id: 'temperature',
    name: 'Temperature',
    baseUnitLabel: 'K',
    units: [
      { id: 'celsius', label: 'Celsius', symbol: '°C' },
      { id: 'fahrenheit', label: 'Fahrenheit', symbol: '°F' },
      { id: 'kelvin', label: 'Kelvin', symbol: 'K' },
    ],
  },
  {
    id: 'pressure',
    name: 'Pressure',
    baseUnitLabel: 'Pa',
    units: [
      { id: 'Pa', label: 'Pascal', symbol: 'Pa', toBaseFactor: 1 },
      { id: 'kPa', label: 'Kilopascal', symbol: 'kPa', toBaseFactor: 1000 },
      { id: 'bar', label: 'Bar', symbol: 'bar', toBaseFactor: 100_000 },
      { id: 'atm', label: 'Atmosphere', symbol: 'atm', toBaseFactor: 101_325 },
      { id: 'psi', label: 'PSI', symbol: 'psi', toBaseFactor: 6894.757293168 },
    ],
  },
  {
    id: 'energy',
    name: 'Energy',
    baseUnitLabel: 'J',
    units: [
      { id: 'joule', label: 'Joule', symbol: 'J', toBaseFactor: 1 },
      { id: 'kilojoule', label: 'Kilojoule', symbol: 'kJ', toBaseFactor: 1000 },
      { id: 'calorie', label: 'Calorie (th)', symbol: 'cal', toBaseFactor: 4.184 },
      { id: 'kWh', label: 'Kilowatt-hour', symbol: 'kWh', toBaseFactor: 3_600_000 },
    ],
  },
  {
    id: 'power',
    name: 'Power',
    baseUnitLabel: 'W',
    units: [
      { id: 'watt', label: 'Watt', symbol: 'W', toBaseFactor: 1 },
      { id: 'kilowatt', label: 'Kilowatt', symbol: 'kW', toBaseFactor: 1000 },
      { id: 'horsepower', label: 'Horsepower (mech)', symbol: 'hp', toBaseFactor: 745.6998715822702 },
    ],
  },
  {
    id: 'force',
    name: 'Force',
    baseUnitLabel: 'N',
    units: [
      { id: 'newton', label: 'Newton', symbol: 'N', toBaseFactor: 1 },
      { id: 'kilonewton', label: 'Kilonewton', symbol: 'kN', toBaseFactor: 1000 },
      { id: 'lbf', label: 'Pound-force', symbol: 'lbf', toBaseFactor: 4.4482216152605 },
    ],
  },
  {
    id: 'angle',
    name: 'Angle',
    baseUnitLabel: 'rad',
    units: [
      { id: 'deg', label: 'Degree', symbol: '°', toBaseFactor: Math.PI / 180 },
      { id: 'rad', label: 'Radian', symbol: 'rad', toBaseFactor: 1 },
      { id: 'grad', label: 'Gradian', symbol: 'grad', toBaseFactor: Math.PI / 200 },
      { id: 'arcmin', label: 'Arcminute', symbol: '′', toBaseFactor: Math.PI / 10800 },
      { id: 'rev', label: 'Revolution', symbol: 'rev', toBaseFactor: Math.PI * 2 },
    ],
  },
  {
    id: 'data',
    name: 'Data Storage',
    baseUnitLabel: 'byte',
    units: [
      { id: 'bit', label: 'Bit', symbol: 'bit', toBaseFactor: 0.125 },
      { id: 'byte', label: 'Byte', symbol: 'B', toBaseFactor: 1 },
      { id: 'KB', label: 'Kilobyte', symbol: 'KB', toBaseFactor: 1024 },
      { id: 'MB', label: 'Megabyte', symbol: 'MB', toBaseFactor: 1024 ** 2 },
      { id: 'GB', label: 'Gigabyte', symbol: 'GB', toBaseFactor: 1024 ** 3 },
      { id: 'TB', label: 'Terabyte', symbol: 'TB', toBaseFactor: 1024 ** 4 },
    ],
  },
] as const;

export type UnitConversionOutcome =
  | {
      ok: true;
      inputValue: number;
      outputValue: number;
      formattedInput: string;
      formattedOutput: string;
      fromUnit: UnitDefinition;
      toUnit: UnitDefinition;
      formula: string;
    }
  | { ok: false; error: string };

export function getUnitCategoryById(categoryId: UnitCategoryId): UnitCategory {
  return UNIT_CATEGORIES.find((c) => c.id === categoryId) ?? UNIT_CATEGORIES[0];
}

function convertTemperature(
  value: number,
  fromId: string,
  toId: string,
  precision: number
): UnitConversionOutcome {
  let kelvin: number;
  if (fromId === 'celsius') {
    kelvin = value + 273.15;
  } else if (fromId === 'fahrenheit') {
    kelvin = ((value - 32) * 5) / 9 + 273.15;
  } else {
    kelvin = value;
  }

  if (kelvin < -1e-9) {
    return {
      ok: false,
      error: 'Temperature cannot be below absolute zero (0 K / -273.15 °C / -459.67 °F).',
    };
  }

  const safeKelvin = Math.max(0, kelvin);
  let output: number;
  if (toId === 'celsius') {
    output = safeKelvin - 273.15;
  } else if (toId === 'fahrenheit') {
    output = ((safeKelvin - 273.15) * 9) / 5 + 32;
  } else {
    output = safeKelvin;
  }

  const category = getUnitCategoryById('temperature');
  const fromUnit = category.units.find((u) => u.id === fromId)!;
  const toUnit = category.units.find((u) => u.id === toId)!;

  let formula = `value (${fromUnit.symbol}) = value (${toUnit.symbol})`;
  if (fromId === 'celsius' && toId === 'fahrenheit') formula = '(°C × 9/5) + 32 = °F';
  else if (fromId === 'fahrenheit' && toId === 'celsius') formula = '(°F − 32) × 5/9 = °C';
  else if (fromId === 'celsius' && toId === 'kelvin') formula = '°C + 273.15 = K';
  else if (fromId === 'kelvin' && toId === 'celsius') formula = 'K − 273.15 = °C';
  else if (fromId === 'fahrenheit' && toId === 'kelvin') formula = '(°F − 32) × 5/9 + 273.15 = K';
  else if (fromId === 'kelvin' && toId === 'fahrenheit') formula = '(K − 273.15) × 9/5 + 32 = °F';

  return {
    ok: true,
    inputValue: value,
    outputValue: output,
    formattedInput: formatPhysicsNumber(value, precision),
    formattedOutput: formatPhysicsNumber(output, precision),
    fromUnit,
    toUnit,
    formula,
  };
}

export function convertUnitValue(
  categoryId: UnitCategoryId,
  rawValue: string,
  fromUnitId: string,
  toUnitId: string,
  precision = 8
): UnitConversionOutcome {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return { ok: false, error: 'Enter a value to convert.' };
  }
  const numeric = Number(trimmed);
  if (!Number.isFinite(numeric)) {
    return { ok: false, error: 'Enter a valid numeric value.' };
  }

  const category = getUnitCategoryById(categoryId);
  const fromUnit = category.units.find((u) => u.id === fromUnitId);
  const toUnit = category.units.find((u) => u.id === toUnitId);

  if (!fromUnit || !toUnit) {
    return { ok: false, error: 'Select valid source and destination units.' };
  }

  if (categoryId === 'temperature') {
    return convertTemperature(numeric, fromUnitId, toUnitId, precision);
  }

  const fromFactor = fromUnit.toBaseFactor ?? 1;
  const toFactor = toUnit.toBaseFactor ?? 1;
  const ratio = fromFactor / toFactor;
  const outputValue = numeric * ratio;

  const formula =
    fromUnitId === toUnitId
      ? `1 ${fromUnit.symbol} = 1 ${toUnit.symbol}`
      : `1 ${fromUnit.symbol} = ${formatPhysicsNumber(ratio, Math.min(precision, 8))} ${toUnit.symbol}`;

  return {
    ok: true,
    inputValue: numeric,
    outputValue,
    formattedInput: formatPhysicsNumber(numeric, precision),
    formattedOutput: formatPhysicsNumber(outputValue, precision),
    fromUnit,
    toUnit,
    formula,
  };
}
