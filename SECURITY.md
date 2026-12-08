# Security Policy

## Local-First Privacy Architecture

- OMNICALC performs core mathematical, scientific, and engineering calculations locally on-device using deterministic TypeScript engines (`src/engines/`).
- User preferences, pinned favourites, and calculation logs are stored locally in an on-device SQLite database (`omnicalc.db` via `expo-sqlite`) without cloud synchronization or analytics telemetry.
- Repository rules (`.gitignore`) exclude signing keystores, certificates, `.env` files, credentials, and build binaries.

## Supported Versions

| Version | Target | Supported |
| --- | --- | --- |
| `1.0.0` (current) | Android (`com.omnicalc.app`) / Expo SDK 58 | Yes |

## Reporting a Vulnerability

If you discover a security or privacy issue in OMNICALC:

1. **Do not** disclose exploit details, credentials, or sensitive payloads in public GitHub issues.
2. Contact the project maintainer privately via GitHub ([@khalid786-star](https://github.com/khalid786-star)) or LinkedIn ([Reddy Shaikh Mohammad Khalid](https://www.linkedin.com/in/shaik-mohammad-khalid-43a6ab39a)) with steps to reproduce and affected file paths.
3. Allow reasonable time for diagnosis and verification before public disclosure.
