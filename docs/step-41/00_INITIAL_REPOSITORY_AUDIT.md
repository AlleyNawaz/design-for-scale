# 00 Initial Repository Audit

- Date: 2026-12-27
- Branch: `main`
- HEAD: `cf5234b0697926073bcf152e02f04e0fa09e99ddb719c31db3b816743bbfdebb`
- Working tree: Step 38, Step 39, and Step 40 changes are still uncommitted and must be preserved
- Method: inspect the live repository. Prior reports were used only as a map.

## Verdict

Design for Scale already teaches AI and machine learning. It does not yet have a connected AI engineering environment for transformers, RAG, agents, serving, evaluation, and production operations.

Step 18 added a Curriculum AI and ML tab, 35 AI courses (`AI-01` to `AI-35`), 54 labs, deterministic helpers in `src/domain/ai-ml-sim-engines.ts`, 18 Question Bank items in `src/data/qbank/shards/ai-ml-systems.ts`, 29 AI projects, 20 AI case studies, 64 diagrams, and a glossary. Canonical lessons `LES-126` to `LES-130` cover ML foundations, transformers, GPU serving, RAG, agents, evaluation, and AI security. Step 17 added vector search courses, labs, and local search projects. Step 32 published the engineering case library. Step 33 added Project Studio. Step 38 added the architecture workbench. Step 39 added synthetic SRE operations. Step 40 added the data platform route.

Those pieces are real. Most Step 18 labs are calculators or short simulators inside the Labs route. They do not give a learner one connected journey from tokenization through retrieval, generation, agents, serving, cost, evaluation, and observability.

Step 41 should connect those existing capabilities. It should not add another architecture editor, another learner dashboard, a live model provider, a real vector database, or a second AI lesson set.

## Existing coverage

| Area | Live status | Evidence |
| --- | --- | --- |
| AI curriculum | Present | `src/components/curriculum/ai-ml-view.tsx`, `src/data/ai-ml/` |
| AI labs | Present, mostly calculators | `AI_ML_LAB_SPECS`, 54 labs |
| AI simulators | Present, synthetic | `src/domain/ai-ml-sim-engines.ts` |
| Canonical AI lessons | Present | `LES-126` to `LES-130` |
| Vector search curriculum | Present | Step 17 `CRS-33`, `LES-124`, `LES-125`, `LES-066` |
| Question Bank AI | Present | `ai-0001` to `ai-0018` |
| Project Studio | Present | 25 published projects, draft video pipeline unpublished |
| Case library | Present | 15 published cases, 1 unpublished draft |
| Architecture workbench | Present, Step 38 local | Playground Simulate tab |
| SRE operations | Present, Step 39 local | `sre` route, synthetic telemetry |
| Data platform | Present, Step 40 local | `data` route, educational simulations |
| Learning paths | Present, no dedicated AI engineering path | `path-advanced-design` includes `CRS-35` |
| In-browser model runtime | Absent | No model SDK or local inference dependency in `package.json` |
| Auth and hosted backend | Absent | Static SPA. Step 37 local API is not a hosted production service |
| CI | Present locally | `.github/workflows/ci.yml` includes `validate:dataplatform`. Earlier step CI edits are uncommitted |

## Missing capabilities

- Dedicated AI engineering route that walks fundamentals, transformers, tokens, embeddings, RAG, agents, serving, evaluation, and operations
- Transformer visualization labeled as illustrative math, not a full neural network
- Tokenization and context-budget lab that labels approximate counts
- Embedding explorer with similarity, neighbors, and threshold
- Vector search comparison of exact versus approximate retrieval
- End-to-end RAG simulator with chunking, retrieval, rerank, context assembly, and evidence checks
- Advanced retrieval strategy exercises
- RAG evaluation lab with precision, recall, MRR, and faithfulness
- Prompt comparison against fixed criteria, labeled as simulated responses
- Safe agent loop with allowlisted tools, retries, max steps, and human approval
- Agent security scenarios that never execute payloads
- Inference serving, GPU memory, quantization, routing, and cost labs with explicit assumptions
- AI caching lab that warns about semantic false hits
- Evaluation and observability labs linked to Step 39
- Guardrail and fine-tuning comparison exercises
- Project Studio AI engineering projects
- Learning path and local progress

## Reusable systems

- Step 18 courses, labs, diagrams, glossary, and `ai-ml-sim-engines.ts`
- Step 17 vector search material and local search projects
- Canonical lessons `LES-126` to `LES-130`
- Existing Question Bank AI items
- Step 32 case library
- Step 33 Project Studio
- Step 38 workbench
- Step 39 SRE operations route
- Step 40 data platform patterns for labeled simulations and local progress
- Existing design system controls
- `dfs-learning-v2` mastery tracking for published lessons

## Architectural risks

- Presenting synthetic retrieval or prompt comparisons as real model inference
- Presenting approximate token counts as a specific tokenizer
- Claiming GPU benchmarks without hardware tests
- Duplicating Step 18 labs, vector search lessons, or the Playground canvas
- Adding a mobile navigation slot and crowding the seven-slot bar
- Inflating the Question Bank with near-duplicate AI questions
- Executing arbitrary tools, code, or external actions from an agent simulator
- Hardcoding provider prices as current
- Losing uncommitted Step 38 to Step 40 work

## Dependencies

No hosted model API is required. Educational simulations can run in the SPA. Local Node starters can support Project Studio. The browser SPA has no embedding model, tokenizer library, or GPU runtime, so every lab must say what it actually computes.

## Implementation priorities

1. Add a lazy AI engineering route that reuses Step 18 content and existing lessons.
2. Build deterministic labs for tokens, embeddings, vector search, RAG, agents, serving, GPU estimates, cost, cache, evaluation, and observability.
3. Keep every simulation labeled. Do not call a model provider.
4. Integrate Project Studio, the Question Bank, a learning path, and local progress.
5. Link AI observability to the existing Step 39 SRE route.
6. Validate, document the real implementation, and stop after Step 41.
