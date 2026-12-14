# Security Policy

## Local-First Privacy Architecture

- **Offline Calculation & Storage:** OMNICALC performs core mathematical, scientific, and engineering calculations locally on-device using deterministic TypeScript engines (`src/engines/`) with OTA remote updates disabled (`expo.modules.updates.ENABLED=false`).
- **On-Device Database & Controls:** User preferences, pinned favourites, and calculation history are stored inside the app's private SQLite database (`omnicalc.db` via `expo-sqlite` in WAL mode) without cloud sync, advertising SDKs, or analytics telemetry. Users can clear History, Favourites, or all local records from **Settings**. Note: SQLite relies on Android app-sandbox isolation (`android:allowBackup="false"`) and does not apply separate SQLCipher encryption at rest.
- **Permissions & Sharing Boundaries:** `RECORD_AUDIO` is explicitly removed from [AndroidManifest.xml](./android/app/src/main/AndroidManifest.xml), legacy external storage flags are capped at `android:maxSdkVersion="32"`, internal `AudioControlsService` and `FileProvider` are non-exported (`exported="false"`), and native APK sharing exports only the `shared-apk/` cache subdirectory over temporary `content://` `FLAG_GRANT_READ_URI_PERMISSION` intents.
- **Network Scope:** Core calculator workflows run completely offline. Network access (`INTERNET` / `Linking.openURL`) is only triggered when a user explicitly opens external creator profile links in **Home**, **Settings**, or **About**, or during local Metro development.
- **Repository Secret Hygiene:** `.gitignore` excludes signing keystores, certificates, `.env` files, credentials, databases, and APK build binaries from version control.

## Known Limitations & Compliance Note

- This policy accurately describes implemented code and configuration in `main`; it does not represent an independent third-party legal certification or external penetration test.

## Supported Versions

| Version | Target | Supported |
| --- | --- | --- |
| `1.0.0` (current) | Android (`com.omnicalc.app`) / Expo SDK 58 | Yes |

## Reporting a Vulnerability

If you discover a security or privacy issue in OMNICALC:

1. **Do not** disclose exploit details, credentials, or sensitive payloads in public GitHub issues.
2. Contact the project maintainer privately via GitHub ([@khalid786-star](https://github.com/khalid786-star)) or LinkedIn ([Reddy Shaikh Mohammad Khalid](https://www.linkedin.com/in/shaik-mohammad-khalid-43a6ab39a)) with steps to reproduce and affected file paths.
3. Allow reasonable time for diagnosis and verification before public disclosure.
