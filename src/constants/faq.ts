export type GuideSectionId =
  | 'getting-started'
  | 'basic-calculator'
  | 'scientific-calculator'
  | 'advanced-mathematics'
  | 'geometry'
  | 'physics'
  | 'engineering'
  | 'diploma-calculator'
  | 'health-calculator'
  | 'speed-and-motion'
  | 'unit-converter'
  | 'financial-calculator'
  | 'statistics'
  | 'number-system'
  | 'date-and-time'
  | 'special-calculators'
  | 'chemistry'
  | 'formula-reference'
  | 'favourites'
  | 'calculation-history'
  | 'settings-and-themes';

export type FaqTopic =
  | 'Getting Started'
  | 'Basic Calculator'
  | 'Scientific Calculator'
  | 'Advanced Mathematics'
  | 'Geometry'
  | 'Physics'
  | 'Engineering'
  | 'Diploma Calculator'
  | 'Health Calculator'
  | 'Speed & Motion'
  | 'Unit Converter'
  | 'Financial Calculator'
  | 'Statistics'
  | 'Number System'
  | 'Date & Time'
  | 'Special Calculators'
  | 'Chemistry'
  | 'Formula Reference'
  | 'Favourites'
  | 'Calculation History'
  | 'Settings and Themes';

export interface GuideSection {
  id: GuideSectionId;
  title: FaqTopic;
  summary: string;
  howToUse: string[];
  categoryId?: string;
}

export interface FaqItem {
  id: string;
  topic: FaqTopic;
  guideId: GuideSectionId;
  question: string;
  answer: string;
  relatedIds: string[];
  keywords: string[];
}

export const GUIDE_SECTIONS: readonly GuideSection[] = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    summary: 'Navigate OMNICALC’s 4 modules, 16 calculator categories, Formula Encyclopedia, Favourites, and History.',
    howToUse: [
      'Home lists the 4 core modules and Quick Access shortcuts.',
      'Explore lets you search or filter all 16 numbered categories by module.',
      'All calculations, formulas, history, and settings work 100% offline.',
    ],
  },
  {
    id: 'basic-calculator',
    title: 'Basic Calculator',
    categoryId: 'cat-1-basic-calculator',
    summary: 'Everyday arithmetic with parentheses, percentages, decimals, and sign toggling.',
    howToUse: [
      'Tap numbers and operators (+, −, ×, ÷) with full operator precedence.',
      'Use (+/-) to toggle the sign of the current term and (%) for percentages.',
      'Press = to evaluate and automatically save the result to History.',
    ],
  },
  {
    id: 'scientific-calculator',
    title: 'Scientific Calculator',
    categoryId: 'cat-2-scientific-calculator',
    summary: 'Trigonometry, inverse trig, logarithms, factorials, powers, modulo, and constants.',
    howToUse: [
      'Tap the DEG / RAD pill in the display toolbar to switch angle units.',
      'Use sin, cos, tan, sin⁻¹, cos⁻¹, tan⁻¹, log, ln, √, n!, |x|, mod, π, and e.',
      'Tap the copy icon to copy either the live preview or evaluated answer.',
    ],
  },
  {
    id: 'advanced-mathematics',
    title: 'Advanced Mathematics',
    categoryId: 'cat-3-advanced-mathematics',
    summary: 'Linear/quadratic equations, polynomials, exponents/logs, sequences, number theory, and matrices.',
    howToUse: [
      'Choose a topic chip across the top (Equations, Exponents & Logs, Series, Number Theory, Matrices).',
      'Enter coefficients or 2×2 / 3×3 matrix entries and tap Calculate.',
      'Review step-by-step formulas, roots, determinants, or inverses.',
    ],
  },
  {
    id: 'geometry',
    title: 'Geometry',
    categoryId: 'cat-4-geometry',
    summary: '2D areas & perimeters, 3D volumes & surface areas, triangles, circles, and coordinate geometry.',
    howToUse: [
      'Select 2D Shapes, 3D Solids, Triangles (SSS/SAS/ASA), Circle Arc/Sector, or Coordinate Geometry.',
      'Provide positive dimensions in consistent units and press Calculate.',
    ],
  },
  {
    id: 'physics',
    title: 'Physics',
    categoryId: 'cat-5-physics',
    summary: 'Motion, force, work/energy/power, gravitation, thermodynamics, waves & sound, electricity & magnetism, and optics.',
    howToUse: [
      'Pick a physics topic and choose which variable to solve for.',
      'Enter known quantities in SI units to see substituted equations and units.',
    ],
  },
  {
    id: 'engineering',
    title: 'Engineering',
    categoryId: 'cat-6-engineering',
    summary: 'Electrical, mechanical, civil, electronics (resistor color codes), and computer engineering tools.',
    howToUse: [
      'Switch between Electrical, Mechanical, Civil, Electronics, and Computer Engineering calculators.',
      'Verify inputs match the displayed unit labels (e.g. Ω, N·m, m³).',
    ],
  },
  {
    id: 'diploma-calculator',
    title: 'Diploma Calculator',
    categoryId: 'cat-7-diploma-calculator',
    summary: 'Subject marks, attendance percentage & recovery classes, SGPA/CGPA, and study performance.',
    howToUse: [
      'Add subject rows for Marks or Credit/Grade Points.',
      'Configure your institutional CGPA-to-percentage formula before exporting scores.',
    ],
  },
  {
    id: 'health-calculator',
    title: 'Health Calculator',
    categoryId: 'cat-8-health-calculator',
    summary: 'BMI, BMR, daily calories (TDEE), ideal weight, US Navy body fat, water intake, pace, and WHtR.',
    howToUse: [
      'Toggle between Metric (kg, cm, km) and Imperial (lb, ft/in, mi) units.',
      'Remember health metrics are informational estimates, not medical advice.',
    ],
  },
  {
    id: 'speed-and-motion',
    title: 'Speed & Motion',
    categoryId: 'cat-9-speed-and-motion',
    summary: 'Average speed, acceleration, displacement, full SUVAT solver, and relative velocity.',
    howToUse: [
      'In SUVAT mode, choose the known kinematic trio and enter values.',
      'Review all solved motion quantities with SI units.',
    ],
  },
  {
    id: 'unit-converter',
    title: 'Unit Converter',
    categoryId: 'cat-10-unit-converter',
    summary: '12 physical measurement categories with bidirectional unit swapping.',
    howToUse: [
      'Select Length, Mass, Temperature, Pressure, Energy, Data, or 6 other categories.',
      'Tap the Swap button to reverse From/To units instantly.',
    ],
  },
  {
    id: 'financial-calculator',
    title: 'Financial Calculator',
    categoryId: 'cat-11-financial-calculator',
    summary: 'Simple/compound interest, EMI & loan amortization schedule, savings, SIP, FD/RD, discount, and GST.',
    howToUse: [
      'Pick Compounding Frequency or GST Slab presets (0%, 5%, 12%, 18%, 28%).',
      'Expand the EMI Amortization Schedule card to inspect monthly principal vs interest.',
    ],
  },
  {
    id: 'statistics',
    title: 'Statistics',
    categoryId: 'cat-12-statistics',
    summary: 'Descriptive summary, quartiles, frequency tables, grouped mean, probability, and distributions.',
    howToUse: [
      'Enter comma-separated datasets to compute mean, median, multiple modes, population/sample variance, SD, and IQR.',
      'Switch to Probability or Distributions for nCr, nPr, Binomial, Normal PDF/CDF, and Z-scores.',
    ],
  },
  {
    id: 'number-system',
    title: 'Number System',
    categoryId: 'cat-13-number-system',
    summary: 'Base conversions (DEC, BIN, OCT, HEX) with large BigInt integers, fractions, and binary arithmetic.',
    howToUse: [
      'Select source/target bases, enter positive, negative, or fractional digits, and adjust fractional precision.',
      'Switch to Binary Arithmetic for integer binary +, −, ×, ÷ with steps.',
    ],
  },
  {
    id: 'date-and-time',
    title: 'Date & Time',
    categoryId: 'cat-14-date-and-time',
    summary: 'Calendar age, date difference, add/subtract dates, birthdays, ISO week info, working hours, and countdown.',
    howToUse: [
      'Enter calendar dates in YYYY-MM-DD format or tap Today.',
      'Toggle Cross Midnight (+24h) in Working Hours or Time Difference for overnight shifts.',
    ],
  },
  {
    id: 'special-calculators',
    title: 'Special Calculators',
    categoryId: 'cat-15-special-calculators',
    summary: 'Multi-mode Percentage, Ratio & Proportion, Averages, HCF/LCM, Primes, Factors, Random, and Age.',
    howToUse: [
      'Select a sub-mode (e.g. Original Value, % Difference, Compare Ratios, Weighted Mean, Primes in Range).',
      'All calculations validate division by zero and domain bounds cleanly.',
    ],
  },
  {
    id: 'chemistry',
    title: 'Chemistry',
    categoryId: 'cat-16-chemistry',
    summary: 'Molarity, dilution (C₁V₁ = C₂V₂), Ideal Gas Law (PV = nRT), pH/pOH equilibrium, and molar mass.',
    howToUse: [
      'Pick a Chemistry calculator and select which variable is unknown.',
      'In Molar Mass, type formulas such as H2SO4 or Ca(OH)2 (case-sensitive element symbols).',
    ],
  },
  {
    id: 'formula-reference',
    title: 'Formula Reference',
    summary: 'Unified Formula Encyclopedia across all 16 categories with search, filters, examples, and favourites.',
    howToUse: [
      'Open Module 04 (Formula Reference) from Home or Explore.',
      'Combine search (name, symbol, keyword) with Module, Category, Topic, and Difficulty filters.',
      'Tap any formula for variable units, conditions, solved example, related formulas, and calculator link.',
    ],
  },
  {
    id: 'favourites',
    title: 'Favourites',
    summary: 'Pin modules, categories, calculators, or individual formulas locally on your device for fast access.',
    howToUse: [
      'Tap any Star icon to save or remove a favourite.',
      'Open My Favourites from Home or Explore to filter by Modules, Categories, or Formulas.',
    ],
  },
  {
    id: 'calculation-history',
    title: 'Calculation History',
    summary: 'Persistent offline log of evaluated results across calculators.',
    howToUse: [
      'Open the History tab to search past calculations, copy expressions, or export CSV text.',
      'Tap Clear All to erase history after confirming.',
    ],
  },
  {
    id: 'settings-and-themes',
    title: 'Settings and Themes',
    summary: 'System/Light/Dark appearance, 8 preset + Custom HEX colours, text size, precision, haptics, and data control.',
    howToUse: [
      'Pick a preset accent colour or open Custom to choose a swatch or enter a HEX value such as #6750A4.',
      'Use Reset Settings or Delete All Local App Data safely with confirmation dialogs.',
    ],
  },
] as const;

export const FAQ_TOPICS: readonly FaqTopic[] = GUIDE_SECTIONS.map((s) => s.title);

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'faq-gs-how-use',
    topic: 'Getting Started',
    guideId: 'getting-started',
    question: 'How do I use OMNICALC?',
    answer:
      'Start from the Home screen to pick any of the 4 Core Modules or Quick Access shortcuts, or use the top Search bar to jump directly to a category or formula. Every calculation tool opens inside the app and saves results automatically to History.',
    relatedIds: ['faq-gs-modules', 'faq-gs-open-calc'],
    keywords: ['start', 'use', 'home', 'navigation'],
  },
  {
    id: 'faq-gs-modules',
    topic: 'Getting Started',
    guideId: 'getting-started',
    question: 'How do I switch between modules?',
    answer:
      'From Home, tap any of the 4 Core Module cards (Scientific Calculator, Engineering & Applied Sciences, Advanced Mathematics, Formula Reference). You can also switch to the Explore tab and use the horizontal module filter chips (Scientific, Engineering, Adv. Math, Formulas).',
    relatedIds: ['faq-gs-how-use', 'faq-gs-open-calc'],
    keywords: ['modules', 'switch', 'explore'],
  },
  {
    id: 'faq-gs-open-calc',
    topic: 'Getting Started',
    guideId: 'getting-started',
    question: 'How do I open a calculator?',
    answer:
      'Open a module from Home or browse all 16 numbered categories in Explore, then tap any category and child topic. You can also jump directly to a calculator from a Formula Detail page by tapping Open Calculator.',
    relatedIds: ['faq-gs-how-use', 'faq-frm-search'],
    keywords: ['open calculator', 'category', 'explore'],
  },
  {
    id: 'faq-gs-offline',
    topic: 'Getting Started',
    guideId: 'getting-started',
    question: 'Does OMNICALC work without internet?',
    answer:
      'Yes. All 16 calculator engines, unit factors, the Formula Encyclopedia, Help & FAQ, calculation history, favourites, and settings run 100% offline on your device without any internet connection, login, or paid API.',
    relatedIds: ['faq-fav-where-saved', 'faq-hist-access'],
    keywords: ['offline', 'internet', 'wifi', 'airplane mode'],
  },
  {
    id: 'faq-gs-error',
    topic: 'Getting Started',
    guideId: 'getting-started',
    question: 'What should I do if a calculation gives an error?',
    answer:
      'Error banners explain the exact domain or syntax condition violated—such as division by zero, mismatched parentheses, negative square roots, or non-integer factorial inputs. Adjust the highlighted input or check conditions in Formula Reference and press Calculate again.',
    relatedIds: ['faq-basic-precedence', 'faq-sci-deg-rad'],
    keywords: ['error', 'invalid', 'division by zero', 'domain'],
  },
  {
    id: 'faq-set-theme',
    topic: 'Settings and Themes',
    guideId: 'settings-and-themes',
    question: 'How do I change the theme?',
    answer:
      'Go to the Settings tab → Appearance and select System Default, Light Mode, or Dark Mode. Your choice is saved locally and restored automatically when you reopen the app.',
    relatedIds: ['faq-set-custom-color', 'faq-set-reset'],
    keywords: ['theme', 'light', 'dark', 'system'],
  },
  {
    id: 'faq-set-custom-color',
    topic: 'Settings and Themes',
    guideId: 'settings-and-themes',
    question: 'How do I select a custom colour?',
    answer:
      'Open Settings → Appearance → Accent Colour. Pick any of the 8 preset colours (Blue, Purple, Green, Orange, Red, Teal, Pink, Cyan) or tap Custom to pick a swatch, enter a HEX code, preview contrast in Light/Dark modes, and tap Apply.',
    relatedIds: ['faq-set-hex', 'faq-set-theme'],
    keywords: ['colour', 'color', 'accent', 'custom', 'preset'],
  },
  {
    id: 'faq-set-hex',
    topic: 'Settings and Themes',
    guideId: 'settings-and-themes',
    question: 'How do I enter a HEX colour?',
    answer:
      'In Settings → Accent Colour → Custom, type a 3-digit or 6-digit hexadecimal colour code (such as #6750A4 or #0F766E) into the HEX box. Invalid codes are rejected safely before saving, and live preview shows button and card contrast before you tap Apply.',
    relatedIds: ['faq-set-custom-color', 'faq-set-reset'],
    keywords: ['hex', '#6750a4', 'color picker', 'contrast'],
  },
  {
    id: 'faq-set-precision',
    topic: 'Settings and Themes',
    guideId: 'settings-and-themes',
    question: 'How do I change decimal precision?',
    answer:
      'Go to Settings → Calculator & Display Preferences → Decimal Precision and tap 2, 4, 6, or 8, or enter any whole number from 0 to 12 in the Custom field and tap Custom. Default precision is 6.',
    relatedIds: ['faq-sci-switch-deg-rad', 'faq-set-reset'],
    keywords: ['decimal precision', 'digits', 'rounding', 'custom'],
  },
  {
    id: 'faq-set-reset',
    topic: 'Settings and Themes',
    guideId: 'settings-and-themes',
    question: 'How do I reset app settings?',
    answer:
      'Open Settings → History & Data Management and tap Reset Settings to Defaults, then confirm the prompt. This restores System theme, Blue accent, 6 decimal precision, DEG mode, and default feedback toggles without deleting your saved Favourites or History.',
    relatedIds: ['faq-hist-clear', 'faq-fav-where-saved'],
    keywords: ['reset', 'defaults', 'settings'],
  },
  {
    id: 'faq-sci-deg-rad',
    topic: 'Scientific Calculator',
    guideId: 'scientific-calculator',
    question: 'What is DEG and RAD?',
    answer:
      'DEG (Degrees) splits a full circle into 360°, so sin(30) = 0.5. RAD (Radians) measures angles in arc-length units where a full circle is 2π ≈ 6.2832 rad, so sin(π ÷ 6) = 0.5. Inverse functions sin⁻¹, cos⁻¹, tan⁻¹ return angles in whichever mode is active.',
    relatedIds: ['faq-sci-switch-deg-rad', 'faq-sci-logs'],
    keywords: ['deg', 'rad', 'degrees', 'radians', 'trig'],
  },
  {
    id: 'faq-sci-switch-deg-rad',
    topic: 'Scientific Calculator',
    guideId: 'scientific-calculator',
    question: 'How do I switch between DEG and RAD?',
    answer:
      'Tap the DEG / RAD pill directly at the top-left of the Scientific Calculator display, or change Angle Mode persistently under Settings → Calculator & Display Preferences.',
    relatedIds: ['faq-sci-deg-rad', 'faq-set-precision'],
    keywords: ['switch', 'deg', 'rad', 'angle mode'],
  },
  {
    id: 'faq-sci-logs',
    topic: 'Scientific Calculator',
    guideId: 'scientific-calculator',
    question: 'What is the difference between log and ln?',
    answer:
      'log(x) computes the common base-10 logarithm (log₁₀), whereas ln(x) computes the natural logarithm (base e). Both require strictly positive inputs (x > 0).',
    relatedIds: ['faq-sci-deg-rad', 'faq-basic-precedence'],
    keywords: ['log', 'ln', 'natural log', 'scientific'],
  },
  {
    id: 'faq-basic-precedence',
    topic: 'Basic Calculator',
    guideId: 'basic-calculator',
    question: 'How does Basic Calculator handle operator precedence and percentages?',
    answer:
      'Expressions follow standard mathematical order (parentheses, powers, × / ÷ / mod, + / −) using a built-in safe mathematical engine. Percentages like 200 × 15% convert 15% to 0.15 cleanly.',
    relatedIds: ['faq-gs-error', 'faq-spec-pct'],
    keywords: ['pemdas', 'precedence', 'percentage', 'basic'],
  },
  {
    id: 'faq-frm-search',
    topic: 'Formula Reference',
    guideId: 'formula-reference',
    question: 'How do I search for formulas?',
    answer:
      'Open Module 04 (Formula Reference) from Home or Explore. Type a formula name, topic, keyword, or mathematical symbol (like σ, π, Δ, θ, PV=nRT) into the search bar, and combine with Module, Category, Topic, or Difficulty filters.',
    relatedIds: ['faq-frm-understand', 'faq-frm-fav', 'faq-frm-recent'],
    keywords: ['search formulas', 'filter', 'symbols', 'difficulty', 'topic'],
  },
  {
    id: 'faq-frm-understand',
    topic: 'Formula Reference',
    guideId: 'formula-reference',
    question: 'How do I understand a formula?',
    answer:
      'Tap any formula card to view its full mathematical expression, plain-language explanation, variable-by-variable definitions and units, conditions/limitations, a practical solved example with step-by-step substitution and final answer, plus related formulas and a direct Open Calculator link.',
    relatedIds: ['faq-frm-search', 'faq-frm-fav'],
    keywords: ['understand', 'variables', 'example', 'units', 'details'],
  },
  {
    id: 'faq-frm-fav',
    topic: 'Favourites',
    guideId: 'favourites',
    question: 'How do I save favourite formulas?',
    answer:
      'Tap the Star button on any formula card in Formula Reference or at the top of a Formula Detail screen. Saved formulas are stored locally without duplicates and appear under My Favourites → Formulas.',
    relatedIds: ['faq-frm-recent', 'faq-fav-where-saved'],
    keywords: ['favourite formulas', 'star', 'pin', 'save'],
  },
  {
    id: 'faq-frm-recent',
    topic: 'Formula Reference',
    guideId: 'formula-reference',
    question: 'Where can I find recently viewed formulas?',
    answer:
      'Whenever you open a formula detail page, it is added to your Recently Viewed Formulas strip shown at the top of the Formula Reference screen (when search/filters are cleared) and saved locally.',
    relatedIds: ['faq-frm-search', 'faq-frm-fav'],
    keywords: ['recently viewed', 'recent formulas', 'history'],
  },
  {
    id: 'faq-fav-where-saved',
    topic: 'Favourites',
    guideId: 'favourites',
    question: 'Where are my settings and favourites saved?',
    answer:
      'All favourites (modules, categories, calculators, formulas), calculation history, and settings (theme, custom HEX accent colour, precision, angle mode, and display preferences) are saved locally on your device and persist across app restarts.',
    relatedIds: ['faq-hist-access', 'faq-gs-offline'],
    keywords: ['sqlite', 'saved', 'restart', 'persistence', 'storage'],
  },
  {
    id: 'faq-hist-access',
    topic: 'Calculation History',
    guideId: 'calculation-history',
    question: 'How do I access calculation history?',
    answer:
      'Tap the History tab in the bottom navigation bar to browse past evaluations with expressions, results, timestamps, and categories. You can search entries, copy results, export CSV text, or tap any card to reopen its calculator.',
    relatedIds: ['faq-hist-clear', 'faq-fav-where-saved'],
    keywords: ['history', 'access', 'export', 'log'],
  },
  {
    id: 'faq-hist-clear',
    topic: 'Calculation History',
    guideId: 'calculation-history',
    question: 'How do I clear calculation history?',
    answer:
      'In the History tab tap Clear All (or delete an individual entry via its trash icon), or go to Settings → History & Data Management → Clear All History. You will always be asked to confirm before any data is erased.',
    relatedIds: ['faq-hist-access', 'faq-set-reset'],
    keywords: ['clear history', 'delete', 'confirmation'],
  },
  {
    id: 'faq-adv-matrix',
    topic: 'Advanced Mathematics',
    guideId: 'advanced-mathematics',
    question: 'Which matrix and equation sizes are supported in Advanced Mathematics?',
    answer:
      'Advanced Mathematics solves linear equations, quadratics (including complex conjugate roots), polynomial evaluation/factorisation, exponents/logs, AP & GP series, number theory, and 2×2 & 3×3 matrix operations including determinants and inverses.',
    relatedIds: ['faq-geo-shapes', 'faq-stat-stats'],
    keywords: ['matrix', 'quadratic', 'series', 'determinant'],
  },
  {
    id: 'faq-geo-shapes',
    topic: 'Geometry',
    guideId: 'geometry',
    question: 'What shapes and triangle solvers are inside Geometry?',
    answer:
      'Geometry covers 7 2D shapes, 6 3D solids (sphere, cylinder, cone, cube, cuboid, prism/pyramid), SSS/SAS/ASA triangle solving via Heron’s formula and Laws of Sines/Cosines, circle sectors, and coordinate geometry.',
    relatedIds: ['faq-adv-matrix', 'faq-phys-units'],
    keywords: ['geometry', 'triangle', 'volume', 'area'],
  },
  {
    id: 'faq-phys-units',
    topic: 'Physics',
    guideId: 'physics',
    question: 'How do I solve for a different unknown in Physics calculators?',
    answer:
      'Inside each Physics topic (Motion & Kinematics, Force, Work & Energy, Gravitation, Heat & Thermodynamics, Waves & Sound, Electricity & Magnetism, Optics), pick the tool or unknown variable and enter values in SI units.',
    relatedIds: ['faq-mot-suvat', 'faq-eng-topics'],
    keywords: ['physics', 'solve for', 'ohm', 'force', 'energy'],
  },
  {
    id: 'faq-eng-topics',
    topic: 'Engineering',
    guideId: 'engineering',
    question: 'What tools are included in Engineering (#06)?',
    answer:
      'Engineering includes Electrical, Mechanical (Torque, Efficiency, Stress), Civil (Area, Concrete Volume, Bricks, Unit conversion), Electronics (4/5-band Resistor Colour Codes), and Computer Engineering (Data Transfer, CPU Execution Time, Addressable Memory).',
    relatedIds: ['faq-phys-units', 'faq-chem-tools'],
    keywords: ['engineering', 'resistor', 'concrete', 'bricks', 'torque'],
  },
  {
    id: 'faq-dip-rules',
    topic: 'Diploma Calculator',
    guideId: 'diploma-calculator',
    question: 'Does Diploma Calculator use one fixed CGPA-to-percentage formula?',
    answer:
      'No. Because official SBTET and university schemes vary by batch and regulation, the CGPA conversion tool lets you configure your own multiplier and offset so results match your institution’s official notification.',
    relatedIds: ['faq-spec-pct', 'faq-stat-stats'],
    keywords: ['diploma', 'cgpa', 'sgpa', 'sbtet', 'attendance'],
  },
  {
    id: 'faq-hlth-units',
    topic: 'Health Calculator',
    guideId: 'health-calculator',
    question: 'Can I use both kg/cm and lb/ft-in in Health Calculator?',
    answer:
      'Yes. Switch between Metric (kg, cm, km) and Imperial (lb, ft/in, mi) pills inside Health Calculator. Note that BMI, BMR, TDEE, and body-fat formulas provide informational estimates only.',
    relatedIds: ['faq-unit-categories', 'faq-mot-suvat'],
    keywords: ['health', 'bmi', 'bmr', 'metric', 'imperial'],
  },
  {
    id: 'faq-mot-suvat',
    topic: 'Speed & Motion',
    guideId: 'speed-and-motion',
    question: 'How does the SUVAT solver work in Speed & Motion?',
    answer:
      'Select any 3 known kinematic variables (among displacement s, initial velocity u, final velocity v, acceleration a, and time t) and OMNICALC solves the remaining 2 quantities offline with substituted formulas.',
    relatedIds: ['faq-phys-units', 'faq-unit-categories'],
    keywords: ['suvat', 'kinematics', 'velocity', 'acceleration'],
  },
  {
    id: 'faq-unit-categories',
    topic: 'Unit Converter',
    guideId: 'unit-converter',
    question: 'How many categories are in Unit Converter?',
    answer:
      'Unit Converter supports 12 unit categories offline: Length, Mass, Time, Area, Volume, Temperature, Speed, Pressure, Energy, Power, Force, and Data Storage, with instant one-tap unit swapping.',
    relatedIds: ['faq-num-convert', 'faq-hlth-units'],
    keywords: ['unit converter', 'swap', 'temperature', 'pressure'],
  },
  {
    id: 'faq-fin-emi',
    topic: 'Financial Calculator',
    guideId: 'financial-calculator',
    question: 'Does Financial Calculator show an EMI amortization schedule and GST slabs?',
    answer:
      'Yes. EMI & Loan calculators generate a full month-by-month amortization table showing Principal, Interest, and Remaining Balance, and Tax & GST includes 0%, 5%, 12%, 18%, 28% presets plus custom rates.',
    relatedIds: ['faq-spec-pct', 'faq-stat-stats'],
    keywords: ['emi', 'loan', 'amortization', 'gst', 'sip', 'compound interest'],
  },
  {
    id: 'faq-stat-stats',
    topic: 'Statistics',
    guideId: 'statistics',
    question: 'How do Population Variance and Sample Variance differ in Statistics?',
    answer:
      'Population variance (σ²) divides squared deviations by n, whereas sample variance (s²) uses Bessel’s correction (n − 1) and requires at least n ≥ 2 observations. OMNICALC computes and labels both clearly.',
    relatedIds: ['faq-adv-matrix', 'faq-frm-understand'],
    keywords: ['statistics', 'variance', 'sample', 'population', 'z-score'],
  },
  {
    id: 'faq-num-convert',
    topic: 'Number System',
    guideId: 'number-system',
    question: 'How does Number System handle large integers and fractional bases?',
    answer:
      'Integer conversions across Decimal, Binary, Octal, and Hexadecimal use arbitrary-precision BigInt so large integers never lose accuracy. Fractional parts convert via exact BigInt rational scaling up to your selected fractional precision.',
    relatedIds: ['faq-unit-categories', 'faq-set-precision'],
    keywords: ['number system', 'binary', 'hex', 'octal', 'fraction', 'bigint'],
  },
  {
    id: 'faq-dt-midnight',
    topic: 'Date & Time',
    guideId: 'date-and-time',
    question: 'How does Date & Time avoid timezone errors and handle midnight shifts?',
    answer:
      'Calendar date math runs in UTC day coordinates so Daylight Saving Time shifts never drop or duplicate days, and Working Hours / Time Difference can add +24h automatically when an overnight shift crosses midnight.',
    relatedIds: ['faq-spec-pct', 'faq-gs-offline'],
    keywords: ['date', 'time', 'leap year', 'midnight', 'age', 'timezone'],
  },
  {
    id: 'faq-spec-pct',
    topic: 'Special Calculators',
    guideId: 'special-calculators',
    question: 'What tools are included in Special Calculators (#15)?',
    answer:
      'Special Calculators includes 8 multi-mode utilities: Percentage (including Original Value & % Difference), Ratio & Proportion (Simplify, Solve, Compare, Divide Quantity), Arithmetic & Weighted Average, HCF/LCM, Prime Check & Range Listing, Factors & Common Multiples, Random Number Generator, and Age Calculator.',
    relatedIds: ['faq-basic-precedence', 'faq-dt-midnight'],
    keywords: ['special', 'hcf', 'lcm', 'prime', 'weighted average', 'random'],
  },
  {
    id: 'faq-chem-tools',
    topic: 'Chemistry',
    guideId: 'chemistry',
    question: 'What chemistry formulas and inputs are supported in Chemistry (#16)?',
    answer:
      'Chemistry solves Molarity (M = n/V), Dilution (C₁V₁ = C₂V₂), Ideal Gas Law (PV = nRT in atm or kPa), pH/pOH/[H⁺]/[OH⁻] equilibrium, and formula Molar Mass parsing such as H2SO4 or Ca(OH)2.',
    relatedIds: ['faq-eng-topics', 'faq-frm-search'],
    keywords: ['chemistry', 'molarity', 'dilution', 'ideal gas', 'ph', 'molar mass'],
  },
] as const;

export function searchFaqItems(
  query: string,
  topic: FaqTopic | 'All' = 'All'
): FaqItem[] {
  const normalized = query.trim().toLowerCase();
  return FAQ_ITEMS.filter((item) => {
    if (topic !== 'All' && item.topic !== topic) return false;
    if (!normalized) return true;
    const haystack = [item.topic, item.question, item.answer, ...item.keywords]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

export function getRelatedFaqItems(item: FaqItem): FaqItem[] {
  return item.relatedIds
    .map((id) => FAQ_ITEMS.find((entry) => entry.id === id))
    .filter((entry): entry is FaqItem => Boolean(entry && entry.id !== item.id));
}
