# Step 57 Technical Architecture

## Route

The Math route is lazy loaded from `src/App.tsx`. Desktop navigation labels it Math. Learners can also open it from Learn, search, or Curriculum.

Mobile navigation stays at seven slots: Home, Dash, Learn, Practice, Labs, Build, Prep. The Learn slot highlights for the `math` route.

Route id `math` stays distinct from that seven-slot mobile navigation.

## Domain

Educational engines live in `src/domain/mathematics-engineering/`. Progress uses `dfs-mathematics-v1`. Error-boundary reset clears that key.

The route reuses published lessons, Project Studio, cases, the Question Bank, and Knowledge Workspace. It does not add a second notes system, assessment engine, Studio system, or math renderer.

Learner lesson progress stays in `dfs-learning-v2`. Studio progress stays in `dfs-projects-portfolio-v1`. Route evidence is not merged into dashboard mastery.

## Content registration

Question Bank items live in `src/data/qbank/mathematics-engineering-items.ts` and are spread into existing subject shards: dsa, cs-architecture, programming-languages, security, ai-ml-systems, dbms-sql, computer-networking, and sre.

Cases live in `src/data/engineering-cases/mathematics-engineering.ts`. Studio records live in `src/data/studio-projects/mathematics-engineering.ts`.

Ten learning paths were added: `path-math-foundations`, `path-math-logic`, `path-math-probability`, `path-math-graphs`, `path-math-number-theory`, `path-math-linear-algebra`, `path-math-algorithms`, `path-math-theory`, `path-math-crypto`, and `path-math-interview`. Live structured path count is 150.

Search discovers the Math route through the palette command. Published cases and Studio projects are indexed from the existing search indexes. Route modules are not LessonV2 search records.

## Validation

`scripts/validate-mathematics.mjs` runs the mathematics engine and journey tests. CI runs `validate:mathematics` after `validate:backendengineering`.

## Limits

The web app does not execute learner Studio code, run a computer-algebra system, run a production cryptographic library, or run a SAT competition solver. Account sync is blocked. No KaTeX dependency was added. Equations use plain-text notation.
