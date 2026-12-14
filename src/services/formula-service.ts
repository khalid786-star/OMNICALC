import { getCategoryById, getModuleById, type ModuleId } from '../constants/catalog';
import {
  UNIFIED_FORMULAS,
  getFormulaDerivation,
  getFormulaSource,
  inferEducationLevelsForFormula,
  inferSectionsForFormula,
  type FormulaDifficulty,
  type FormulaEducationLevel,
  type FormulaEntry,
  type FormulaPrimarySection,
} from '../constants/formulas';

export type FormulaModuleFilter = 'all' | Exclude<ModuleId, 'formula-reference'>;
export type FormulaDifficultyFilter = 'all' | FormulaDifficulty;
export type FormulaSectionFilter = 'all' | FormulaPrimarySection;
export type FormulaEducationLevelFilter = 'all' | FormulaEducationLevel;

export interface FormulaQueryOptions {
  query?: string;
  moduleId?: FormulaModuleFilter;
  categoryId?: string | 'all';
  section?: FormulaSectionFilter;
  educationLevel?: FormulaEducationLevelFilter;
  subject?: string | 'all';
  topic?: string | 'all';
  difficulty?: FormulaDifficultyFilter;
}

export function getAllFormulas(): readonly FormulaEntry[] {
  return UNIFIED_FORMULAS;
}

export function getFormulaById(id: string | undefined): FormulaEntry | undefined {
  if (!id) return undefined;
  return UNIFIED_FORMULAS.find((f) => f.id === id);
}

export function getFormulasByCategory(categoryId: string): FormulaEntry[] {
  return UNIFIED_FORMULAS.filter((f) => f.categoryId === categoryId);
}

export function getAvailableSubjects(
  formulas: readonly FormulaEntry[],
  section: FormulaSectionFilter = 'all',
  educationLevel: FormulaEducationLevelFilter = 'all'
): string[] {
  const subjects = new Set<string>();
  for (const formula of formulas) {
    if (section !== 'all' && !inferSectionsForFormula(formula).includes(section)) {
      continue;
    }
    if (
      educationLevel !== 'all' &&
      !inferEducationLevelsForFormula(formula).includes(educationLevel)
    ) {
      continue;
    }
    subjects.add(formula.subject);
  }
  return Array.from(subjects).sort((a, b) => a.localeCompare(b));
}

export function getAvailableTopics(
  formulas: readonly FormulaEntry[],
  moduleId: FormulaModuleFilter = 'all',
  categoryId: string | 'all' = 'all',
  section: FormulaSectionFilter = 'all',
  educationLevel: FormulaEducationLevelFilter = 'all',
  subject: string | 'all' = 'all'
): string[] {
  const topics = new Set<string>();
  for (const formula of formulas) {
    if (moduleId !== 'all' && formula.moduleId !== moduleId) continue;
    if (categoryId !== 'all' && formula.categoryId !== categoryId) continue;
    if (section !== 'all' && !inferSectionsForFormula(formula).includes(section)) continue;
    if (
      educationLevel !== 'all' &&
      !inferEducationLevelsForFormula(formula).includes(educationLevel)
    ) {
      continue;
    }
    if (subject !== 'all' && formula.subject !== subject) continue;
    topics.add(formula.topic);
  }
  return Array.from(topics).sort((a, b) => a.localeCompare(b));
}

export function getRelatedFormulas(formula: FormulaEntry): FormulaEntry[] {
  return formula.relatedFormulaIds
    .map((id) => getFormulaById(id))
    .filter((entry): entry is FormulaEntry => Boolean(entry && entry.id !== formula.id));
}

export function searchAndFilterFormulas(
  formulas: readonly FormulaEntry[],
  options: FormulaQueryOptions
): FormulaEntry[] {
  const {
    query = '',
    moduleId = 'all',
    categoryId = 'all',
    section = 'all',
    educationLevel = 'all',
    subject = 'all',
    topic = 'all',
    difficulty = 'all',
  } = options;
  const normalized = query.trim().toLowerCase();

  return formulas.filter((formula) => {
    const sections = inferSectionsForFormula(formula);
    const levels = inferEducationLevelsForFormula(formula);

    if (moduleId !== 'all' && formula.moduleId !== moduleId) {
      return false;
    }
    if (categoryId !== 'all' && formula.categoryId !== categoryId) {
      return false;
    }
    if (section !== 'all' && !sections.includes(section)) {
      return false;
    }
    if (educationLevel !== 'all' && !levels.includes(educationLevel)) {
      return false;
    }
    if (subject !== 'all' && formula.subject !== subject) {
      return false;
    }
    if (topic !== 'all' && formula.topic !== topic) {
      return false;
    }
    if (difficulty !== 'all' && formula.difficulty !== difficulty) {
      return false;
    }
    if (!normalized) {
      return true;
    }

    const cat = getCategoryById(formula.categoryId);
    const mod = getModuleById(formula.moduleId);

    const variableText = formula.variables
      .map((v) => `${v.symbol} ${v.name} ${v.description}`)
      .join(' ');

    const haystack = [
      formula.name,
      formula.expression,
      formula.subject,
      formula.topic,
      formula.difficulty,
      formula.explanation,
      formula.units,
      formula.notes,
      getFormulaDerivation(formula),
      getFormulaSource(formula),
      ...sections,
      ...levels,
      ...(formula.subcategories ?? []),
      ...formula.keywords,
      ...formula.symbols,
      variableText,
      cat?.name ?? '',
      mod?.title ?? '',
      mod?.shortTitle ?? '',
    ]
      .join(' ')
      .toLowerCase();

    if (haystack.includes(normalized)) {
      return true;
    }

    if (/[=+\-*/^]/.test(normalized)) {
      const stripMathSpacing = (value: string) => value.replace(/[\s·]+/g, '');
      const compactQuery = stripMathSpacing(normalized);
      if (compactQuery.length > 0 && stripMathSpacing(haystack).includes(compactQuery)) {
        return true;
      }
    }

    return false;
  });
}
