# OMNICALC — APK Distribution & Release Readiness Guide

> **Current Distribution Classification:** Testing / Internal Sideloading Only (`CN=Android Debug` standalone build).  
> **Production Release Status:** **BLOCKED** pending upload keystore password recovery or an approved production signing transition. Do **not** distribute debug-signed APKs as production releases.

---

## 1. Current Verified Standalone Testing APK

| Property | Verified Value |
| --- | --- |
| **Artifact Name** | `OMNICALC-v1.0.0-standalone-debug-signed.apk` |
| **Application ID (`package`)** | `com.omnicalc.app` |
| **Version** | `1.0.0` (`versionCode: 1`) |
| **Android API Compatibility** | `minSdkVersion 24` (Android 7.0+) → `targetSdkVersion 36` (Android 16) |
| **File Size** | `121,539,694` bytes (`~115.91 MB`) |
| **Artifact SHA-256** | `A2DB82EAB681ACF81135E06F000E65060FDEDBDFD7FF587F3BBB2B1EDF73BEB8` |
| **Embedded JS Runtime** | `assets/index.android.bundle` (`4,265` Expo Router modules, Hermes bytecode, R8 enabled) |
| **Signature Scheme** | APK Signature Scheme `v2: true` |
| **Signing Certificate (`DN`)** | `CN=Android Debug, OU=Android, O=Unknown, L=Unknown, ST=Unknown, C=US` |
| **Certificate SHA-256 Digest** | `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` |
| **Offline Operation** | Runs **100% standalone offline** on compatible Android phones with zero Metro server or USB connection required |

---

## 2. How to Verify & Install the Testing APK

### Before Installing (Integrity Check)
Verify the APK file hash matches before copying or installing:

```powershell
Get-FileHash .\OMNICALC-v1.0.0-standalone-debug-signed.apk -Algorithm SHA256
apksigner verify --verbose --print-certs .\OMNICALC-v1.0.0-standalone-debug-signed.apk
```

### Method A — Direct Copy to Compatible Android Phone (Android 7.0+)
1. Copy `OMNICALC-v1.0.0-standalone-debug-signed.apk` onto the Android phone (via USB file transfer or local file share).
2. Open the `.apk` file in your Android file manager.
3. If prompted for permission to install external packages, allow **Install unknown apps** for that file manager only, then confirm installation.
4. Once installed, you can disable that temporary file-manager install permission in Android Settings.
5. **Note on App Upgrades:** If the device already has an older build signed with `CN=OMNICALC` (or a different certificate), Android blocks an in-place signature mismatch; uninstall the mismatched build before installing (note that uninstalling deletes local app data unless exported via History CSV first). Upgrades between `CN=Android Debug` builds preserve existing SQLite history and favourites cleanly.

### Method B — USB ADB Installation (Developers / QA)

```powershell
# Confirm device connection
adb devices -l

# In-place install preserving compatible SQLite data
adb install -r .\OMNICALC-v1.0.0-standalone-debug-signed.apk

# Launch offline (ensure no stale reverse tunnel is needed)
adb shell am start -n com.omnicalc.app/.MainActivity
```

---

## 3. Pre-Distribution Testing Checklist

- [x] `npm test` (`101 / 101` tests across `33` suites) passing
- [x] `npm run typecheck` (`0` errors) and `npx eslint .` (`0` errors) passing
- [x] Standalone `assets/index.android.bundle` embedded (`BUNDLE_PRESENT=True`) and `apksigner` `v2` signature verified
- [x] Tested offline launch with Metro stopped on physical Android hardware (Vivo `V2437`, Android `16`)
- [x] Tested Scientific Calc (`sin(30) = 0.5`), divide-by-zero validation (`1 ÷ 0`), Physics Formula (`F = m · a`), Search, Light/Dark settings, SQLite cold force-stop persistence, and native Android `FileProvider` APK Share chooser
- [x] Confirmed `android:allowBackup="false"`, `RECORD_AUDIO` removed, and `0` runtime crashes/ANRs in `logcat`
- [ ] **Production Upload Keystore Signing (`BLOCKED`)** — Signed with `CN=Android Debug`; cannot publish as a production release yet

---

## 4. Production Release Keystore Readiness & Recovery Options

The original production release keystore (`credentials/omnicalc-release.keystore`, preserved safely in local private recovery storage) signed the historical release build (`CN=OMNICALC`, SHA-256 cert digest preserved), **but its keystore/key password is currently unavailable**, and no `OMNICALC_UPLOAD_*` credentials exist in environment variables or Windows Credential Manager.

### Legitimate Recovery Paths (Without Cracking or Bypassing Security)
1. **Owner Password Recovery:** Check the maintainer's password manager, offline written backup notes, or any earlier Android Studio local workstation metadata where signing credentials were originally entered.
2. **Google Play App Signing (`Upload Key Reset`) — *Applies Only If Enrolled in Google Play Console*:**
   - If `com.omnicalc.app` is published via Google Play with **Play App Signing** enabled, Google holds the true app signing key.
   - The owner can generate a **new upload keystore**, export its public certificate (`keytool -export -rfc`), and submit **Request upload key reset** inside Google Play Console (`Setup -> App integrity`).
3. **Direct Sideload / No Play App Signing Enrollment:**
   - Play App Signing upload-key reset **does not apply** if OMNICALC has not been enrolled in Google Play Console.
   - Without the original `omnicalc-release.keystore` password, the only remaining path to publish a production-signed release (`v1.0.1+`) is generating a **brand-new release keystore** after explicit maintainer approval. Any existing devices carrying the older `CN=OMNICALC` APK would require a one-time uninstall/reinstall because Android enforces matching signing certificates per package ID.
