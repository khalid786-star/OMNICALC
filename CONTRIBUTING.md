# Contributing to OMNICALC

Thank you for your interest in contributing to **OMNICALC**. This guide outlines project standards so additions stay stable, deterministic, and cross-platform compatible.

## Project Guidelines

1. **Preserve Core Identity & Architecture**
   - Keep existing application branding and original icon assets (`assets/images/omnicalc-icon.png`) intact.
   - Keep domain math inside pure TypeScript modules under `src/engines/` rather than embedding formulas inside UI components.
   - Route screens cleanly under `src/app/` via Expo Router (`app.json` scheme: `omnicalc://`).

2. **Add Expo Dependencies Safely**
   - Install Expo SDK-compatible packages using `npx expo install <package>` instead of unpinned installs.

3. **Write Unit Tests for Engines & Persistence**
   - Engine tests live in `src/engines/__tests__/*.test.mjs`.
   - Service/SQLite tests live in `src/services/__tests__/*.test.mjs`.
   - Maintain deterministic numeric validation and domain error guards (e.g., division by zero, singular matrices, invalid bases/logarithms).

4. **Required Checks Before Submitting a PR**

```bash
npx tsc --noEmit
node --import ./src/engines/__tests__/ts-resolve-hook.mjs --test src/engines/__tests__/*.test.mjs src/services/__tests__/*.test.mjs
npx expo-doctor
```

5. **Security & Repository Hygiene**
   - Never commit `.env` files, keystores (`.keystore`, `.jks`, `.pem`, `.p12`), `credentials/`, `local.properties`, local SQLite files, `.apk`/`.aab` build outputs, or personal tokens.
   - Open an issue describing your bug fix or feature enhancement before starting large refactors.
