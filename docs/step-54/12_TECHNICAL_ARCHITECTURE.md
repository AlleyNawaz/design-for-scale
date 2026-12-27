# Step 54 Technical Architecture

## Route

The Mobile route is lazy loaded from `src/App.tsx`. Desktop navigation labels it Mobile. Learners can also open it from Learn, search, or Curriculum.

Mobile navigation stays at seven slots: Home, Dash, Learn, Practice, Labs, Build, Prep.

## Domain

Educational engines live in `src/domain/mobile-engineering/`. Progress uses `dfs-mobile-engineering-v1`. Error-boundary reset clears that key.

The route reuses published lessons, Project Studio, cases, the Question Bank, and Knowledge Workspace. It does not add a second notes system, assessment engine, or Studio system.

## Content registration

Question Bank items live in `src/data/qbank/mobile-engineering-items.ts` and are spread into existing subject shards. Cases live in `src/data/engineering-cases/mobile-engineering.ts`. Studio records live in `src/data/studio-projects/mobile-engineering.ts`.

## Validation

`scripts/validate-mobileengineering.mjs` runs the mobile engine and journey tests. CI runs `validate:mobileengineering` after `validate:softwarearchitecture`.

## Limits

The web app does not execute learner Studio code, contact a push provider, sign an app, or publish to a store. Account sync is blocked.
