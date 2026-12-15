<div align="center">
  <img src="./docs/assets/omnicalc-banner.svg" alt="OMNICALC Banner" width="100%" />

  <br /><br />

  <img src="./assets/images/omnicalc-icon.png" alt="OMNICALC Application Logo" width="88" />

  <h1>OMNICALC</h1>
  <p><strong>Scientific, Engineering &amp; Advanced Mathematics Calculator for Android</strong></p>

  [![Expo SDK](https://img.shields.io/badge/Expo_SDK-~58.1.2-0B1938?style=for-the-badge&logo=expo&logoColor=12D9FF)](https://expo.dev)
  [![React Native](https://img.shields.io/badge/React_Native-0.88.2-0B1938?style=for-the-badge&logo=react&logoColor=12D9FF)](https://reactnative.dev)
  [![TypeScript](https://img.shields.io/badge/TypeScript-~6.0.3-0B1938?style=for-the-badge&logo=typescript&logoColor=38BDF8)](https://www.typescriptlang.org)
  [![SQLite Offline](https://img.shields.io/badge/Storage-SQLite_Offline-0B1938?style=for-the-badge&logo=sqlite&logoColor=8B5CF6)](https://docs.expo.dev/versions/latest/sdk/sqlite/)
  [![Android APK](https://img.shields.io/badge/Android-APK_Guide-0B1938?style=for-the-badge&logo=android&logoColor=22C55E)](./docs/INSTALLATION.md)

</div>

---

## Overview

**OMNICALC** is an offline-first multi-domain scientific, academic, and engineering calculator suite built with **Expo SDK 58**, **React Native 0.88**, **Expo Router**, **TypeScript**, and **SQLite**. It unifies **4 main modules**, **16 domain categories**, **96 specialized submodules**, and **175 curated formulas** inside a midnight-navy and electric-cyan interface designed for fast calculation and step-by-step reference.

## Highlights

<div align="center">
  <img src="./docs/assets/feature-showcase.svg" alt="OMNICALC Feature Showcase" width="100%" />
</div>

- **4 Core Modules & Deep Hierarchy**: Scientific Calculator, Engineering & Applied Sciences, Advanced Mathematics, and Formula Reference spanning **16 categories** and **96 submodules**.
- **175-Formula Academic Library**: Organized across **Daily Life → School → Intermediate → Diploma → B.Tech → Professional**, complete with variables, unit definitions, and worked examples.
- **16 Deterministic Calculation Engines**: Verified pure TypeScript solvers for arithmetic/scientific expressions, physics, chemistry, electrical/mechanical engineering, geometry, algebra, matrices, statistics, diploma SGPA/CGPA, health, finance, and `BigInt` base-N systems.
- **Persistent Offline Storage (`expo-sqlite`)**: WAL-mode local database (`v2` schema) backing preferences, pinned Favourites, and searchable CSV-exportable Calculation History without internet dependency.
- **Geometric Iconography & Ambient Motion**: Custom SVG icon family (`OmniIcon`), `AppState`-aware ambient lighting (`CinematicAmbientBackground`), offline audio (`expo-audio`), haptics (`expo-haptics`), and custom HEX theme accents.
- **Native Android APK Sharing**: Built-in `ApkShareModule` + `FileProvider` bridge allowing standalone Android installs to share their installed `.apk` via the Android share sheet.

---

## Technology Stack

| Layer | Technology / Library | Purpose |
| --- | --- | --- |
| **Framework & Navigation** | Expo SDK `~58.1.2`, React `19.3.1`, React Native `0.88.2`, `expo-router` | Cross-platform Android/iOS/Web navigation & file-based typed routes |
| **Language & Compiler** | TypeScript `~6.0.3`, React Compiler (`reactCompiler: true`) | Strict static typing across engines, schemas, constants, and UI |
| **Offline Persistence** | `expo-sqlite` `~58.0.18` | SQLite WAL schema v2 (`favourites`, `app_preferences`, `calculation_history`) |
| **Animation & Media** | `react-native-reanimated` `4.7.2`, `react-native-worklets` `0.13.2`, `react-native-gesture-handler`, `react-native-svg`, `expo-audio`, `expo-haptics` | Hardware-accelerated transitions, geometric SVG icons, touch feedback |
| **Native Android** | Kotlin (`ApkShareModule.kt`, `ApkSharePackage.kt`), Android `FileProvider` | Standalone APK sharing & Android adaptive branding (`com.omnicalc.app`) |
| **Verification** | Node built-in test runner (`101` tests / `33` suites), `tsc`, `expo lint`, `expo-doctor` | Deterministic engine, schema migration, and regression coverage |

---

## OMNICALC – App Screenshots

> All **30 showcase visuals** below (`1200 × 627` PNG, aspect ratio preserved) feature genuine Android screenshots captured directly from the running OMNICALC release application on physical hardware. Click any image to view full resolution, or open the [Complete Screenshot Index](./docs/SCREENSHOTS.md).

### Workspace & Scientific Calculator

<table>
  <tr>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-01.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-01.png" alt="OMNICALC Unified Home Dashboard showing core modules, quick access, and search bar" width="420" />
      </a>
      <br /><sub><strong>Unified Home Dashboard</strong> — Core Modules &amp; Quick Access</sub>
    </td>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-02.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-02.png" alt="OMNICALC Precision Scientific Keypad with DEG/RAD toggle, trigonometric, logarithmic, and memory registers" width="420" />
      </a>
      <br /><sub><strong>Precision Scientific Keypad</strong> — Trig, Logs, Factorials &amp; Memory</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-03.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-03.png" alt="OMNICALC Basic Calculator screen for everyday arithmetic and percentage evaluation" width="420" />
      </a>
      <br /><sub><strong>Fast Everyday Arithmetic</strong> — Basic Calculator &amp; Percentages</sub>
    </td>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-04.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-04.png" alt="OMNICALC Trigonometry and exact angle solver screen supporting degrees and radians" width="420" />
      </a>
      <br /><sub><strong>Exact Angle Solvers</strong> — Direct &amp; Inverse Trigonometry</sub>
    </td>
  </tr>
</table>

<details>
<summary><strong>Engineering, Physics &amp; Chemistry (4 Screenshots: Day-05 to Day-08)</strong></summary>
<br />
<table>
  <tr>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-05.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-05.png" alt="OMNICALC Engineering and Applied Sciences hub listing domain categories" width="420" />
      </a>
      <br /><sub><strong>Engineering &amp; Applied Sciences</strong> — 5 Engineering Domain Packs</sub>
    </td>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-06.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-06.png" alt="OMNICALC Classical and Modern Physics category and Newton Second Law Force calculator" width="420" />
      </a>
      <br /><sub><strong>Classical &amp; Modern Physics</strong> — 8 Physics Topics &amp; Solvers</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-07.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-07.png" alt="OMNICALC Chemistry and Stoichiometry calculator for molarity, dilution, and ideal gas law" width="420" />
      </a>
      <br /><sub><strong>Chemistry &amp; Stoichiometry</strong> — Molarity, Dilution &amp; Gas Laws</sub>
    </td>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-08.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-08.png" alt="OMNICALC Electrical Circuit Analysis solver for voltage, current, resistance, and power" width="420" />
      </a>
      <br /><sub><strong>Electrical Circuit Analysis</strong> — Ohm's Law, Power &amp; Reactance</sub>
    </td>
  </tr>
</table>
</details>

<details>
<summary><strong>Mechanical, Converter, Number Systems, Health &amp; Diploma (5 Screenshots: Day-09 to Day-13)</strong></summary>
<br />
<table>
  <tr>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-09.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-09.png" alt="OMNICALC Mechanical Stress and Torque engineering calculator" width="420" />
      </a>
      <br /><sub><strong>Mechanical Stress &amp; Torque</strong> — Axial Stress, Strain &amp; Power</sub>
    </td>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-10.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-10.png" alt="OMNICALC Instant Unit Converter across multi-domain SI and Imperial scales" width="420" />
      </a>
      <br /><sub><strong>Instant Unit Conversion</strong> — Bidirectional Offline Unit Engine</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-11.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-11.png" alt="OMNICALC Base-N Number Systems converter for Binary, Octal, Decimal, and Hexadecimal" width="420" />
      </a>
      <br /><sub><strong>Base-N Number Systems</strong> — BIN / OCT / DEC / HEX &amp; Bitwise</sub>
    </td>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-12.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-12.png" alt="OMNICALC BMI and Health Metrics calculator supporting metric and imperial inputs" width="420" />
      </a>
      <br /><sub><strong>BMI &amp; Health Metrics</strong> — BMI, BMR, Calories &amp; Heart Rate</sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <a href="./docs/screenshots/linkedin-showcase/Day-13.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-13.png" alt="OMNICALC Diploma SGPA and CGPA credit-weighted grade and attendance calculator" width="420" />
      </a>
      <br /><sub><strong>Diploma SGPA &amp; CGPA</strong> — Credit-Weighted GPA &amp; Attendance</sub>
    </td>
  </tr>
</table>
</details>

<details>
<summary><strong>Advanced Mathematics: Algebra, Equations, Matrices, Determinants &amp; Calculus (6 Screenshots: Day-14 to Day-19)</strong></summary>
<br />
<table>
  <tr>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-14.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-14.png" alt="OMNICALC Advanced Mathematics module hub listing seven mathematics domains" width="420" />
      </a>
      <br /><sub><strong>Advanced Math Suite</strong> — 7 Mathematics Categories</sub>
    </td>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-15.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-15.png" alt="OMNICALC Quadratic and Linear Algebra solver interface" width="420" />
      </a>
      <br /><sub><strong>Quadratic &amp; Linear Algebra</strong> — Algebraic Equation Workspace</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-16.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-16.png" alt="OMNICALC Quadratic solver displaying live computed roots x1 = 3 and x2 = 2 with step-by-step substitution" width="420" />
      </a>
      <br /><sub><strong>Verified Equation Solutions</strong> — Roots &amp; Step-by-Step Output</sub>
    </td>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-17.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-17.png" alt="OMNICALC 2x2 and 3x3 Matrix Engine supporting addition, subtraction, multiplication, and inverses" width="420" />
      </a>
      <br /><sub><strong>2×2 &amp; 3×3 Matrix Engine</strong> — Matrix Arithmetic &amp; Inverses</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-18.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-18.png" alt="OMNICALC Determinant calculation screen showing det(A) = 1 output and formula banner" width="420" />
      </a>
      <br /><sub><strong>Determinants &amp; Invertibility</strong> — Verified <code>det(A)</code> Evaluation</sub>
    </td>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-19.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-19.png" alt="OMNICALC Progressions, Series and Calculus screen for AP, GP, derivatives, and integrals" width="420" />
      </a>
      <br /><sub><strong>Progressions, Series &amp; Calculus</strong> — AP/GP Sums &amp; Calculus Tools</sub>
    </td>
  </tr>
</table>
</details>

<details>
<summary><strong>Formula Reference, Worked Examples &amp; Calculation Solutions (3 Screenshots: Day-20 to Day-22)</strong></summary>
<br />
<table>
  <tr>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-20.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-20.png" alt="OMNICALC 175-Formula Encyclopedia filterable across School, Diploma, and Engineering tiers" width="420" />
      </a>
      <br /><sub><strong>175-Formula Encyclopedia</strong> — Academic Tiers &amp; Search</sub>
    </td>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-21.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-21.png" alt="OMNICALC Formula Detail view for Ohm's Law alongside Force and Momentum worked examples" width="420" />
      </a>
      <br /><sub><strong>Worked Examples &amp; Variables</strong> — Variable Glossary &amp; Substitutions</sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <a href="./docs/screenshots/linkedin-showcase/Day-22.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-22.png" alt="OMNICALC transparent calculation result card displaying 50 N Force with substitution steps and Copy button" width="420" />
      </a>
      <br /><sub><strong>Transparent Calculation Results</strong> — Formula Trace &amp; One-Tap Copy</sub>
    </td>
  </tr>
</table>
</details>

<details open>
<summary><strong>Search, Favourites, History, Settings &amp; Complete Suite (8 Screenshots: Day-23 to Day-30)</strong></summary>
<br />
<table>
  <tr>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-23.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-23.png" alt="OMNICALC Global Search displaying matched calculators, topics, and formulas for Force" width="420" />
      </a>
      <br /><sub><strong>Global Search Across All Topics</strong> — Modules, Calculators &amp; Formulas</sub>
    </td>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-24.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-24.png" alt="OMNICALC Pinned Favourites screen backed by SQLite with filter chips" width="420" />
      </a>
      <br /><sub><strong>Pinned Favourites Access</strong> — Persistent SQLite Bookmarks</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-25.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-25.png" alt="OMNICALC Offline Calculation History screen showing past 50 N and power evaluations" width="420" />
      </a>
      <br /><sub><strong>Offline Calculation History</strong> — Searchable Log &amp; CSV Export</sub>
    </td>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-26.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-26.png" alt="OMNICALC SQLite calculation log paired with the Settings Control Center" width="420" />
      </a>
      <br /><sub><strong>Local SQLite &amp; Control Center</strong> — WAL Persistence &amp; Settings</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-27.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-27.png" alt="OMNICALC Explore tab browsing all 16 numbered categories alongside Home navigation" width="420" />
      </a>
      <br /><sub><strong>Browse All 16 Categories</strong> — Bottom-Tab Navigation</sub>
    </td>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-28.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-28.png" alt="OMNICALC Theme and Appearance screen showing custom accent colors and text scaling options" width="420" />
      </a>
      <br /><sub><strong>Custom Themes &amp; Text Scaling</strong> — Light/Dark, HEX Accents &amp; Fonts</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-29.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-29.png" alt="OMNICALC Formula Detail view paired with the About OMNICALC screen" width="420" />
      </a>
      <br /><sub><strong>From Formula Sheet to Solver</strong> — Theory Tabs, About &amp; APK Share</sub>
    </td>
    <td align="center" width="50%">
      <a href="./docs/screenshots/linkedin-showcase/Day-30.png">
        <img src="./docs/screenshots/linkedin-showcase/Day-30.png" alt="OMNICALC panoramic three-phone product showcase showing Home, Scientific Keypad, and Force calculation" width="420" />
      </a>
      <br /><sub><strong>Calculate Everything in One App</strong> — Complete OMNICALC Suite</sub>
    </td>
  </tr>
</table>
</details>

---

## Module Hierarchy

<div align="center">
  <img src="./docs/assets/module-hierarchy.svg" alt="OMNICALC Module Hierarchy" width="100%" />
</div>

See [`docs/FEATURES.md`](./docs/FEATURES.md) for the complete module, category ID, submodule, and formula-tier breakdown.

## Architecture & Project Structure

<div align="center">
  <img src="./docs/assets/architecture-overview.svg" alt="OMNICALC Architecture Overview" width="100%" />
</div>

```text
OMNICALC/
├── android/app/              # Prebuilt Android project + ApkShareModule.kt & FileProvider
├── assets/
│   ├── audio/                # Bundled RIFF/WAVE touch audio assets
│   └── images/               # Original app icon (omnicalc-icon.png) & adaptive foreground
├── docs/
│   ├── ARCHITECTURE.md       # System layers, Expo Router tree & SQLite v2 schema
│   ├── FEATURES.md           # Full breakdown of 4 modules, 16 categories, 96 topics, 175 formulas
│   ├── INSTALLATION.md       # Setup, testing & Android release APK build guide
│   ├── SCREENSHOTS.md        # Index of all 30 genuine application showcase captures
│   ├── assets/               # Vector banners & technical architecture SVGs
│   └── screenshots/          # 30 redesigned app showcase images (linkedin-showcase/Day-01..30.png)
├── src/
│   ├── app/                  # Expo Router screens ((tabs)/, module/, category/, calculator/, formula/, settings/)
│   ├── components/           # Calculator views, formula sheets, settings panels, OmniIcon & ambient UI
│   ├── constants/            # Catalog, 96-submodule hierarchy, 175-formula dataset, themes & motion tokens
│   ├── context/              # Global AppProvider state, SQLite hydration & audio/haptic triggers
│   ├── engines/              # 16 pure deterministic calculation engines + __tests__/
│   └── services/             # expo-sqlite repositories, global search, audio, haptics & APK share + __tests__/
├── CONTRIBUTING.md
├── CHANGELOG.md
└── SECURITY.md
```

---

## Getting Started

### 1. Prerequisites & Install

- **Node.js** LTS + **npm**
- **Android SDK** & **JDK 17 / 21** (e.g., Android Studio JBR 21 for local Gradle builds; avoid JDK 25 with Groovy AST Gradle plugins)

```bash
git clone https://github.com/khalid786-star/OMNICALC.git
cd OMNICALC
npm install
```

### 2. Run in Development (Expo / Android / Web)

```bash
npx expo start
```

- Press **`a`** for an attached Android device/emulator, or **`w`** for Web.
- Note: Native APK file sharing (`ApkShareModule`) requires a standalone Android build rather than Expo Go.

### 3. Typecheck, Tests, and Diagnostics

```bash
npm run typecheck
npm test
npx eslint .
npx expo-doctor
```

> Verified baseline: `npm run typecheck` exits cleanly (`0` errors), `npx eslint .` reports `0` errors, and `npm test` passes `101 / 101` tests across `33` suites.

---

## Building Android APK

### Build Variants & Signing Modes

| Variant | How Built | Embedded JS Bundle | Offline Standalone | Signing Identity |
| --- | --- | --- | --- | --- |
| **Expo Go** | `npm start` / `npm run start:tunnel` | Served by Metro | No | Expo Go host runtime (custom Kotlin `ApkShareModule` unavailable) |
| **Development Build** | `:app:assembleDebug` / `npm run android` | Served by Metro (`localhost:8081`) | No | Android debug keystore (`CN=Android Debug`) |
| **Standalone Debug-Signed APK** | `:app:assembleRelease` without `OMNICALC_UPLOAD_*` | Yes (`assets/index.android.bundle`, Hermes) | Yes (internal testing only) | Debug fallback keystore (`CN=Android Debug` — **not** for production release) |
| **Production Release Build** | `:app:assembleRelease` with `OMNICALC_UPLOAD_*` or EAS `production` | Yes (`assets/index.android.bundle`, Hermes) | Yes (production/Play Store) | Private upload keystore |

### Option A — Local Gradle Builds

Ensure `ANDROID_HOME` points to your Android SDK, then run:

```powershell
# Standalone bundled APK (uses private upload keystore when OMNICALC_UPLOAD_* is set; falls back to debug signing for local testing)
.\android\gradlew.bat -p android assembleRelease --no-daemon

# Development APK (connects to Metro over USB/ADB or LAN)
.\android\gradlew.bat -p android :app:assembleDebug --no-daemon
```

> **Windows Note:** `android/build.gradle` configures CMake native staging under `%USERPROFILE%\.omnicalc-cxx` (`@omnicalc-windows-disk-offload`) so tight workspace partitions are not exhausted by native `.cxx` intermediates, while `android/app/build.gradle` keeps short native build paths (`@omnicalc-windows-cmake-path`).
>
> **Verification:** Inspect any built APK signature cleanly with Android Build Tools:
> `apksigner verify --verbose --print-certs <path-to-apk>`

See [`docs/DISTRIBUTION.md`](./docs/DISTRIBUTION.md) for standalone testing APK SHA-256 checksums, sideloading steps, and production release signing readiness.

### Option B — Cloud Build via EAS

```bash
npx eas-cli@latest build -p android --profile preview
```

Profiles are defined in [`eas.json`](./eas.json) (`development`, `preview` APK, `production` Android App Bundle). See [`docs/INSTALLATION.md`](./docs/INSTALLATION.md) for full details.

---

## Roadmap

### Completed
- 4 core modules, 16 numbered domain categories, 96 specialized child submodules, and 175 curated formulas with worked examples.
- 16 deterministic TypeScript calculation engines backed by 101 passing automated tests across 33 suites.
- Offline SQLite schema v2 (`favourites`, `app_preferences`, `calculation_history` with CSV export).
- Native Android `ApkShareModule` + `FileProvider` APK sharing integration and EAS build configuration.
- Automated GitHub Actions CI (`npx tsc --noEmit`, `npx eslint .`, and Node engine/service tests), Dependabot rules, and CodeQL default setup.
- 30 genuine live-device application showcase captures documented across the repository.

### Planned
- Complete local release keystore sealing (`OMNICALC_UPLOAD_*`) and physical-device release APK verification before publishing a `v1.0.0` GitHub Release.
- Expand engineering and diploma interactive plotting and quick unit-conversion shortcuts.

---

## Privacy, Permissions & Offline Posture

- **Offline-Only Core:** All 16 calculation engines, formula references, offline touch audio, and SQLite persistence operate locally without network requests, telemetry, analytics SDKs, or advertising libraries (`expo.modules.updates.ENABLED=false`).
- **On-Device Data:** Preferences, Favourites, and Calculation History live inside the app's private Android SQLite database (`omnicalc.db`), with `android:allowBackup="false"` and in-app Settings options to clear History, Favourites, or all local data. Note: SQLite rows are stored in the OS app sandbox without separate SQLCipher database encryption.
- **Minimal Android Permissions:** `RECORD_AUDIO` is explicitly removed; storage permissions only target `maxSdkVersion="32"` for compatibility; `FileProvider` exports only `cache/shared-apk/` via `content://` URIs during explicit APK sharing; `INTERNET` is only used during Metro development or user-initiated creator links (`Linking.openURL`). See [`SECURITY.md`](./SECURITY.md) for full details.

---

## Documentation Index

- [`docs/FEATURES.md`](./docs/FEATURES.md) — Complete module, category, submodule & formula catalog
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Navigation tree, layers, SQLite v2 schema & engines
- [`docs/INSTALLATION.md`](./docs/INSTALLATION.md) — Local development, verification & Android APK build instructions
- [`docs/DISTRIBUTION.md`](./docs/DISTRIBUTION.md) — APK verification, sideload installation guide & production release readiness
- [`docs/PORTFOLIO.md`](./docs/PORTFOLIO.md) — Technical portfolio case study & engineering walkthrough
- [`docs/SCREENSHOTS.md`](./docs/SCREENSHOTS.md) — Indexed reference for all 30 showcase images
- [`CONTRIBUTING.md`](./CONTRIBUTING.md) — Development standards & test requirements
- [`CHANGELOG.md`](./CHANGELOG.md) — Documented milestones
- [`SECURITY.md`](./SECURITY.md) — Privacy model & vulnerability reporting

## License

`LICENSE` in this repository currently retains the upstream `create-expo` starter MIT notice (`Copyright (c) 2015-present 650 Industries, Inc.`). No separate OMNICALC project license has been declared yet — contact the maintainer before redistributing derived builds commercially.

## Creator & Contact

- **Reddy Shaikh Mohammad Khalid**
- GitHub: [github.com/khalid786-star](https://github.com/khalid786-star)
- LinkedIn: [linkedin.com/in/shaik-mohammad-khalid-43a6ab39a](https://www.linkedin.com/in/shaik-mohammad-khalid-43a6ab39a)
- Repository: [github.com/khalid786-star/OMNICALC](https://github.com/khalid786-star/OMNICALC)
