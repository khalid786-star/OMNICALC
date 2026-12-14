import type { ModuleId } from '../catalog';

export type FormulaDifficulty = 'Basic' | 'Intermediate' | 'Advanced';

export type FormulaPrimarySection =
  | 'Daily Life Mathematics'
  | 'School Mathematics (Classes 6–10)'
  | 'Intermediate Mathematics (Classes 11–12)'
  | 'School & Intermediate Physics'
  | 'School & Intermediate Chemistry'
  | 'Diploma Engineering Formulas'
  | 'B.Tech & College Engineering'
  | 'Computer Science & IT Formulas'
  | 'Statistics & Data Analytics'
  | 'Everyday Health, Finance & Measurements';

export type FormulaEducationLevel =
  | 'Daily Life Formulas'
  | 'School Formulas'
  | 'Intermediate Formulas'
  | 'Diploma Formulas'
  | 'B.Tech & Higher Education'
  | 'Advanced & Professional';

export interface FormulaVariable {
  symbol: string;
  name: string;
  unit?: string;
  description: string;
}

export interface FormulaExample {
  problem: string;
  substitution: string;
  answer: string;
}

export interface FormulaEntry {
  id: string;
  name: string;
  expression: string;
  moduleId: Exclude<ModuleId, 'formula-reference'>;
  subject: string;
  categoryId: string;
  topic: string;
  difficulty: FormulaDifficulty;
  sections?: readonly FormulaPrimarySection[];
  educationLevels?: readonly FormulaEducationLevel[];
  subcategories?: readonly string[];
  explanation: string;
  variables: FormulaVariable[];
  units: string;
  example: FormulaExample;
  notes: string;
  derivation?: string;
  source?: string;
  calculatorImplemented?: boolean;
  relatedFormulaIds: string[];
  keywords: string[];
  symbols: string[];
}
