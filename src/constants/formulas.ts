import { CS_STATS_EVERYDAY_FORMULAS } from './formulas/cs-stats-everyday-formulas';
import { DAILY_MATH_SCHOOL_FORMULAS } from './formulas/daily-math-school-formulas';
import { ENGINEERING_MODULE_FORMULAS } from './formulas/engineering-formulas';
import { MATH_APPLIED_MODULE_FORMULAS } from './formulas/math-applied-formulas';
import { SCIENCE_DIPLOMA_BTECH_FORMULAS } from './formulas/science-diploma-btech-formulas';
import { SCIENTIFIC_MODULE_FORMULAS } from './formulas/scientific-formulas';
import type { FormulaEntry } from './formulas/types';

export type {
  FormulaDifficulty,
  FormulaEducationLevel,
  FormulaEntry,
  FormulaExample,
  FormulaPrimarySection,
  FormulaVariable,
} from './formulas/types';

export {
  BTECH_ENGINEERING_SUBJECTS,
  DEFAULT_MISSING_DERIVATION_LABEL,
  DEFAULT_MISSING_SOURCE_LABEL,
  DIPLOMA_BRANCH_SUBJECTS,
  EDUCATION_LEVEL_CATEGORIES,
  PRIMARY_FORMULA_SECTIONS,
  getFormulaDerivation,
  getFormulaSource,
  inferEducationLevelsForFormula,
  inferSectionsForFormula,
  isCalculatorImplementedForFormula,
} from './formulas/taxonomy';

export const UNIFIED_FORMULAS: readonly FormulaEntry[] = [
  ...SCIENTIFIC_MODULE_FORMULAS,
  ...ENGINEERING_MODULE_FORMULAS,
  ...MATH_APPLIED_MODULE_FORMULAS,
  ...DAILY_MATH_SCHOOL_FORMULAS,
  ...SCIENCE_DIPLOMA_BTECH_FORMULAS,
  ...CS_STATS_EVERYDAY_FORMULAS,
] as const;
