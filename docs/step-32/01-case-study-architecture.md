# 01 Case Study Architecture

- Date: 2026-12-26
- Decision: extend the existing platform with one engineering case library. Keep the older catalogs.

## Why this shape

The audit found several case pools already in the product: playground prompts, five topology briefs, eight deep interview guides, specialist satellite catalogs, SRE cases, and Step 30 written design labs. Creating a second CMS, or publishing unfinished `LES-133` through `LES-157`, would duplicate lesson records and mix two quality bars.

Step 32 therefore adds a typed library with its own identifiers, publication status, and reader. Older catalogs remain available.

## Content model

File: `src/domain/engineering-case.ts`

Each `EngineeringCaseStudy` records:

- `id` matching `ecs-[a-z0-9-]+`
- title, short description, domain, difficulty
- learning objectives, prerequisites, estimated reading time
- technical concepts and architecture components
- related published lesson IDs, learning path IDs, glossary terms, and practice lab IDs
- practical challenges and assessment questions
- references and publication status
- evidence class and claim kinds
- architecture, diagrams, decision records, scaling notes, and failure scenarios
- optional incident analysis, capacity exercise, and cost exercise
- follow-up case IDs and a study sequence
- organization, where a documented source names one
- architecture type, used by library filters

## Evidence and publication

Evidence classes:

- `documented_incident`
- `documented_historical_paper`
- `documented_product_docs`
- `documented_public_api`
- `hypothetical_scenario`

Claim kinds:

- verified public fact
- engineering interpretation
- educational assumption
- hypothetical example

Publication statuses: `draft`, `in_review`, `published`, `unpublished`.

Public surfaces use `isPublicCase`, which returns true only for `published`. The library, reader, and search index all call that rule. A draft such as `ecs-draft-video-pipeline` stays in the authored collection and stays out of the public library, search, and reader.

## Storage and loading

Cases are authored as TypeScript modules:

- `src/data/engineering-cases/documented-incidents.ts`
- `src/data/engineering-cases/documented-systems.ts`
- `src/data/engineering-cases/hypothetical.ts`
- `src/data/engineering-cases/index.ts`
- `src/data/engineering-cases/search-index.ts`

The library view and reader are lazy routes in `src/App.tsx`. Search uses a compact published index so the palette does not need the full case text.

## Learner surfaces

- Desktop navigation adds Cases.
- Home, Curriculum, and the search jump list open the library.
- Opening a case uses route `case`.
- Related lessons open the existing lesson reader and return to the case.
- Challenges save through the existing `designLabSubmissions` store.
- Related Practice labs open the existing Practice design tab.
- Mark studied reuses `completedCaseStudies` on `dfs-learning-v2`.

## What this architecture does not replace

- Playground `CASE_STUDY_CATALOG_40`
- Five topology briefs in `src/data/curriculum/case-studies.ts`
- Eight deep guides in `src/data/case-studies-deep.ts`
- Specialist satellite catalogs
- Step 30 design labs
- Canonical unpublished lessons `LES-133` through `LES-157`

Those records stay. The new library is the study experience for the selected engineering cases.
