# OMNICALC — Installation, Development & Build Guide

## Prerequisites

- **Node.js** (LTS recommended; tested with Node v24.x for the built-in test runner)
- **npm** (bundled with Node.js)
- **Expo CLI** (invoked via `npx expo`)
- For Android device/APK workflows:
  - **Android SDK** (`ANDROID_HOME` configured) + **JDK 17** for local Gradle builds
  - Or **EAS CLI** (`npx eas-cli@latest`) for cloud Android builds (`eas.json`)

---

## 1. Local Setup

```bash
git clone https://github.com/khalid786-star/OMNICALC.git
cd OMNICALC
npm install
```

> **Expo dependency rule:** Use `npx expo install <package>` when adding or updating Expo SDK packages so native compatibility with `expo ~58.1.2` and `react-native 0.88.2` is preserved.

---

## 2. Running in Development (Expo Go & Development Build)

```bash
# Default interactive start (LAN / localhost)
npm start

# Explicit LAN or cross-network tunnel for Expo Go QR sharing
npm run start:lan
npm run start:tunnel
```

- Press **`a`** to launch on an attached Android device (over ADB) or Android emulator.
- Press **`w`** to open the web build (`react-native-web`).
- **Windows / Expo Go troubleshooting:**
  - Ensure only one Expo instance is bound to port `8081` (stop any older folder instance before starting the master project).
  - If your Windows Wi-Fi profile is set to `Public` or your laptop also has a virtual `vEthernet (WSL)` adapter, use `npm run start:tunnel` or set `REACT_NATIVE_PACKAGER_HOSTNAME=<your-wifi-ipv4>` before `npm run start:lan`.
- **Expo Go native module limitation:** Custom Kotlin native modules such as `ApkShareModule` (native APK self-sharing via `FileProvider`) are not bundled in standard Expo Go (`apk-share-service.ts` safely returns `native_unavailable` inside Expo Go). Core calculator, formula, offline audio, haptics, and SQLite features work in SDK 58 Expo Go; testing native APK sharing requires a development build (`npx expo run:android` / `eas build --profile development`) or standalone APK.

---

## 3. Typechecking, Diagnostics & Unit Tests

Run all verification checks locally:

```bash
# Generate Expo TypeScript declarations (required on clean clones) + static typecheck
npm run typecheck

# ESLint check
npx eslint .

# Deterministic engine & SQLite repository unit tests
node --import ./src/engines/__tests__/ts-resolve-hook.mjs --test src/engines/__tests__/*.test.mjs src/services/__tests__/*.test.mjs

# Expo dependency health diagnostics
npx expo-doctor
```

---

## 4. Building an Android APK

### Option A — Local Gradle Debug & Release Builds

1. Ensure `ANDROID_HOME` and JDK 21+ are configured.
2. Ensure a debug keystore exists at `android/app/debug.keystore` (gitignored by `*.keystore`) before building debug APKs:

```powershell
.\android\gradlew.bat -p android :app:assembleDebug
```

3. For release builds signed with your private upload keystore, supply `OMNICALC_UPLOAD_STORE_FILE`, `OMNICALC_UPLOAD_STORE_PASSWORD`, `OMNICALC_UPLOAD_KEY_ALIAS`, and `OMNICALC_UPLOAD_KEY_PASSWORD` via Gradle properties or environment variables (never commit keystore passwords):

```powershell
.\android\gradlew.bat -p android assembleRelease "-PreactNativeArchitectures=armeabi-v7a,arm64-v8a,x86_64" --no-daemon
```

> **Signing & Variant Distinction:**
> - **Development Build (`:app:assembleDebug`)**: Connects to Metro over USB/LAN (`adb reverse tcp:8081 tcp:8081`); does not run standalone offline.
> - **Standalone Debug-Signed APK (`:app:assembleRelease` without `OMNICALC_UPLOAD_*`)**: Embeds compiled Hermes bytecode (`assets/index.android.bundle`) and runs 100% offline without Metro, signed with `signingConfigs.debug` for testing only (never distribute as a production release).
> - **Production Release APK / AAB (`:app:assembleRelease` with `OMNICALC_UPLOAD_*` or EAS `production`)**: Embeds Hermes bytecode and is signed with the private upload keystore (`omnicalc-release.keystore`).
> - **Windows Build Note:** `android/build.gradle` configures CMake native staging under `%USERPROFILE%\.omnicalc-cxx` (`@omnicalc-windows-disk-offload`) to prevent long-path errors and excessive workspace disk usage.

### Option B — Cloud Build via EAS (`eas.json`)

```bash
# Internal APK build
npx eas-cli@latest build -p android --profile preview

# Development client APK
npx eas-cli@latest build -p android --profile development

# Production Android App Bundle (.aab)
npx eas-cli@latest build -p android --profile production
```
