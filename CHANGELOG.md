# Changelog

All notable repository documentation and verified application milestones are documented in this file.

## Unreleased / Repository Documentation Upgrade
### Added
- **App Showcase Screenshots (`docs/screenshots/linkedin-showcase/`)**: Added 30 genuine `1200 × 627` application showcase captures (`Day-01.png` through `Day-30.png`) captured from the running OMNICALC Android build across Home, Scientific Calculator, Engineering, Physics, Chemistry, Electrical, Mechanical, Unit Converter, Number Systems, Health, Diploma GPA, Advanced Mathematics, Algebra/Equations, Matrices/Determinants, Calculus/Series, 175-Formula Encyclopedia, Worked Examples, Search, Favourites, History, Settings, and Custom Themes.
- **Repository Documentation**: Added [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md), [`docs/FEATURES.md`](./docs/FEATURES.md), [`docs/INSTALLATION.md`](./docs/INSTALLATION.md), [`docs/DISTRIBUTION.md`](./docs/DISTRIBUTION.md), [`docs/PORTFOLIO.md`](./docs/PORTFOLIO.md), [`docs/SCREENSHOTS.md`](./docs/SCREENSHOTS.md), [`CONTRIBUTING.md`](./CONTRIBUTING.md), [`SECURITY.md`](./SECURITY.md), and [`CHANGELOG.md`](./CHANGELOG.md).
- **Upgraded `README.md`**: Added the original OMNICALC app logo, organized 30-screenshot gallery with accessible alt descriptions and full-size links, verified technology stack and architecture tables, verified test commands, and separated completed features from planned roadmap items.

## App Baseline (`1.0.0`)
### Implemented in Local Workspace
- **4 Core Modules, 16 Categories, 96 Child Submodules & 175 Formulas**: Organized taxonomy across Scientific Calculator, Engineering & Applied Sciences, Advanced Mathematics, and Formula Reference (`src/constants/catalog.ts`, `src/constants/hierarchy.ts`, `src/constants/formulas.ts`).
- **16 Deterministic Calculation Engines (`src/engines/`)**: Verified with 101 passing tests across 33 suites covering arithmetic/scientific math, physics, chemistry, engineering, speed/motion, unit converter, `BigInt` base-N conversions, geometry, algebra/matrices/calculus, diploma GPA, health, financial math, statistics, and date/time.
- **Offline SQLite Persistence (`expo-sqlite`, schema v2)**: WAL-mode storage for `favourites`, `app_preferences`, and CSV-exportable `calculation_history`.
- **Android Native APK Sharing**: Built `ApkShareModule.kt`, `ApkSharePackage.kt`, and `FileProvider` manifest integration for standalone Android builds.
