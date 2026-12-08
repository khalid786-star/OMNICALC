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

> **Expo dependency rule:** Use `npx expo install <package>` when adding or updating Expo SDK packages so native compatibility with `expo ~58.1.1` and `react-native 0.88.1` is preserved.

---

## 2. Running in Development

```bash
npx expo start
```

- Press **`a`** to launch on an attached Android device (over ADB) or Android emulator.
- Press **`w`** to open the web build (`react-native-web`).
- **Expo Go note:** Custom native modules such as `ApkShareModule` (native APK self-sharing via `FileProvider`) require a development build (`npx expo run:android` / `eas build --profile development`) or standalone release APK rather than Expo Go.

---

## 3. Typechecking, Diagnostics & Unit Tests

Run all verification checks locally:

```bash
# TypeScript static verification
npx tsc --noEmit

# Deterministic engine & SQLite repository unit tests
node --import ./src/engines/__tests__/ts-resolve-hook.mjs --test src/engines/__tests__/*.test.mjs src/services/__tests__/*.test.mjs

# Expo dependency health diagnostics
npx expo-doctor
```

---

## 4. Building an Android APK

### Option A — Local Gradle Release Build

1. Ensure `ANDROID_HOME` and JDK 17 are configured.
2. Generate native project if needed (`npx expo prebuild --platform android`), then compile:

```powershell
.\android\gradlew.bat -p android assembleRelease "-PreactNativeArchitectures=armeabi-v7a,arm64-v8a,x86_64" --no-daemon
```

> **Windows Build Notes:**
> - `android/build.gradle` configures CMake native staging under `%USERPROFILE%\.omnicalc-cxx` (`@omnicalc-windows-disk-offload`) to prevent long-path errors and excessive workspace disk usage.
> - Default `android/app/build.gradle` `release` signing uses `signingConfigs.debug` unless production keystore credentials are supplied via untracked environment/Gradle configuration.

### Option B — Cloud Build via EAS (`eas.json`)

```bash
# Internal APK build
npx eas-cli@latest build -p android --profile preview

# Development client APK
npx eas-cli@latest build -p android --profile development

# Production Android App Bundle (.aab)
npx eas-cli@latest build -p android --profile production
```
