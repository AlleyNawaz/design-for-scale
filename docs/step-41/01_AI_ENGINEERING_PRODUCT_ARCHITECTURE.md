# 01 AI Engineering Product Architecture

Date: 2026-12-27

## Decision

Step 41 adds a lazy `ai` route. It does not add a second architecture editor, a live model provider, a tokenizer library, an embedding service, a vector database, or a GPU runtime.

## Surfaces

- `src/components/ai-engineering/ai-engineering-view.tsx`: connected learning labs
- `src/domain/ai-engineering/`: deterministic engines, curriculum notes, and local progress
- Existing Step 18 AI courses and labs remain in Curriculum
- Existing Step 17 vector search lessons remain the canonical search material
- Project Studio, cases, Question Bank, SRE operations, and the workbench are reused

## Persistence

Learner lab progress is stored in `dfs-ai-engineering-v1`. Public learning does not require login. There is no account sync.

## Honesty rules

Every lab labels educational simulation, approximate tokens, learner-supplied prices, or mathematical GPU estimates. Simulated answers are not live model output.
