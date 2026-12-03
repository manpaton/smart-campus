# Project memory

## Product intent & audience

- Room availability checking app with an explanation feature (Explain) that helps users understand why a room is/isn't available.
- Users select a room, check availability, and can request an explanation of the result.

## Brand personality & voice

- Technical, precise, concise communication style.

## Visual design & UX direction

- "Check availability" button is the primary action; becomes disabled while explanation is loading.
- Loading message displayed during explanation fetch.
- Reset action returns UI to a clean state.

## Decisions, constraints & rationale

- Framework: Vite + React.
- Async request cancellation uses a monotonically incrementing ref counter (`explainRequestId.current`); stale responses are discarded by comparing request IDs.
- `handleReset` and the `selectedRoomId` change effect both: (1) increment `explainRequestId.current`, (2) call `setExplanationLoading(false)` — so a never-resolving explain promise can never permanently disable the "Check availability" button.
- `src/availability.ts`, `src/explanation.ts`, and existing tests must not be modified unless explicitly requested.
- Pre-existing NaN capacity test in `src/filters.test.ts` is intentionally left failing; do not fix.
- Test pattern for regression: use an adapter whose explain promise never resolves, assert button disables, trigger reset, assert button re-enables and loading message clears.

## Open questions & assumptions

- Explanation adapter is an injectable dependency (used in tests via promise control); production adapter assumed to resolve normally.
- No `.bolt/prompt` exists yet; if added, it becomes authoritative and should not be duplicated here.