# Smart Campus Room Availability Checker

Prototype web app that lets a user pick one of four fictional campus rooms and
check whether a requested time slot is available. Data is fictional and
hardcoded; there is no login, database, or booking creation.

## Setup

npm install

## Commands

- npm run dev — start the local dev server
- npm run test — run the test suite
- npm run typecheck — type-check the project
- npm run build — produce a production build

## Folder layout

- src/rooms.ts — fictional room catalog (A-101, B-204, C-310, D-012)
- src/filters.ts — capacity and equipment filtering
- src/availability.ts — time validation and availability logic
- src/App.tsx — top-level UI, selection state, and result display
- src/RoomPicker.tsx — filter controls and room list
- src/*.test.* — tests (availability, filters, rooms, App UI)

## Agent rules

See [AGENTS.md](./AGENTS.md) for constraints, safe commands, forbidden actions,
and the review gate that agents must follow.
