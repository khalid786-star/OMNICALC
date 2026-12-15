# OMNICALC — Software Engineering Portfolio Case Study

**Developer:** Reddy Shaikh Mohammad Khalid  
**Repository:** [github.com/khalid786-star/OMNICALC](https://github.com/khalid786-star/OMNICALC)  
**Target Platform:** Android (`com.omnicalc.app`) built with Expo SDK 58 & React Native 0.88  

---

## 1. Project Overview

**OMNICALC** is an offline-first multi-domain scientific, academic, and engineering calculator application built with **React Native**, **Expo SDK 58**, **Expo Router**, **TypeScript**, and **SQLite**. Rather than splitting basic arithmetic, physics, chemistry, diploma GPA, matrices, and formula sheets into separate ad-supported websites or apps, OMNICALC unifies **4 core modules**, **16 domain categories**, **96 child submodules**, and **175 worked formulas** inside a single local-first mobile workspace.

---

## 2. Problem & Solution

- **The Problem:** Students across school, diploma, and engineering courses frequently rely on multiple disconnected calculator tools or web searches during study sessions—often interrupted by ads, paywalls, weak input validation, and no local calculation history or unit/formula context.
- **The Solution:** Design one unified offline mobile system with deterministic calculation engines, consistent units and worked examples for every topic, custom SVG geometric iconography (`OmniIcon`), persistent SQLite history & favourites, and clean native Android integration (`ApkShareModule`).

---

## 3. Architecture & Technology Choices

OMNICALC uses a **clean layered architecture** separating UI rendering, state orchestration, persistence, and pure mathematics:

1. **Pure Domain Engines (`src/engines/` — `16` engines):** Written in strict TypeScript with zero React Native imports. This keeps calculations deterministic, fast, and directly testable under Node.js (`101` automated unit tests across `33` suites) without mounting UI trees.
2. **Typed Catalog & Hierarchy (`src/constants/`):** Single source of truth defining `4` modules, `16` categories, `96` submodules (`hierarchy.ts`), and `175` cross-linked formulas (`formulas.ts`, `formulas/`).
3. **File-Based Navigation (`src/app/` — Expo Router):** Typed routes supporting bottom tabs (`Home`, `Explore`, `History`, `Settings`), dynamic module/category drilldowns (`/module/[id]`, `/category/[id]`), dedicated calculator workspaces (`/calculator/[categoryId]/[topicId]`), and formula sheets (`/formula/[id]`).
4. **Local Persistence (`src/services/` — `expo-sqlite`):** Repository pattern backed by SQLite Write-Ahead Logging (`WAL`).
5. **Custom Native Android Bridge (`ApkShareModule.kt`):** Kotlin React Native native module integrated with Android `FileProvider` so standalone Android builds can export the installed `.apk` via Android's native share chooser without broad storage permissions.

> **Why Expo SDK 58 + Prebuilt Native Android (`expo-dev-client` workflow)?**  
> Standard Expo Go covers JS calculators and SQLite cleanly, while generating a custom `android/` native project enabled two Android-specific capabilities: integrating the custom Kotlin `ApkShareModule` + `FileProvider` and tuning Windows CMake staging paths for repeatable local Gradle builds.

---

## 4. Major Features

- **4 Modules, 16 Categories, 96 Topics:** Covers Basic & Scientific Trigonometry, Physics (`Force`, `Optics`, `Thermodynamics`), Engineering (`Electrical`, `Mechanical`, `Civil`), Speed & Motion, Unit Converter, Chemistry (`Ideal Gas`, `Molarity`, `pH`), `BigInt` Number Systems (Base-2/8/10/16 + bitwise logic), Geometry, Algebra & `2×2` / `3×3` Matrices, Calculus/Series, Statistics/Distributions, Diploma SGPA/CGPA, Health (BMI/BMR/Heart Rate), Finance (SI/CI/EMI/SIP/GST), and Date/Time.
- **175-Formula Encyclopedia:** Filterable across **6 education levels** (`Daily Life` → `School` → `Intermediate` → `Diploma` → `B.Tech` → `Professional`) with symbolic formulas, variable definitions, units, one-tap copy, and worked examples.
- **Unified Global Search:** Instant cross-domain search across modules, categories, topics, and formulas showing exact hierarchy breadcrumbs (`Engineering → Physics`).
- **Customization & Tactile UX:** Light/Dark/System appearance themes, 8 preset accent colors + custom HEX picker, text scaling, `AppState`-aware ambient background (`CinematicAmbientBackground`), offline RIFF/WAVE touch sounds (`expo-audio`), and haptics (`expo-haptics`).

---

## 5. Offline Database Implementation (`expo-sqlite`)

Local persistence lives in [database-schema.ts](../src/services/database-schema.ts) (`omnicalc.db`):
- **Schema Versioning & Safety:** Uses `PRAGMA user_version`, `PRAGMA journal_mode = WAL`, and atomic `BEGIN IMMEDIATE` / `ROLLBACK` transactions so a failed schema upgrade never corrupts existing user records.
- **3 Core Tables:**
  - `favourites` (schema v1): `id`, `item_id`, `item_type`, `title`, `subtitle`, `module_id`, `category_id`, `created_at` with a unique `(item_id, item_type)` constraint to prevent duplicate pins.
  - `app_preferences` (schema v1): Key-value store for theme, custom accent HEX, angle mode (`DEG`/`RAD`), decimal precision, audio, haptics, and animation toggles.
  - `calculation_history` (schema v2): `id`, `expression`, `result`, `category_id`, `category_name`, indexed by `created_at DESC` for fast searchable logs and one-tap CSV export.
- **Controlled Startup Lifecycle:** Database access is gated behind a shared initialization promise and unmount/lock-timeout guards so navigation renders smoothly without race conditions.

---

## 6. Testing & Quality Assurance

- **Automated Unit & Regression Suite (`101 / 101` passing across `33` suites):** Exercises arithmetic precedence, `sin`/`cos`/`tan` in `DEG`/`RAD`, singular-matrix guards, `BigInt` base conversions, SQLite v1→v2 migrations, duplicate-favourite constraints, atomic `clearAll` rollbacks, and audio asset integrity.
- **Static Analysis & CI (`GitHub Actions` + `CodeQL`):** Every push runs `npm run typecheck` (`tsc --noEmit`: `0` errors), `npx eslint .` (`0` errors), Node tests, and `CodeQL` JavaScript/TypeScript static analysis (`success`), with third-party Actions pinned to immutable commit SHAs.
- **Clean-Clone Reproducibility & Physical Android QA:** Independently verified via a fresh `git clone` (`npm ci` + `101 / 101` tests) and live standalone testing on physical **Vivo V2437 (Android 16)** with Metro disconnected—verifying offline launch, `sin(30) = 0.5`, `1 ÷ 0` validation, Force/Formula sheets, Global Search (`"ohm"`), cold force-stop SQLite persistence, zero crash/ANR logs, and the live Android 16 share chooser.

---

## 7. Security & Privacy Practices

- **Minimal Permissions & Hardening:** Explicitly strips `RECORD_AUDIO` (`tools:node="remove"`), disables OTA remote code updates (`expo.modules.updates.ENABLED="false"`), sets `android:allowBackup="false"`, and keeps internal services/providers non-exported (`exported="false"`).
- **Scoped APK Sharing:** Android `FileProvider` grants temporary `FLAG_GRANT_READ_URI_PERMISSION` strictly on `cacheDir/shared-apk/` (`apk_share_paths.xml`)—never exposing SQLite databases or private files.
- **Offline Privacy & Honest Disclosures:** Zero analytics, ads, telemetry, or account tracking. [SECURITY.md](../SECURITY.md) transparently notes that SQLite relies on OS app-sandbox isolation rather than SQLCipher encryption at rest.

---

## 8. Key Engineering Challenges Solved (Interview Talking Points)

1. **Metro-Dependent Debug Builds vs. Standalone Hermes Builds:** Diagnosed why standard debug APKs fail offline (`loadJSBundleFromAssets` expects Metro on `8081`) and documented clean build-variant separation (`assembleDebug` vs bundled `assembleRelease`).
2. **UI Automation & Continuous Reanimated Frames:** Observed that continuous ambient GPU/Reanimated animations prevent default Android `uiautomator` idle sync—solved during QA with screenshot-driven verification + process `logcat` telemetry.
3. **Deterministic Engine Separation:** Keeping pure math in `src/engines/` allowed running 101 integration/math tests in `~1.1s` using Node's native test runner without flaky emulator waits during CI.
4. **Windows Cross-Drive Native Builds:** Resolved CMake path-length limits and Gradle JDK 25 Groovy incompatibility (`major version 69`) using targeted Gradle properties and JBR 21 configuration without polluting project source code.

---

## 9. Selected Application Screenshots

Explore all 30 verified showcase captures in [`docs/SCREENSHOTS.md`](./SCREENSHOTS.md):
- Workspace Home: [`Day-01.png`](./screenshots/linkedin-showcase/Day-01.png)
- Scientific Keypad: [`Day-02.png`](./screenshots/linkedin-showcase/Day-02.png)
- Physics & Force Solver: [`Day-06.png`](./screenshots/linkedin-showcase/Day-06.png)
- Matrix & Determinant Engine: [`Day-17.png`](./screenshots/linkedin-showcase/Day-17.png)
- 175-Formula Encyclopedia: [`Day-20.png`](./screenshots/linkedin-showcase/Day-20.png)
- Offline Calculation History: [`Day-25.png`](./screenshots/linkedin-showcase/Day-25.png)

---

## 10. Future Improvements

- Recover or rotate the production upload keystore signing workflow (`OMNICALC_UPLOAD_*` / Play App Signing) to publish signed v1.0.0 production `.aab` / `.apk` releases.
- Add interactive coordinate and function graphing for algebra, calculus, and kinematics topics.
- Expand end-to-end automated Maestro/Detox UI flows on top of the current 101-test engine/SQLite suite.
