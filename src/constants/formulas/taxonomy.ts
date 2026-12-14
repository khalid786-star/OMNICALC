import type {
  FormulaEducationLevel,
  FormulaEntry,
  FormulaPrimarySection,
} from './types';

export const PRIMARY_FORMULA_SECTIONS: readonly FormulaPrimarySection[] = [
  'Daily Life Mathematics',
  'School Mathematics (Classes 6–10)',
  'Intermediate Mathematics (Classes 11–12)',
  'School & Intermediate Physics',
  'School & Intermediate Chemistry',
  'Diploma Engineering Formulas',
  'B.Tech & College Engineering',
  'Computer Science & IT Formulas',
  'Statistics & Data Analytics',
  'Everyday Health, Finance & Measurements',
] as const;

export const EDUCATION_LEVEL_CATEGORIES: readonly FormulaEducationLevel[] = [
  'Daily Life Formulas',
  'School Formulas',
  'Intermediate Formulas',
  'Diploma Formulas',
  'B.Tech & Higher Education',
  'Advanced & Professional',
] as const;

export const DIPLOMA_BRANCH_SUBJECTS: readonly string[] = [
  'Engineering Mathematics',
  'Applied Physics',
  'Applied Chemistry',
  'Basic Electrical Engineering',
  'Electronics',
  'Mechanical Engineering',
  'Civil Engineering',
  'Computer Science Engineering',
  'Programming',
  'Engineering Drawing',
] as const;

export const BTECH_ENGINEERING_SUBJECTS: readonly string[] = [
  'Engineering Mathematics I',
  'Engineering Mathematics II',
  'Engineering Mathematics III',
  'Engineering Mathematics IV',
  'Linear Algebra',
  'Advanced Calculus',
  'Probability and Statistics',
  'Numerical Methods',
  'Engineering Mechanics',
  'Thermodynamics',
  'Fluid Mechanics',
  'Electrical Machines',
  'Circuit Theory',
  'Control Systems',
  'Signals and Systems',
  'Digital Electronics',
  'Computer Organization',
  'Data Structures and Algorithms',
  'Database Management Systems',
  'Computer Networks',
  'Operating Systems',
  'Artificial Intelligence',
  'Machine Learning',
  'Software Engineering',
] as const;

export const DEFAULT_MISSING_DERIVATION_LABEL = 'Derivation not yet provided.';
export const DEFAULT_MISSING_SOURCE_LABEL = 'Reference source not yet provided.';

const CROSS_SECTION_OVERRIDES: Partial<Record<string, readonly FormulaPrimarySection[]>> = {
  'frm-basic-arithmetic-ops': ['Daily Life Mathematics', 'School Mathematics (Classes 6–10)'],
  'frm-basic-squares-roots': ['Daily Life Mathematics', 'School Mathematics (Classes 6–10)'],
  'frm-basic-percentage-of': [
    'Daily Life Mathematics',
    'School Mathematics (Classes 6–10)',
    'Everyday Health, Finance & Measurements',
  ],
  'frm-basic-unit-rate': [
    'Daily Life Mathematics',
    'School Mathematics (Classes 6–10)',
    'Everyday Health, Finance & Measurements',
  ],
  'frm-basic-percentage-change': [
    'Daily Life Mathematics',
    'School Mathematics (Classes 6–10)',
    'Statistics & Data Analytics',
  ],
  'frm-basic-proportion': ['Daily Life Mathematics', 'School Mathematics (Classes 6–10)'],
  'frm-basic-reverse-pct': ['Daily Life Mathematics', 'Everyday Health, Finance & Measurements'],
  'frm-basic-successive-pct': ['Daily Life Mathematics', 'Everyday Health, Finance & Measurements'],
  'frm-sci-pythagorean-trig': [
    'Intermediate Mathematics (Classes 11–12)',
    'School Mathematics (Classes 6–10)',
    'Diploma Engineering Formulas',
  ],
  'frm-sci-exponent-laws': ['School Mathematics (Classes 6–10)', 'Intermediate Mathematics (Classes 11–12)'],
  'frm-sci-log-laws': ['Intermediate Mathematics (Classes 11–12)', 'Diploma Engineering Formulas'],
  'frm-sci-log-change-base': ['Intermediate Mathematics (Classes 11–12)', 'Computer Science & IT Formulas'],
  'frm-sci-exp-growth': ['Intermediate Mathematics (Classes 11–12)', 'B.Tech & College Engineering'],
  'frm-sci-double-angle-sin': ['Intermediate Mathematics (Classes 11–12)', 'Diploma Engineering Formulas'],
  'frm-sci-stirling-approx': ['B.Tech & College Engineering', 'Computer Science & IT Formulas'],
  'frm-num-positional-notation': ['Computer Science & IT Formulas', 'Diploma Engineering Formulas'],
  'frm-num-hex-nibble': ['Computer Science & IT Formulas', 'Diploma Engineering Formulas'],
  'frm-num-octal-triplet': ['Computer Science & IT Formulas', 'Diploma Engineering Formulas'],
  'frm-num-fractional-radix': ['Computer Science & IT Formulas', 'B.Tech & College Engineering'],
  'frm-num-twos-complement': ['Computer Science & IT Formulas', 'B.Tech & College Engineering'],
  'frm-num-ones-vs-twos': ['Computer Science & IT Formulas', 'B.Tech & College Engineering'],
  'frm-spec-arithmetic-mean': [
    'Daily Life Mathematics',
    'School Mathematics (Classes 6–10)',
    'Statistics & Data Analytics',
  ],
  'frm-spec-pct-difference': ['Daily Life Mathematics', 'Statistics & Data Analytics'],
  'frm-spec-weighted-mean': ['Statistics & Data Analytics', 'School Mathematics (Classes 6–10)'],
  'frm-spec-ratio-divide': ['Daily Life Mathematics', 'School Mathematics (Classes 6–10)'],
  'frm-spec-hcf-lcm': ['School Mathematics (Classes 6–10)'],
  'frm-spec-divisor-count': ['Intermediate Mathematics (Classes 11–12)', 'Computer Science & IT Formulas'],
  'frm-phys-ohms-law': ['School & Intermediate Physics', 'Diploma Engineering Formulas'],
  'frm-phys-electric-power': [
    'School & Intermediate Physics',
    'Diploma Engineering Formulas',
    'Everyday Health, Finance & Measurements',
  ],
  'frm-phys-newton-second': ['School & Intermediate Physics', 'Diploma Engineering Formulas'],
  'frm-phys-kinetic-energy': ['School & Intermediate Physics', 'Diploma Engineering Formulas'],
  'frm-phys-potential-energy': ['School & Intermediate Physics', 'Diploma Engineering Formulas'],
  'frm-phys-specific-heat': ['School & Intermediate Physics', 'Diploma Engineering Formulas'],
  'frm-phys-wave-speed': ['School & Intermediate Physics', 'Diploma Engineering Formulas'],
  'frm-phys-thin-lens': ['School & Intermediate Physics', 'Diploma Engineering Formulas'],
  'frm-phys-hydrostatic-pressure': ['School & Intermediate Physics', 'B.Tech & College Engineering'],
  'frm-phys-gravitation': ['School & Intermediate Physics'],
  'frm-phys-snells-law': ['School & Intermediate Physics'],
  'frm-phys-momentum': ['School & Intermediate Physics', 'Diploma Engineering Formulas'],
  'frm-phys-work-power': ['School & Intermediate Physics', 'Diploma Engineering Formulas'],
  'frm-eng-axial-stress': ['Diploma Engineering Formulas', 'B.Tech & College Engineering'],
  'frm-eng-efficiency': ['Diploma Engineering Formulas', 'School & Intermediate Physics'],
  'frm-eng-torque': ['Diploma Engineering Formulas', 'B.Tech & College Engineering'],
  'frm-eng-parallel-resistors': ['Diploma Engineering Formulas', 'School & Intermediate Physics'],
  'frm-eng-hookes-law': ['Diploma Engineering Formulas', 'B.Tech & College Engineering'],
  'frm-eng-reynolds': ['B.Tech & College Engineering'],
  'frm-eng-cpu-time': ['Computer Science & IT Formulas', 'B.Tech & College Engineering'],
  'frm-eng-density': ['School & Intermediate Physics', 'Diploma Engineering Formulas'],
  'frm-mot-avg-speed': [
    'Daily Life Mathematics',
    'School & Intermediate Physics',
    'Everyday Health, Finance & Measurements',
  ],
  'frm-mot-suvat-velocity': ['School & Intermediate Physics', 'Diploma Engineering Formulas'],
  'frm-mot-suvat-displacement': ['School & Intermediate Physics', 'Diploma Engineering Formulas'],
  'frm-mot-suvat-timeless': ['School & Intermediate Physics', 'Diploma Engineering Formulas'],
  'frm-mot-centripetal': ['School & Intermediate Physics', 'B.Tech & College Engineering'],
  'frm-mot-projectile-range': ['School & Intermediate Physics', 'B.Tech & College Engineering'],
  'frm-unit-kelvin': [
    'Everyday Health, Finance & Measurements',
    'School & Intermediate Physics',
    'School & Intermediate Chemistry',
  ],
  'frm-unit-fahrenheit': ['Everyday Health, Finance & Measurements', 'Daily Life Mathematics'],
  'frm-unit-pressure-atm': ['Everyday Health, Finance & Measurements', 'School & Intermediate Chemistry'],
  'frm-unit-deg-rad': ['Intermediate Mathematics (Classes 11–12)', 'Everyday Health, Finance & Measurements'],
  'frm-unit-kwh-joule': ['Everyday Health, Finance & Measurements', 'School & Intermediate Physics'],
  'frm-unit-binary-data-iec': ['Computer Science & IT Formulas', 'Everyday Health, Finance & Measurements'],
  'frm-chem-molar-mass': ['School & Intermediate Chemistry', 'Diploma Engineering Formulas'],
  'frm-chem-molarity': ['School & Intermediate Chemistry', 'Diploma Engineering Formulas'],
  'frm-chem-dilution': ['School & Intermediate Chemistry', 'Diploma Engineering Formulas'],
  'frm-chem-ideal-gas': ['School & Intermediate Chemistry', 'B.Tech & College Engineering'],
  'frm-chem-ph': ['School & Intermediate Chemistry', 'Diploma Engineering Formulas'],
  'frm-chem-henderson-hasselbalch': ['School & Intermediate Chemistry', 'B.Tech & College Engineering'],
  'frm-adv-linear-equation': ['School Mathematics (Classes 6–10)', 'Intermediate Mathematics (Classes 11–12)'],
  'frm-adv-ap-nth': ['School Mathematics (Classes 6–10)', 'Intermediate Mathematics (Classes 11–12)'],
  'frm-adv-quadratic': ['School Mathematics (Classes 6–10)', 'Intermediate Mathematics (Classes 11–12)'],
  'frm-adv-gp-sum': ['Intermediate Mathematics (Classes 11–12)', 'Diploma Engineering Formulas'],
  'frm-adv-matrix-det2': [
    'Intermediate Mathematics (Classes 11–12)',
    'Diploma Engineering Formulas',
    'B.Tech & College Engineering',
  ],
  'frm-adv-power-rule-calc': [
    'Intermediate Mathematics (Classes 11–12)',
    'Diploma Engineering Formulas',
    'B.Tech & College Engineering',
  ],
  'frm-geo-basic-areas': ['School Mathematics (Classes 6–10)', 'Everyday Health, Finance & Measurements'],
  'frm-geo-cuboid-volume': ['School Mathematics (Classes 6–10)', 'Everyday Health, Finance & Measurements'],
  'frm-geo-circle': ['School Mathematics (Classes 6–10)'],
  'frm-geo-pythagoras': ['School Mathematics (Classes 6–10)', 'Intermediate Mathematics (Classes 11–12)'],
  'frm-geo-heron': ['School Mathematics (Classes 6–10)'],
  'frm-geo-cylinder': ['School Mathematics (Classes 6–10)', 'Everyday Health, Finance & Measurements'],
  'frm-geo-sphere': ['School Mathematics (Classes 6–10)'],
  'frm-geo-law-cosines': ['Intermediate Mathematics (Classes 11–12)', 'Diploma Engineering Formulas'],
  'frm-hlth-bmi': ['Daily Life Mathematics', 'Everyday Health, Finance & Measurements'],
  'frm-hlth-whtr': ['Everyday Health, Finance & Measurements'],
  'frm-hlth-bmr': ['Everyday Health, Finance & Measurements'],
  'frm-hlth-tdee': ['Everyday Health, Finance & Measurements'],
  'frm-hlth-pace': ['Everyday Health, Finance & Measurements'],
  'frm-hlth-navy-bf': ['Everyday Health, Finance & Measurements'],
  'frm-fin-simple-interest': [
    'Daily Life Mathematics',
    'School Mathematics (Classes 6–10)',
    'Everyday Health, Finance & Measurements',
  ],
  'frm-fin-discount-margin': ['Daily Life Mathematics', 'Everyday Health, Finance & Measurements'],
  'frm-fin-compound-interest': [
    'Daily Life Mathematics',
    'School Mathematics (Classes 6–10)',
    'Everyday Health, Finance & Measurements',
  ],
  'frm-fin-gst-extract': ['Daily Life Mathematics', 'Everyday Health, Finance & Measurements'],
  'frm-fin-emi': ['Daily Life Mathematics', 'Everyday Health, Finance & Measurements'],
  'frm-fin-sip': ['Everyday Health, Finance & Measurements'],
  'frm-stat-mean-range': ['Daily Life Mathematics', 'School Mathematics (Classes 6–10)', 'Statistics & Data Analytics'],
  'frm-stat-iqr': ['Statistics & Data Analytics', 'Intermediate Mathematics (Classes 11–12)'],
  'frm-stat-basic-prob': ['School Mathematics (Classes 6–10)', 'Statistics & Data Analytics'],
  'frm-stat-sample-variance': ['Statistics & Data Analytics', 'B.Tech & College Engineering'],
  'frm-stat-combinations': ['Intermediate Mathematics (Classes 11–12)', 'Statistics & Data Analytics'],
  'frm-stat-zscore': ['Statistics & Data Analytics', 'B.Tech & College Engineering'],
  'frm-stat-conditional-prob': ['Intermediate Mathematics (Classes 11–12)', 'Statistics & Data Analytics'],
  'frm-stat-binomial': ['Intermediate Mathematics (Classes 11–12)', 'Statistics & Data Analytics'],
};

const CROSS_LEVEL_OVERRIDES: Partial<Record<string, readonly FormulaEducationLevel[]>> = {
  'frm-basic-arithmetic-ops': ['Daily Life Formulas', 'School Formulas'],
  'frm-basic-squares-roots': ['Daily Life Formulas', 'School Formulas'],
  'frm-basic-percentage-of': ['Daily Life Formulas', 'School Formulas'],
  'frm-basic-unit-rate': ['Daily Life Formulas', 'School Formulas'],
  'frm-basic-percentage-change': ['Daily Life Formulas', 'School Formulas'],
  'frm-basic-proportion': ['Daily Life Formulas', 'School Formulas'],
  'frm-basic-reverse-pct': ['Daily Life Formulas', 'Advanced & Professional'],
  'frm-basic-successive-pct': ['Daily Life Formulas', 'School Formulas'],
  'frm-fin-simple-interest': ['Daily Life Formulas', 'School Formulas'],
  'frm-fin-compound-interest': ['Daily Life Formulas', 'School Formulas'],
  'frm-fin-discount-margin': ['Daily Life Formulas', 'School Formulas'],
  'frm-fin-emi': ['Daily Life Formulas', 'Advanced & Professional'],
  'frm-hlth-bmi': ['Daily Life Formulas', 'School Formulas'],
  'frm-phys-ohms-law': ['School Formulas', 'Intermediate Formulas', 'Diploma Formulas'],
  'frm-phys-newton-second': ['School Formulas', 'Intermediate Formulas', 'Diploma Formulas'],
  'frm-phys-electric-power': ['School Formulas', 'Intermediate Formulas', 'Diploma Formulas'],
  'frm-eng-axial-stress': ['Diploma Formulas', 'B.Tech & Higher Education'],
  'frm-eng-reynolds': ['B.Tech & Higher Education', 'Advanced & Professional'],
  'frm-eng-cpu-time': ['Diploma Formulas', 'B.Tech & Higher Education'],
  'frm-adv-matrix-det2': ['Intermediate Formulas', 'Diploma Formulas', 'B.Tech & Higher Education'],
  'frm-adv-power-rule-calc': ['Intermediate Formulas', 'Diploma Formulas', 'B.Tech & Higher Education'],
};

export function inferSectionsForFormula(formula: FormulaEntry): readonly FormulaPrimarySection[] {
  if (formula.sections && formula.sections.length > 0) {
    return formula.sections;
  }
  const overridden = CROSS_SECTION_OVERRIDES[formula.id];
  if (overridden) return overridden;

  switch (formula.categoryId) {
    case 'cat-1-basic-calculator':
    case 'cat-15-special-calculators':
      return ['Daily Life Mathematics', 'School Mathematics (Classes 6–10)'];
    case 'cat-2-scientific-calculator':
    case 'cat-3-advanced-mathematics':
      return ['Intermediate Mathematics (Classes 11–12)'];
    case 'cat-4-geometry':
      return ['School Mathematics (Classes 6–10)'];
    case 'cat-5-physics':
    case 'cat-9-speed-and-motion':
      return ['School & Intermediate Physics'];
    case 'cat-16-chemistry':
      return ['School & Intermediate Chemistry'];
    case 'cat-6-engineering':
      return ['Diploma Engineering Formulas', 'B.Tech & College Engineering'];
    case 'cat-13-number-system':
      return ['Computer Science & IT Formulas', 'Diploma Engineering Formulas'];
    case 'cat-12-statistics':
      return ['Statistics & Data Analytics'];
    case 'cat-8-health-calculator':
    case 'cat-10-unit-converter':
    case 'cat-11-financial-calculator':
    case 'cat-14-date-and-time':
      return ['Everyday Health, Finance & Measurements'];
    case 'cat-7-diploma-calculator':
      return ['Daily Life Mathematics', 'Diploma Engineering Formulas'];
    default:
      return ['Everyday Health, Finance & Measurements'];
  }
}

export function inferEducationLevelsForFormula(
  formula: FormulaEntry
): readonly FormulaEducationLevel[] {
  if (formula.educationLevels && formula.educationLevels.length > 0) {
    return formula.educationLevels;
  }
  const overridden = CROSS_LEVEL_OVERRIDES[formula.id];
  if (overridden) return overridden;

  const levels = new Set<FormulaEducationLevel>();
  const sections = inferSectionsForFormula(formula);

  for (const sec of sections) {
    if (sec === 'Daily Life Mathematics' || sec === 'Everyday Health, Finance & Measurements') {
      levels.add('Daily Life Formulas');
    }
    if (sec === 'School Mathematics (Classes 6–10)') {
      levels.add('School Formulas');
    }
    if (
      sec === 'Intermediate Mathematics (Classes 11–12)' ||
      sec === 'School & Intermediate Physics' ||
      sec === 'School & Intermediate Chemistry'
    ) {
      if (formula.difficulty === 'Basic') levels.add('School Formulas');
      levels.add('Intermediate Formulas');
    }
    if (sec === 'Diploma Engineering Formulas') {
      levels.add('Diploma Formulas');
    }
    if (sec === 'B.Tech & College Engineering') {
      levels.add('B.Tech & Higher Education');
    }
    if (sec === 'Computer Science & IT Formulas' || sec === 'Statistics & Data Analytics') {
      if (formula.difficulty === 'Basic') levels.add('School Formulas');
      if (formula.difficulty === 'Intermediate') levels.add('Diploma Formulas');
      levels.add('B.Tech & Higher Education');
    }
  }

  if (formula.difficulty === 'Advanced') {
    levels.add('Advanced & Professional');
  }

  if (levels.size === 0) {
    levels.add('School Formulas');
  }

  return Array.from(levels);
}

export function getFormulaDerivation(formula: FormulaEntry): string {
  return formula.derivation?.trim() ? formula.derivation : DEFAULT_MISSING_DERIVATION_LABEL;
}

export function getFormulaSource(formula: FormulaEntry): string {
  return formula.source?.trim() ? formula.source : DEFAULT_MISSING_SOURCE_LABEL;
}

export function isCalculatorImplementedForFormula(formula: FormulaEntry): boolean {
  return formula.calculatorImplemented !== false;
}
