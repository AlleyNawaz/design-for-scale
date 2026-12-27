# Step 56 Technical Architecture

## Route

The Backend route is lazy loaded from `src/App.tsx`. Desktop navigation labels it Backend. Learners can also open it from Learn, search, or Curriculum.

Mobile navigation stays at seven slots: Home, Dash, Learn, Practice, Labs, Build, Prep. The Learn slot highlights for the `backend` route.

Route id `backend` stays distinct from that seven-slot mobile navigation.

## Domain

Educational engines live in `src/domain/backend-engineering/`. Progress uses `dfs-backend-engineering-v1`. Error-boundary reset clears that key.

The route reuses published lessons, Project Studio, cases, the Question Bank, and Knowledge Workspace. It does not add a second notes system, assessment engine, or Studio system.

Learner lesson progress stays in `dfs-learning-v2`. Studio progress stays in `dfs-projects-portfolio-v1`.

## Content registration

Question Bank items live in `src/data/qbank/backend-engineering-items.ts` and are spread into existing subject shards: web-backend, api-design, security, dbms-sql, distributed-systems, sre, high-level-design, low-level-design, programming-languages, and cloud-devops.

Cases live in `src/data/engineering-cases/backend-engineering.ts`. Studio records live in `src/data/studio-projects/backend-engineering.ts`.

Search discovers the Backend route through the palette command. Published cases and Studio projects are indexed from the existing search indexes. Route modules are not LessonV2 search records.

## Validation

`scripts/validate-backendengineering.mjs` runs the backend engine and journey tests. CI runs `validate:backendengineering` after `validate:frontendengineering`.

## Limits

The web app does not execute learner Studio code, connect to a real database, Redis, queue, identity provider, payment processor, or cloud deploy. Account sync is blocked. Step 28 backend contracts and the Step 37 local `/api/v1` process remain separate from this learning route. The local developer API is not a hosted learner backend.
