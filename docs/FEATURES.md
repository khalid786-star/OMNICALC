# OMNICALC — Implemented Features & Taxonomy

OMNICALC organizes **4 main modules**, **16 domain categories**, **96 child submodules**, and **175 formulas** for offline Android, iOS, and Web usage via Expo Router.

<div align="center">
  <img src="./assets/module-hierarchy.svg" alt="OMNICALC Module Hierarchy" width="100%" />
</div>

---

## 1. Core Modules & 16 Categories

### Module 1 — Scientific Calculator (`scientific-calculator`)
| # | Category ID | Category Name | Scope |
| --- | --- | --- | --- |
| 01 | `cat-1-basic-calculator` | Basic Calculator | Standard arithmetic, PEMDAS, percentages, ratio calculations |
| 02 | `cat-2-scientific-calculator` | Scientific Calculator | Trigonometry (`sin`/`cos`/`tan` & inverse), `log`/`ln`, hyperbolic functions, powers, factorials, DEG/RAD mode, memory (`MC`/`MR`/`M+`/`M-`) |
| 13 | `cat-13-number-system` | Number System | Synchronized Binary, Octal, Decimal, Hexadecimal conversion (`BigInt` integer + fractional precision), two's complement, bitwise ops |
| 15 | `cat-15-special-calculators` | Special Calculators | Euclidean GCD/LCM, modular arithmetic, prime factorization, weighted averages, age/ratio helpers |

### Module 2 — Engineering & Applied Sciences (`engineering-sciences`)
| # | Category ID | Category Name | Scope |
| --- | --- | --- | --- |
| 05 | `cat-5-physics` | Physics | Motion & kinematics, Force & laws of motion (`F = m × a`), Work/energy/power, Gravitation, Heat & thermodynamics, Waves & sound, Electricity & magnetism, Optics |
| 06 | `cat-6-engineering` | Engineering | Electrical circuits, stress/strain, torque & rotational power, efficiency, civil estimation, computer systems math |
| 09 | `cat-9-speed-and-motion` | Speed & Motion | SUVAT kinematic solvers, projectile motion, centripetal acceleration |
| 10 | `cat-10-unit-converter` | Unit Converter | Bidirectional SI, Imperial, offset temperature, pressure, energy, and multi-domain conversions |
| 16 | `cat-16-chemistry` | Chemistry | Ideal gas law (`PV = nRT`), molarity (`M = n / V`), dilution (`C₁V₁ = C₂V₂`), pH/pOH equilibria |

### Module 3 — Advanced Mathematics (`advanced-mathematics`)
| # | Category ID | Category Name | Scope |
| --- | --- | --- | --- |
| 03 | `cat-3-advanced-mathematics` | Advanced Mathematics | Linear, quadratic (`x = (-b ± √(b² - 4ac)) / 2a`), polynomial roots, exponents & logs, AP/GP series, 2×2 & 3×3 matrix operations (`A+B`, `A-B`, `A×B`, `det(A)`, `A⁻¹`) |
| 04 | `cat-4-geometry` | Geometry | 2D shapes, 3D solids/volumes, trigonometry identities, coordinate distance/slope, conics |
| 07 | `cat-7-diploma-calculator` | Diploma Calculator | Credit-weighted SGPA & CGPA, percentage-to-grade mapping, attendance eligibility margin |
| 08 | `cat-8-health-calculator` | Health Calculator | BMI (metric & imperial), Mifflin-St Jeor BMR, daily calories, ideal weight, Karvonen heart-rate reserve |
| 11 | `cat-11-financial-calculator` | Financial Calculator | Simple/compound interest, loan EMI & amortization schedules, SIP/FD/RD maturity, profit/loss, discount, GST |
| 12 | `cat-12-statistics` | Statistics | Mean/median/mode, variance/SD, quartiles/IQR, grouped class intervals, permutations/combinations, Binomial & Normal PDF/CDF, Z-scores |
| 14 | `cat-14-date-and-time` | Date & Time | Exact age calculation, date difference, month-end date arithmetic, leap-year logic, HMS duration conversions |

### Module 4 — Formula Reference (`formula-reference`)
- **175 verified formulas** organized across **10 primary subject sections** (`Daily Life Mathematics`, `School Mathematics (Classes 6–10)`, `Intermediate Mathematics (Classes 11–12)`, `School & Intermediate Physics`, `School & Intermediate Chemistry`, `Diploma Engineering Formulas`, `B.Tech & College Engineering`, `Computer Science & IT Formulas`, `Statistics & Data Analytics`, `Everyday Health, Finance & Measurements`).
- Filterable by **6 education levels** (`Daily Life Formulas` through `Advanced & Professional`).
- Each formula detail view provides the symbolic expression, variable glossary with standard units, one-tap copy, and substituted worked examples.

---

## 2. Productivity, Storage & Customization
- **Global Search**: Unified search across modules, categories, 96 child topics, and 175 formulas with hierarchy breadcrumbs (`src/services/global-search.ts`).
- **Favourites**: Pin modules, categories, calculators, or formulas to local SQLite (`favourites` table), with type filter chips.
- **Calculation History & CSV Export**: Persist calculations in SQLite (`calculation_history` table), search past results, delete entries, or export CSV.
- **Themes, Accent Colors & Typography**: System/Light/Dark appearance modes, 8 preset accent colors + custom HEX selection, scalable text sizing, and motion toggles.
- **Tactile Feedback & Offline Audio**: Bundled RIFF/WAVE touch feedback (`assets/audio/`) via `expo-audio` and haptic feedback via `expo-haptics`.
- **Android APK Sharing (`ApkShareModule`)**: Native Kotlin module + `FileProvider` enabling installed Android builds to share their `.apk` cleanly via Android's share sheet.
