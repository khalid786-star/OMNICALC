# OMNICALC — Architecture Overview

<div align="center">
  <img src="./assets/architecture-overview.svg" alt="OMNICALC Architecture Overview" width="100%" />
</div>

## Architectural Layers

OMNICALC separates deterministic domain calculations, local persistence, navigation, and themed UI components so calculation engines remain pure, testable, and independent of React Native rendering.

| Layer | Location | Responsibilities |
| --- | --- | --- |
| **Routing & Screens** | `src/app/` | Expo Router file-based navigation (`_layout.tsx`, `(tabs)/`, `module/[id].tsx`, `category/[id].tsx`, `calculator/[categoryId]/[topicId].tsx`, `formula/[id].tsx`, `settings/*.tsx`, `favourites.tsx`, `about.tsx`, `help.tsx`, `feedback.tsx`) |
| **Domain Calculators & UI** | `src/components/` | Topic-specific calculator workspaces (`src/components/calculators/`), formula detail views (`src/components/formulas/`), settings controls (`src/components/settings/`), and reusable UI primitives (`src/components/ui/`) |
| **Catalog, Formulas & Visual Registries** | `src/constants/` | 4 main modules & 16 categories (`catalog.ts`), 96 child submodules (`hierarchy.ts`), 175-formula dataset & taxonomy (`formulas.ts`, `formulas/`), `OmniIcon` SVG definitions (`icon-registry.ts`), themes & accent presets (`theme.ts`, `accent-colors.ts`), motion & logo animation timelines (`motion.ts`, `logo-animation.ts`) |
| **Deterministic Engines** | `src/engines/` | 16 pure TypeScript domain calculation engines and unit/number formatting helpers |
| **Application Context** | `src/context/` | Centralized theme, preferences, storage status, audio/haptic triggers, favourites, and calculation history state |
| **Persistence & Platform Services** | `src/services/` | `expo-sqlite` schema & repositories, global search indexing, offline audio (`expo-audio`), haptics (`expo-haptics`), and Android APK sharing (`apk-share-service.ts`) |
| **Android Native Bridge** | `android/app/src/main/java/com/omnicalc/app/` | `ApkShareModule.kt` and `ApkSharePackage.kt` exposing installed APK lookup & Android `FileProvider` share intents to JS |

---

## Navigation Hierarchy

```text
app.json scheme: omnicalc://
│
├── /(tabs)
│   ├── index.tsx        ── Home (brand header, global search, 4 main modules, favourites preview, quick access)
│   ├── explore.tsx      ── Explore all 16 numbered categories with module filters
│   ├── history.tsx      ── SQLite-backed calculation history log + search + CSV export
│   └── settings.tsx     ── Theme, accent color, font scale, motion, audio, haptics, precision, storage, APK share
│
├── /module/[id]         ── Main module landing page showing child categories
├── /category/[id]       ── Category hub listing its child submodule topics + all-in-one calculator view
├── /calculator/[categoryId]/[topicId]  ── Dedicated Calculator, Formula, and Worked Examples workspace
├── /formula/[id]        ── Individual formula card with variables, units, educational tier, and solved example
└── /favourites          ── Pinned modules, categories, calculators, and formulas
```

---

## Offline Storage (`expo-sqlite` Schema v2)

Database configuration lives in [`src/services/database-schema.ts`](../src/services/database-schema.ts) using SQLite WAL mode (`PRAGMA journal_mode = WAL;`) and transactional migrations (`BEGIN IMMEDIATE` / `ROLLBACK` on failure):

| Table | Schema Version | Columns & Purpose |
| --- | --- | --- |
| `favourites` | v1 | `id`, `item_id`, `item_type` (`module` \| `category` \| `calculator` \| `formula`), `title`, `subtitle`, `module_id`, `category_id`, `created_at` with unique `(item_id, item_type)` constraint |
| `app_preferences` | v1 | `key`, `value`, `updated_at` for theme mode, accent preset/custom HEX, text scale, precision, angle unit, sound, haptics, and animation flags |
| `calculation_history` | v2 | `id`, `expression`, `result`, `category_id`, `category_name`, `created_at` indexed by `created_at DESC` |

---

## Deterministic Calculation Engines (`src/engines/`)

All core mathematical and engineering computation runs locally in TypeScript without network calls:

- `calculator-engine.ts` — Arithmetic & scientific expression evaluation (DEG/RAD, trig, inverse trig, log/ln, factorials, roots, memory)
- `physics-engine.ts`, `speed-motion-engine.ts`, `chemistry-engine.ts` — Kinematics, dynamics, thermodynamics, optics, waves, gas laws, molarity, pH
- `engineering-engine.ts`, `unit-converter-engine.ts`, `number-system-engine.ts` — Electrical/mechanical/civil solvers, multi-category conversions, arbitrary-precision `BigInt` base conversions & bitwise logic
- `advanced-math-engine.ts`, `geometry-engine.ts`, `statistics-engine.ts`, `special-calculators-engine.ts` — Linear/quadratic/polynomial equations, 2×2 & 3×3 matrices, determinants/inverses, series, probability/distributions, primes, GCD/LCM, percentages
- `diploma-engine.ts`, `health-engine.ts`, `financial-engine.ts`, `date-time-engine.ts`, `number-format.ts` — SGPA/CGPA/attendance, BMI/BMR/heart rate, SI/CI/EMI/SIP/GST, calendar durations, precision formatting
