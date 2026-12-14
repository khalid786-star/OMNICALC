import type { ModuleAccentKey } from '@/constants/theme';

export const APP_BRAND = {
  name: 'OMNICALC',
  tagline: 'Calculate Everything',
  phase: 'Complete Offline Workspace',
} as const;

export type ModuleId =
  | 'scientific-calculator'
  | 'engineering-sciences'
  | 'advanced-mathematics'
  | 'formula-reference';

export type CategoryIconName =
  | 'Calculator'
  | 'Sigma'
  | 'Binary'
  | 'Sparkles'
  | 'Atom'
  | 'Wrench'
  | 'Gauge'
  | 'ArrowLeftRight'
  | 'FlaskConical'
  | 'FunctionSquare'
  | 'Triangle'
  | 'GraduationCap'
  | 'HeartPulse'
  | 'Landmark'
  | 'BarChart3'
  | 'CalendarClock';

export interface MainModule {
  id: ModuleId;
  order: 1 | 2 | 3 | 4;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  accentKey: ModuleAccentKey;
  iconName: 'Cpu' | 'Cog' | 'Sigma' | 'BookOpen';
  isFormulaLibrary?: boolean;
}

export interface CalculatorCategory {
  id: string;
  number: number;
  name: string;
  moduleId: ModuleId;
  description: string;
  formulaTopics: string[];
  keywords: string[];
  iconName: CategoryIconName;
  quickAccess?: boolean;
}

export const MAIN_MODULES: readonly MainModule[] = [
  {
    id: 'scientific-calculator',
    order: 1,
    title: 'Scientific Calculator',
    shortTitle: 'Scientific',
    subtitle: 'Basic & advanced calculations',
    description: 'Basic & advanced calculations',
    accentKey: 'scientific',
    iconName: 'Cpu',
  },
  {
    id: 'engineering-sciences',
    order: 2,
    title: 'Engineering & Applied Sciences',
    shortTitle: 'Engineering',
    subtitle: 'Physics, engineering & chemistry',
    description: 'Physics, engineering & chemistry',
    accentKey: 'engineering',
    iconName: 'Cog',
  },
  {
    id: 'advanced-mathematics',
    order: 3,
    title: 'Advanced Mathematics',
    shortTitle: 'Adv. Math',
    subtitle: 'Algebra, calculus & geometry',
    description: 'Algebra, calculus & geometry',
    accentKey: 'math',
    iconName: 'Sigma',
  },
  {
    id: 'formula-reference',
    order: 4,
    title: 'Formula Reference',
    shortTitle: 'Formulas',
    subtitle: 'Essential formulas & examples',
    description: 'Essential formulas & examples',
    accentKey: 'formulas',
    iconName: 'BookOpen',
    isFormulaLibrary: true,
  },
] as const;

export const CALCULATOR_CATEGORIES: readonly CalculatorCategory[] = [
  {
    id: 'cat-1-basic-calculator',
    number: 1,
    name: 'Basic Calculator',
    moduleId: 'scientific-calculator',
    description: 'Standard arithmetic & percentages',
    formulaTopics: ['Order of operations (PEMDAS)', 'Percentage & ratio rules', 'Fraction-decimal identities'],
    keywords: ['arithmetic', 'add', 'subtract', 'multiply', 'divide', 'percent', 'basic'],
    iconName: 'Calculator',
    quickAccess: true,
  },
  {
    id: 'cat-2-scientific-calculator',
    number: 2,
    name: 'Scientific Calculator',
    moduleId: 'scientific-calculator',
    description: 'Trigonometry, logs & powers',
    formulaTopics: ['Trigonometric identities', 'Logarithm laws', 'Exponent & root rules'],
    keywords: ['sin', 'cos', 'tan', 'log', 'ln', 'exponent', 'factorial', 'scientific', 'trig'],
    iconName: 'Sigma',
    quickAccess: true,
  },
  {
    id: 'cat-13-number-system',
    number: 13,
    name: 'Number System',
    moduleId: 'scientific-calculator',
    description: 'Binary, decimal & hexadecimal',
    formulaTopics: ['Base-N positional notation', "Two's complement rules", 'Bitwise truth tables'],
    keywords: ['binary', 'hex', 'octal', 'decimal', 'bitwise', 'base', 'ascii'],
    iconName: 'Binary',
  },
  {
    id: 'cat-15-special-calculators',
    number: 15,
    name: 'Special Calculators',
    moduleId: 'scientific-calculator',
    description: 'Useful mathematical tools',
    formulaTopics: ['Euclidean GCD/LCM', 'Modular arithmetic', 'Prime factorization properties'],
    keywords: ['special', 'prime', 'gcd', 'lcm', 'modulo', 'utility'],
    iconName: 'Sparkles',
  },
  {
    id: 'cat-5-physics',
    number: 5,
    name: 'Physics',
    moduleId: 'engineering-sciences',
    description: 'Motion, force & energy',
    formulaTopics: ["Newton's laws & gravitation", 'Heat, thermodynamics & waves', 'Electricity, magnetism & optics'],
    keywords: ['force', 'energy', 'power', 'gravitation', 'thermodynamics', 'heat', 'waves', 'sound', 'voltage', 'current', 'magnetism', 'optics', 'refraction', 'physics'],
    iconName: 'Atom',
  },
  {
    id: 'cat-6-engineering',
    number: 6,
    name: 'Engineering',
    moduleId: 'engineering-sciences',
    description: 'Electrical & mechanical calculations',
    formulaTopics: ['Electrical circuits & resistors', 'Torque, stress & efficiency', 'Civil estimation & CPU/network math'],
    keywords: ['stress', 'strain', 'beam', 'torque', 'circuit', 'resistor', 'civil', 'mechanical', 'electrical', 'electronics', 'computer', 'cpu', 'bandwidth'],
    iconName: 'Wrench',
  },
  {
    id: 'cat-9-speed-and-motion',
    number: 9,
    name: 'Speed & Motion',
    moduleId: 'engineering-sciences',
    description: 'Speed, velocity & acceleration',
    formulaTopics: ['SUVAT kinematic equations', 'Projectile range & apex', 'Centripetal acceleration'],
    keywords: ['velocity', 'acceleration', 'projectile', 'kinematics', 'speed', 'distance', 'motion'],
    iconName: 'Gauge',
  },
  {
    id: 'cat-10-unit-converter',
    number: 10,
    name: 'Unit Converter',
    moduleId: 'engineering-sciences',
    description: 'Convert units instantly',
    formulaTopics: ['SI base & derived prefixes', 'Temperature scale offsets', 'Pressure & energy factors'],
    keywords: ['convert', 'si', 'metric', 'imperial', 'length', 'mass', 'temperature', 'pressure', 'unit'],
    iconName: 'ArrowLeftRight',
    quickAccess: true,
  },
  {
    id: 'cat-16-chemistry',
    number: 16,
    name: 'Chemistry',
    moduleId: 'engineering-sciences',
    description: 'Atoms, moles & reactions',
    formulaTopics: ['Ideal gas law (PV = nRT)', 'Molarity & C1V1 = C2V2', 'pH, pOH & Henderson-Hasselbalch'],
    keywords: ['molarity', 'mole', 'ph', 'gas', 'dilution', 'stoichiometry', 'chemistry'],
    iconName: 'FlaskConical',
  },
  {
    id: 'cat-3-advanced-mathematics',
    number: 3,
    name: 'Advanced Mathematics',
    moduleId: 'advanced-mathematics',
    description: 'Equations, matrices & series',
    formulaTopics: ['Matrix determinant & inverse', 'Quadratic & polynomial roots', 'Derivative & integral tables'],
    keywords: ['matrix', 'vector', 'complex', 'calculus', 'integral', 'derivative', 'equation', 'algebra'],
    iconName: 'FunctionSquare',
  },
  {
    id: 'cat-4-geometry',
    number: 4,
    name: 'Geometry',
    moduleId: 'advanced-mathematics',
    description: 'Shapes, areas & volumes',
    formulaTopics: ['Area & volume formulas', 'Law of sines & cosines', 'Distance, slope & conic sections'],
    keywords: ['area', 'volume', 'triangle', 'circle', 'sphere', 'cylinder', 'perimeter', 'geometry'],
    iconName: 'Triangle',
  },
  {
    id: 'cat-7-diploma-calculator',
    number: 7,
    name: 'Diploma Calculator',
    moduleId: 'advanced-mathematics',
    description: 'Marks, SGPA & CGPA',
    formulaTopics: ['Weighted GPA & CGPA formula', 'Percentage-to-grade mapping', 'Attendance requirement formula'],
    keywords: ['gpa', 'cgpa', 'grade', 'credits', 'semester', 'diploma', 'marks'],
    iconName: 'GraduationCap',
  },
  {
    id: 'cat-8-health-calculator',
    number: 8,
    name: 'Health Calculator',
    moduleId: 'advanced-mathematics',
    description: 'Body measurements & health',
    formulaTopics: ['Body Mass Index (BMI)', 'Mifflin-St Jeor BMR', 'Karvonen heart rate reserve'],
    keywords: ['bmi', 'bmr', 'calories', 'heart', 'health', 'fitness'],
    iconName: 'HeartPulse',
  },
  {
    id: 'cat-11-financial-calculator',
    number: 11,
    name: 'Financial Calculator',
    moduleId: 'advanced-mathematics',
    description: 'Interest, EMI & finance',
    formulaTopics: ['Compound interest & APY', 'Amortized EMI formula', 'NPV, ROI & CAGR'],
    keywords: ['emi', 'loan', 'interest', 'compound', 'roi', 'cagr', 'tax', 'finance'],
    iconName: 'Landmark',
  },
  {
    id: 'cat-12-statistics',
    number: 12,
    name: 'Statistics',
    moduleId: 'advanced-mathematics',
    description: 'Data, probability & averages',
    formulaTopics: ['Sample & population variance', 'Permutations & combinations', 'Linear regression & correlation'],
    keywords: ['mean', 'median', 'variance', 'deviation', 'probability', 'regression', 'z-score', 'stats'],
    iconName: 'BarChart3',
  },
  {
    id: 'cat-14-date-and-time',
    number: 14,
    name: 'Date & Time',
    moduleId: 'advanced-mathematics',
    description: 'Dates, duration & age',
    formulaTopics: ['Calendar day-count rules', 'Leap year criteria', 'HMS time arithmetic'],
    keywords: ['date', 'time', 'duration', 'age', 'days', 'hours', 'timezone', 'calendar'],
    iconName: 'CalendarClock',
  },
] as const;

export function getModuleById(id: string | undefined): MainModule | undefined {
  return MAIN_MODULES.find((mod) => mod.id === id);
}

export function getCategoryById(id: string | undefined): CalculatorCategory | undefined {
  return CALCULATOR_CATEGORIES.find((cat) => cat.id === id);
}

export function getCategoriesForModule(moduleId: ModuleId): CalculatorCategory[] {
  if (moduleId === 'formula-reference') {
    return [...CALCULATOR_CATEGORIES].sort((a, b) => a.number - b.number);
  }
  return CALCULATOR_CATEGORIES.filter((cat) => cat.moduleId === moduleId);
}

export function getAllCategoriesSortedByNumber(): CalculatorCategory[] {
  return [...CALCULATOR_CATEGORIES].sort((a, b) => a.number - b.number);
}

export function formatCategoryNumber(num: number): string {
  return num.toString().padStart(2, '0');
}

export function searchCatalog(query: string): {
  modules: MainModule[];
  categories: CalculatorCategory[];
} {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return { modules: [], categories: [] };
  }

  const modules = MAIN_MODULES.filter(
    (mod) =>
      mod.title.toLowerCase().includes(normalized) ||
      mod.subtitle.toLowerCase().includes(normalized) ||
      mod.description.toLowerCase().includes(normalized)
  );

  const categories = CALCULATOR_CATEGORIES.filter(
    (cat) =>
      cat.name.toLowerCase().includes(normalized) ||
      String(cat.number) === normalized ||
      formatCategoryNumber(cat.number) === normalized ||
      cat.description.toLowerCase().includes(normalized) ||
      cat.keywords.some((kw) => kw.toLowerCase().includes(normalized)) ||
      cat.formulaTopics.some((topic) => topic.toLowerCase().includes(normalized))
  ).sort((a, b) => a.number - b.number);

  return { modules, categories };
}
