import {
  CALCULATOR_CATEGORIES,
  MAIN_MODULES,
  formatCategoryNumber,
  getCategoryById,
  getModuleById,
  type ModuleId,
} from '../constants/catalog';
import { UNIFIED_FORMULAS } from '../constants/formulas';
import { getAllChildSubmodules } from '../constants/hierarchy';
import {
  MODULE_ID_TO_ICON_NAME,
  getCategoryIconSpec,
  getModuleIconSpec,
  type OmniIconKind,
} from '../constants/icon-registry';

export type GlobalSearchResultKind = 'child' | 'formula' | 'category' | 'module';

export interface GlobalSearchResult {
  readonly key: string;
  readonly kind: GlobalSearchResultKind;
  readonly title: string;
  readonly breadcrumb: string;
  readonly badge: string;
  readonly iconKind: OmniIconKind;
  readonly score: number;
  readonly categoryId?: string;
  readonly pathname:
    | '/calculator/[categoryId]/[topicId]'
    | '/formula/[id]'
    | '/category/[id]'
    | '/module/[id]';
  readonly params: Record<string, string>;
}

function matchesAllTokens(tokens: string[], haystack: string): boolean {
  if (tokens.length < 2) return false;
  return tokens.every((tok) => haystack.includes(tok));
}

interface IndexedChildEntry {
  readonly result: GlobalSearchResult;
  readonly moduleId: ModuleId;
  readonly titleLower: string;
  readonly subLower: string;
  readonly bannerLower: string;
  readonly bannerCompact: string;
  readonly aliasesLower: readonly string[];
  readonly combined: string;
}

interface IndexedFormulaEntry {
  readonly result: GlobalSearchResult;
  readonly moduleId: ModuleId;
  readonly nameLower: string;
  readonly exprLower: string;
  readonly exprCompact: string;
  readonly topicLower: string;
  readonly subjectLower: string;
  readonly kwLower: readonly string[];
  readonly symLower: readonly string[];
  readonly combined: string;
}

interface IndexedCategoryEntry {
  readonly result: GlobalSearchResult;
  readonly moduleId: ModuleId;
  readonly nameLower: string;
  readonly numStr: string;
  readonly paddedNum: string;
  readonly descLower: string;
  readonly kwLower: readonly string[];
  readonly topicsLower: readonly string[];
  readonly combined: string;
}

interface IndexedModuleEntry {
  readonly result: GlobalSearchResult;
  readonly moduleId: ModuleId;
  readonly titleLower: string;
  readonly shortLower: string;
  readonly subtitleLower: string;
  readonly descLower: string;
}

interface GlobalSearchIndex {
  children: readonly IndexedChildEntry[];
  formulas: readonly IndexedFormulaEntry[];
  categories: readonly IndexedCategoryEntry[];
  modules: readonly IndexedModuleEntry[];
}

let cachedSearchIndex: GlobalSearchIndex | null = null;

function ensureSearchIndex(): GlobalSearchIndex {
  if (cachedSearchIndex) {
    return cachedSearchIndex;
  }

  const children: IndexedChildEntry[] = [];
  for (const child of getAllChildSubmodules()) {
    const cat = getCategoryById(child.categoryId);
    if (!cat) continue;
    const mod = getModuleById(cat.moduleId);
    const titleLower = child.title.toLowerCase();
    const subLower = child.subtitle.toLowerCase();
    const bannerLower = child.formulaBanner.toLowerCase();
    const aliasesLower = (child.aliases ?? []).map((a) => a.toLowerCase());
    children.push({
      moduleId: cat.moduleId,
      titleLower,
      subLower,
      bannerLower,
      bannerCompact: bannerLower.replace(/[\s·]+/g, ''),
      aliasesLower,
      combined: [
        titleLower,
        subLower,
        bannerLower,
        cat.name.toLowerCase(),
        mod?.title.toLowerCase() ?? '',
        'calculator',
        ...aliasesLower,
      ].join(' '),
      result: {
        key: `child:${child.categoryId}:${child.id}`,
        kind: 'child',
        title: child.title,
        breadcrumb: mod
          ? `${mod.shortTitle} → ${cat.name} → ${child.title}`
          : `${cat.name} → ${child.title}`,
        badge: 'Calculator',
        iconKind: child.iconKind,
        score: 0,
        categoryId: cat.id,
        pathname: '/calculator/[categoryId]/[topicId]',
        params: { categoryId: child.categoryId, topicId: child.id },
      },
    });
  }

  const formulas: IndexedFormulaEntry[] = [];
  for (const formula of UNIFIED_FORMULAS) {
    const cat = getCategoryById(formula.categoryId);
    const mod = getModuleById(formula.moduleId);
    const nameLower = formula.name.toLowerCase();
    const exprLower = formula.expression.toLowerCase();
    const topicLower = formula.topic.toLowerCase();
    const subjectLower = formula.subject.toLowerCase();
    const kwLower = formula.keywords.map((k) => k.toLowerCase());
    const symLower = formula.symbols.map((s) => s.toLowerCase());
    const catIcon = cat ? getCategoryIconSpec(cat.iconName).kind : 'module-formulas';
    const pathPrefix =
      mod && cat ? `${mod.shortTitle} → ${cat.name}` : cat ? cat.name : formula.subject;

    formulas.push({
      moduleId: formula.moduleId,
      nameLower,
      exprLower,
      exprCompact: exprLower.replace(/[\s·]+/g, ''),
      topicLower,
      subjectLower,
      kwLower,
      symLower,
      combined: [
        nameLower,
        exprLower,
        topicLower,
        subjectLower,
        cat?.name.toLowerCase() ?? '',
        'formula',
        ...kwLower,
      ].join(' '),
      result: {
        key: `formula:${formula.id}`,
        kind: 'formula',
        title: formula.name,
        breadcrumb: `${pathPrefix} • ${formula.expression}`,
        badge: 'Formula',
        iconKind: catIcon,
        score: 0,
        categoryId: formula.categoryId,
        pathname: '/formula/[id]',
        params: { id: formula.id },
      },
    });
  }

  const categories: IndexedCategoryEntry[] = [];
  for (const cat of CALCULATOR_CATEGORIES) {
    const mod = getModuleById(cat.moduleId);
    const nameLower = cat.name.toLowerCase();
    const descLower = cat.description.toLowerCase();
    const kwLower = cat.keywords.map((k) => k.toLowerCase());
    const topicsLower = cat.formulaTopics.map((t) => t.toLowerCase());
    categories.push({
      moduleId: cat.moduleId,
      nameLower,
      numStr: String(cat.number),
      paddedNum: formatCategoryNumber(cat.number),
      descLower,
      kwLower,
      topicsLower,
      combined: [nameLower, descLower, ...kwLower, ...topicsLower].join(' '),
      result: {
        key: `category:${cat.id}`,
        kind: 'category',
        title: cat.name,
        breadcrumb: mod
          ? `${mod.title} • #${formatCategoryNumber(cat.number)}`
          : `#${formatCategoryNumber(cat.number)}`,
        badge: 'Category',
        iconKind: getCategoryIconSpec(cat.iconName).kind,
        score: 0,
        categoryId: cat.id,
        pathname: '/category/[id]',
        params: { id: cat.id },
      },
    });
  }

  const modules: IndexedModuleEntry[] = MAIN_MODULES.map((mod) => ({
    moduleId: mod.id,
    titleLower: mod.title.toLowerCase(),
    shortLower: mod.shortTitle.toLowerCase(),
    subtitleLower: mod.subtitle.toLowerCase(),
    descLower: mod.description.toLowerCase(),
    result: {
      key: `module:${mod.id}`,
      kind: 'module',
      title: mod.title,
      breadcrumb: `Module 0${mod.order} • ${mod.subtitle}`,
      badge: 'Module',
      iconKind: getModuleIconSpec(MODULE_ID_TO_ICON_NAME[mod.id]).kind,
      score: 0,
      pathname: '/module/[id]',
      params: { id: mod.id },
    },
  }));

  cachedSearchIndex = { children, formulas, categories, modules };
  return cachedSearchIndex;
}

/**
 * Priority order (strictly favours most specific item first):
 * 1. Exact child-module title match (960)
 * 2. Exact calculator alias match on child module (910)
 * 3. Exact formula name match (860)
 * 4. Partial child-module title / alias / banner / multi-word match (600 - 780)
 * 5. Formula keywords, symbols & explanation match (460 - 610)
 * 6. Category match (300 - 430)
 * 7. Main module match (170 - 240)
 */
export function searchGlobalCatalog(
  rawQuery: string,
  limit = 24,
  moduleFilter: ModuleId | 'all' = 'all'
): GlobalSearchResult[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];

  const index = ensureSearchIndex();
  const tokens = q.split(/\s+/).filter(Boolean);
  const compactQ = q.replace(/[\s·]+/g, '');
  const candidates: GlobalSearchResult[] = [];
  const seenKeys = new Set<string>();

  const pushUnique = (base: GlobalSearchResult, score: number) => {
    if (seenKeys.has(base.key)) return;
    seenKeys.add(base.key);
    candidates.push({ ...base, score });
  };

  // 1, 2, 4: Child Modules / Dedicated Calculators
  for (const item of index.children) {
    if (
      moduleFilter !== 'all' &&
      moduleFilter !== 'formula-reference' &&
      item.moduleId !== moduleFilter
    ) {
      continue;
    }

    let score = 0;
    if (item.titleLower === q) {
      score = 960;
    } else if (item.aliasesLower.some((a) => a === q)) {
      score = 910;
    } else if (item.titleLower.startsWith(q)) {
      score = 780;
    } else if (item.aliasesLower.some((a) => a.startsWith(q))) {
      score = 740;
    } else if (item.titleLower.includes(q)) {
      score = 700;
    } else if (item.aliasesLower.some((a) => a.includes(q) || (q.length >= 3 && q.includes(a)))) {
      score = 665;
    } else if (
      item.subLower.includes(q) ||
      item.bannerLower.includes(q) ||
      (compactQ.length >= 3 && item.bannerCompact.includes(compactQ))
    ) {
      score = 620;
    } else if (matchesAllTokens(tokens, item.combined)) {
      score = 600;
    }

    if (score > 0) {
      pushUnique(item.result, score);
    }
  }

  // 3, 5: Unified Formulas
  for (const item of index.formulas) {
    if (
      moduleFilter !== 'all' &&
      moduleFilter !== 'formula-reference' &&
      item.moduleId !== moduleFilter
    ) {
      continue;
    }

    let score = 0;
    if (item.nameLower === q) {
      score = 860;
    } else if (item.nameLower.startsWith(q)) {
      score = 610;
    } else if (item.nameLower.includes(q)) {
      score = 570;
    } else if (item.kwLower.some((k) => k === q) || item.symLower.some((s) => s === q)) {
      score = 540;
    } else if (
      item.kwLower.some((k) => k.includes(q)) ||
      item.symLower.some((s) => s.includes(q)) ||
      item.exprLower.includes(q) ||
      (compactQ.length >= 3 && item.exprCompact.includes(compactQ)) ||
      item.topicLower.includes(q) ||
      item.subjectLower.includes(q)
    ) {
      score = 480;
    } else if (matchesAllTokens(tokens, item.combined)) {
      score = 460;
    }

    if (score > 0) {
      pushUnique(item.result, score);
    }
  }

  // 6: Categories
  for (const item of index.categories) {
    if (
      moduleFilter !== 'all' &&
      moduleFilter !== 'formula-reference' &&
      item.moduleId !== moduleFilter
    ) {
      continue;
    }

    let score = 0;
    if (item.nameLower === q || item.numStr === q || item.paddedNum === q) {
      score = 430;
    } else if (item.nameLower.includes(q)) {
      score = 390;
    } else if (
      item.kwLower.some((k) => k.includes(q)) ||
      item.topicsLower.some((t) => t.includes(q)) ||
      item.descLower.includes(q)
    ) {
      score = 320;
    } else if (matchesAllTokens(tokens, item.combined)) {
      score = 305;
    }

    if (score > 0) {
      pushUnique(item.result, score);
    }
  }

  // 7: Main Modules
  for (const item of index.modules) {
    if (moduleFilter !== 'all' && item.moduleId !== moduleFilter) {
      continue;
    }
    let score = 0;
    if (item.titleLower === q || item.shortLower === q) {
      score = 240;
    } else if (
      item.titleLower.includes(q) ||
      item.subtitleLower.includes(q) ||
      item.descLower.includes(q)
    ) {
      score = 180;
    }

    if (score > 0) {
      pushUnique(item.result, score);
    }
  }

  candidates.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.title.localeCompare(b.title);
  });

  return candidates.slice(0, limit);
}
