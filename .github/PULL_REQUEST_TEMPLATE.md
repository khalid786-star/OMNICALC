## Summary
<!-- Briefly describe what this pull request changes and why. -->

## Category
- [ ] Calculation Engines (`src/engines/`)
- [ ] UI / Navigation (`src/app/`, `src/components/`)
- [ ] Formulas / Hierarchy (`src/constants/`)
- [ ] SQLite / Persistence (`src/services/`)
- [ ] Android Native (`android/`)
- [ ] Documentation / CI

## Verification Checklist
- [ ] `npx tsc --noEmit` passes with 0 errors
- [ ] `npx eslint .` passes with 0 errors and 0 warnings
- [ ] `node --import ./src/engines/__tests__/ts-resolve-hook.mjs --test src/engines/__tests__/*.test.mjs src/services/__tests__/*.test.mjs` passes (`101/101`)
- [ ] No secrets, `.env` files, keystores, APKs, or build caches included
