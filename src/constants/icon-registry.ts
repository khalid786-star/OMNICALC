import type { CategoryIconName, MainModule, ModuleId } from './catalog';

export type OmniIconKind =
  | 'module-scientific'
  | 'module-engineering'
  | 'module-math'
  | 'module-formulas'
  | 'basic-arithmetic'
  | 'scientific-trig'
  | 'binary-system'
  | 'special-prism'
  | 'physics-atom'
  | 'engineering-gear'
  | 'engineering-helmet'
  | 'speed-gauge'
  | 'unit-convert'
  | 'chemistry-flask'
  | 'math-function'
  | 'geometry-prism'
  | 'diploma-cap'
  | 'health-pulse'
  | 'finance-vault'
  | 'stats-chart'
  | 'datetime-chrono'
  | 'electric-bolt'
  | 'motion-orb'
  | 'force-vector'
  | 'energy-surge'
  | 'gravitation-orbit'
  | 'heat-flame'
  | 'waves-audio'
  | 'optics-ray'
  | 'matter-cube'
  | 'pressure-wave'
  | 'algebra-matrix'
  | 'log-curve'
  | 'triangle-angle'
  | 'dilution-drop'
  | 'molecule-hex'
  | 'finance-coin'
  | 'probability-dice'
  | 'calendar-day'
  | 'percentage-ratio'
  | 'nav-home'
  | 'nav-explore'
  | 'nav-history'
  | 'nav-settings'
  | 'nav-favourites'
  | 'nav-share-apk'
  | 'assistant-spark';

export interface OmniIconSpec {
  readonly kind: OmniIconKind;
  readonly energyColor: string;
  readonly glowColor: string;
  readonly facetLabel: string;
}

export const MODULE_ICON_REGISTRY: Record<MainModule['iconName'], OmniIconSpec> = {
  Cpu: {
    kind: 'module-scientific',
    energyColor: '#38BDF8',
    glowColor: '#087BFF',
    facetLabel: 'Scientific Calculator',
  },
  Cog: {
    kind: 'module-engineering',
    energyColor: '#C084FC',
    glowColor: '#6328E8',
    facetLabel: 'Engineering & Applied Sciences',
  },
  Sigma: {
    kind: 'module-math',
    energyColor: '#22D3EE',
    glowColor: '#059669',
    facetLabel: 'Advanced Mathematics',
  },
  BookOpen: {
    kind: 'module-formulas',
    energyColor: '#FCD34D',
    glowColor: '#F59E0B',
    facetLabel: 'Formula Reference',
  },
};

export const CATEGORY_ICON_REGISTRY: Record<CategoryIconName, OmniIconSpec> = {
  Calculator: {
    kind: 'basic-arithmetic',
    energyColor: '#38BDF8',
    glowColor: '#2563EB',
    facetLabel: 'Basic Calculator',
  },
  Sigma: {
    kind: 'scientific-trig',
    energyColor: '#22D3EE',
    glowColor: '#0284C7',
    facetLabel: 'Scientific Calculator',
  },
  Binary: {
    kind: 'binary-system',
    energyColor: '#38BDF8',
    glowColor: '#1D4ED8',
    facetLabel: 'Number System',
  },
  Sparkles: {
    kind: 'special-prism',
    energyColor: '#60A5FA',
    glowColor: '#4F46E5',
    facetLabel: 'Special Calculators',
  },
  Atom: {
    kind: 'physics-atom',
    energyColor: '#12D9FF',
    glowColor: '#087BFF',
    facetLabel: 'Physics',
  },
  Wrench: {
    kind: 'engineering-helmet',
    energyColor: '#FBBF24',
    glowColor: '#D97706',
    facetLabel: 'Engineering',
  },
  Gauge: {
    kind: 'speed-gauge',
    energyColor: '#FBBF24',
    glowColor: '#F97316',
    facetLabel: 'Speed & Motion',
  },
  ArrowLeftRight: {
    kind: 'unit-convert',
    energyColor: '#12D9FF',
    glowColor: '#0891B2',
    facetLabel: 'Unit Converter',
  },
  FlaskConical: {
    kind: 'chemistry-flask',
    energyColor: '#C084FC',
    glowColor: '#9333EA',
    facetLabel: 'Chemistry',
  },
  FunctionSquare: {
    kind: 'math-function',
    energyColor: '#60A5FA',
    glowColor: '#4F46E5',
    facetLabel: 'Advanced Mathematics',
  },
  Triangle: {
    kind: 'geometry-prism',
    energyColor: '#38BDF8',
    glowColor: '#0284C7',
    facetLabel: 'Geometry',
  },
  GraduationCap: {
    kind: 'diploma-cap',
    energyColor: '#60A5FA',
    glowColor: '#2563EB',
    facetLabel: 'Diploma Calculator',
  },
  HeartPulse: {
    kind: 'health-pulse',
    energyColor: '#38BDF8',
    glowColor: '#0EA5E9',
    facetLabel: 'Health Calculator',
  },
  Landmark: {
    kind: 'finance-vault',
    energyColor: '#22D3EE',
    glowColor: '#0284C7',
    facetLabel: 'Financial Calculator',
  },
  BarChart3: {
    kind: 'stats-chart',
    energyColor: '#60A5FA',
    glowColor: '#2563EB',
    facetLabel: 'Statistics',
  },
  CalendarClock: {
    kind: 'datetime-chrono',
    energyColor: '#38BDF8',
    glowColor: '#0891B2',
    facetLabel: 'Date & Time',
  },
};

export const MODULE_ID_TO_ICON_NAME: Record<ModuleId, MainModule['iconName']> = {
  'scientific-calculator': 'Cpu',
  'engineering-sciences': 'Cog',
  'advanced-mathematics': 'Sigma',
  'formula-reference': 'BookOpen',
};

export function getModuleIconSpec(name: MainModule['iconName']): OmniIconSpec {
  return MODULE_ICON_REGISTRY[name] ?? MODULE_ICON_REGISTRY.Cpu;
}

export function getCategoryIconSpec(name: CategoryIconName): OmniIconSpec {
  return CATEGORY_ICON_REGISTRY[name] ?? CATEGORY_ICON_REGISTRY.Calculator;
}

export function getIconColorsForKind(kind: OmniIconKind): {
  accent: string;
  secondary: string;
} {
  switch (kind) {
    case 'module-scientific':
    case 'basic-arithmetic':
      return { accent: '#38BDF8', secondary: '#087BFF' };
    case 'module-engineering':
    case 'engineering-gear':
      return { accent: '#C084FC', secondary: '#6328E8' };
    case 'engineering-helmet':
      return { accent: '#FCD34D', secondary: '#D97706' };
    case 'module-math':
    case 'scientific-trig':
      return { accent: '#22D3EE', secondary: '#059669' };
    case 'module-formulas':
      return { accent: '#FCD34D', secondary: '#F59E0B' };
    case 'physics-atom':
    case 'force-vector':
      return { accent: '#12D9FF', secondary: '#087BFF' };
    case 'motion-orb':
      return { accent: '#38BDF8', secondary: '#4F46E5' };
    case 'speed-gauge':
      return { accent: '#38BDF8', secondary: '#F97316' };
    case 'unit-convert':
      return { accent: '#22D3EE', secondary: '#087BFF' };
    case 'chemistry-flask':
    case 'molecule-hex':
    case 'dilution-drop':
      return { accent: '#E879F9', secondary: '#9333EA' };
    case 'energy-surge':
      return { accent: '#38BDF8', secondary: '#F59E0B' };
    case 'gravitation-orbit':
      return { accent: '#24D6A0', secondary: '#059669' };
    case 'heat-flame':
      return { accent: '#FB923C', secondary: '#F59E0B' };
    case 'waves-audio':
    case 'pressure-wave':
      return { accent: '#A78BFA', secondary: '#3B82F6' };
    case 'electric-bolt':
      return { accent: '#FDE047', secondary: '#F59E0B' };
    case 'optics-ray':
      return { accent: '#34D399', secondary: '#12D9FF' };
    case 'finance-vault':
    case 'finance-coin':
      return { accent: '#FCD34D', secondary: '#10B981' };
    case 'nav-home':
    case 'nav-explore':
    case 'nav-share-apk':
      return { accent: '#12D9FF', secondary: '#087BFF' };
    case 'nav-history':
      return { accent: '#38BDF8', secondary: '#6366F1' };
    case 'nav-settings':
      return { accent: '#CBD5E1', secondary: '#60A5FA' };
    case 'nav-favourites':
      return { accent: '#FDE047', secondary: '#F59E0B' };
    case 'assistant-spark':
      return { accent: '#22D3EE', secondary: '#8B5CF6' };
    default:
      return { accent: '#38BDF8', secondary: '#087BFF' };
  }
}
