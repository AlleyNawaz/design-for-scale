# Technical Architecture

Step 48 follows the dedicated-route pattern used by Steps 39 through 47.

## Files

- Domain engines: `src/domain/algorithm-engineering/`
- View: `src/components/algorithm-engineering/algorithm-engineering-view.tsx`
- Tests: `src/domain/__tests__/algorithm-engineering.test.ts` and `algorithm-engineering-journeys.test.tsx`
- Validator: `scripts/validate-algorithmengineering.mjs`
- Progress key: `dfs-algorithm-engineering-v1`

## Separation

Algorithm implementations live in domain modules. The view parses bounded input, calls those engines, and renders traces. Presentation components do not own sort, graph, or DP logic.

## Reuse

The route reuses published lessons, existing hash and B+ tree labs, database and language routes, cases, Studio, the Question Bank, notes, Curriculum, search, and desktop navigation. Mobile navigation stays at seven slots.

## Limits

The route is local-first. There is no hosted learner API. Progress stays in localStorage.
