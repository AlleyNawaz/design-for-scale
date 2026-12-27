# Step 55 Technical Architecture

## Route

The Frontend route is lazy loaded from `src/App.tsx`. Desktop navigation labels it Frontend. Learners can also open it from Learn, search, or Curriculum.

Mobile navigation stays at seven slots: Home, Dash, Learn, Practice, Labs, Build, Prep. The Learn slot highlights for the `frontend` route.

Route id `frontend` stays distinct from that seven-slot mobile navigation.

## Domain

Educational engines live in `src/domain/frontend-engineering/`. Progress uses `dfs-frontend-engineering-v1`. Error-boundary reset clears that key.

The route reuses published lessons, Project Studio, cases, the Question Bank, and Knowledge Workspace. It does not add a second notes system, assessment engine, or Studio system.

## Content registration

Question Bank items live in `src/data/qbank/frontend-engineering-items.ts` and are spread into existing subject shards. Cases live in `src/data/engineering-cases/frontend-engineering.ts`. Studio records live in `src/data/studio-projects/frontend-engineering.ts`.

Search discovers the Frontend route through the palette command. Published cases and Studio projects are indexed from the existing search indexes. Route modules are not LessonV2 search records.

## Validation

`scripts/validate-frontendengineering.mjs` runs the frontend engine and journey tests. CI runs `validate:frontendengineering` after `validate:mobileengineering`.

## Limits

The web app does not execute learner Studio code, run a browser engine, measure Core Web Vitals, or test a live website. Account sync is blocked. Learner lesson progress stays in `dfs-learning-v2`.
