# AGENTS.md — Smart Campus Room Availability Checker

## Purpose & Architecture

- Frontend prototype built with React 18, TypeScript, and Vite (`smart-campus-room-checker`) for checking campus room availability, filtering rooms, and showing explanations.
- Data is fictional and hardcoded; there is no backend, login, or booking creation.
- Key entry points in `src/`:
  - `src/main.tsx`, `src/App.tsx`, `src/index.css` — root app entry, UI state/reset logic, and styles.
  - `src/RoomPicker.tsx` — room selection and filter UI.
  - `src/filters.ts` — room filtering logic (`filterRooms`).
  - `src/availability.ts` — time validation and availability logic.
  - `src/explanation.ts` — availability explanation generation/handling.
  - `src/rooms.ts` — fictional room catalog (A-101, B-204, C-310, D-012); scope is one selected room at a time.
  - Tests: `src/App.test.tsx`, `src/App.explain.test.tsx`, `src/availability.test.js`, `src/explanation.test.ts`, `src/filters.test.ts`, `src/rooms.test.ts`.

## Acceptance Criteria

Preserve AC1–AC6; no backend, login or booking creation:

- AC1: reject start >= end and past requests.
- AC2: reject durations longer than 120 minutes.
- AC3: reject a blocked room.
- AC4: reject overlaps; allow bookings touching only at endpoints.
- AC5–AC6: do not mutate booking data; retain clear desktop/mobile feedback.

## Setup & Safe Commands

- Install dependencies: `npm ci` or `npm install` (do not add/upgrade packages without explicit review).
- Safe verification/build commands:
  - `npm test` (`vitest run`)
  - `npx tsc --noEmit`
  - `npm run build` (`tsc -b && vite build`)
- Dev server: `npm run dev`.
- No external deployments or hosting. Note: `git` is not installed in the Bolt container shell, and there is currently no `npm run lint` script in `package.json`.

## Engineering Rules

- Prefer pure functions and minimal changes; use at most 2 justified patterns.
- Do not mutate booking fixtures; keep responsive UI feedback.
- No new features or dependencies.
- Keep TypeScript types strict (`npx tsc --noEmit` must pass).
- Preserve existing behavior across untouched modules; avoid mutating input arrays in pure filter/data helpers.
- Run `npm test`, `npx tsc --noEmit`, and `npm run build` after code changes and report exact pass/fail outputs without fabricating results.

## Forbidden Actions

- Never commit, log, or expose API keys, tokens, credentials, or real personal data. No secrets, API keys or credentials in code or config.
- Never run production deployments or publish/push commands unless explicitly requested and approved.
- Never run destructive filesystem/shell commands (`rm -rf` outside safe cleanup, wiping `src/` or `package.json`).
- Never modify dependencies in `package.json` / lockfiles or edit unrelated files without explicit human review.
- Deleting files, changing acceptance tests.

## Review Gate

A human must approve the diff before any change is accepted.
