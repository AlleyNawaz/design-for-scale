# 00 Assessment System Audit

- **Date:** 2026-12-26
- **Branch:** `main`
- **HEAD:** `156b4e6`
- **Working tree:** Step 29 changes remain uncommitted. This audit was written before Step 30 implementation.
- **Method:** Read actual source, validators, persistence, and UI. Previous milestone reports were consulted, then checked against code.

## 1. What already exists

### 1.1 Published lesson quizzes

Structured lessons (`src/data/lessons-v2/shards/*.ts`) contain **135 published lessons**, **272 quiz items**, and **135 exercises**. Schema: `LessonQuizItemSchema` in `src/domain/lesson-v2-schema.ts`.

- Type: single-choice only. Options: 3 to 5. `correctIndex` is stored on the client.
- Evaluation: `structured-lesson-reader.tsx` and `lesson-reader.tsx` compare `answers[q.id] === q.correctIndex`.
- Submit is disabled until every question has an answer.
- After submit, changing an answer sets `submitted` back to false and hides the result.
- In-progress answers live in React state only. Refresh loses the attempt.
- `recordQuizAttempt` stores lesson-level score, correct count, total count, and best score in `localStorage` key `dfs-learning-v2`.
- Per-question outcomes are not stored. Mistake review by question is therefore impossible today.
- Client-side scoring is the only live path. `scoreQuizAnswers()` in `src/services/learning-repository.ts` is unused by the SPA.

Legacy deep lessons: 13 lessons, 5 quiz items each (65 items after enrichments). Same radio UI and client scoring.

### 1.2 Practical exercises

Structured exercises include prompt, requirements, hints, evaluation criteria, and a worked solution. Completion is a self-mark toggle (`toggleExerciseCompleted`). The platform does not inspect the learner draft.

Structured reader currently reveals **all hints at once**. Legacy `ExerciseCard` already reveals hints one at a time.

### 1.3 Question Bank

`src/domain/qbank-schema.ts` defines 19 subjects, 4 difficulties, 12 explanatory question types, provenance, status, and a 15-section answer.

Measured from shards:

- Total: **231**
- Published: **231**
- Related lesson IDs present: **213**. Empty: **18**
- Difficulties: beginner 51, intermediate 106, advanced 49, expert 25
- Types include conceptual, comparison, architecture, scenario, SQL, coding, debugging, and others
- These items are **not auto-scored**. Practice mode lets the learner write a draft, then reveal the full answer. Mastery is a self-mark (`mastered` / `needs_review`).

Existing validators:

- Domain: `validateQuestionBank()` (schema, depth, code for coding/SQL/algorithm, sources, dashes, filler, Jaccard duplicates)
- CLI: `npm run validate:qbank` currently checks IDs, dashes, banned phrases, and counts. It does **not** import the TypeScript validator.

### 1.4 Coding challenges

Career Prep ships **60 coding problems** in **Non-Execution Mode**. The UI states that untrusted code is not executed. **12** reference implementations run via `npm run test:examples` (`examples/coding-interview/`).

No browser compiler, no backend sandbox, no isolated microVM. Step 23 documented this honestly.

### 1.5 System design practice

- System Design Workbench in Playground (capacity, topology, architecture review)
- **45** system design lab specs in `src/data/system-design/labs.ts`
- `runGenericSdLab()` has specialized math for a subset of labs (capacity 5-10, stampede 18, token bucket 20, quorum 24, hashing 26, fan-out 37, geohash 42). Most remaining labs fall through to a generic serial-availability formula. That is a simulation quality gap, not a fake compiler.

### 1.6 Interactive simulations

Core labs in `src/components/labs/` plus track suites. Deterministic engines exist in `lab-engines.ts`, `ds-sim-engines.ts`, `sd-sim-engines.ts`, and related files. Labs have tests (`db-labs`, `ds-labs`, `scalability-labs`, and others).

Caching lab already shows hits, misses, LRU/LFU eviction, stampede, and hit ratio. It does **not** model TTL expiration. Reset currently clears entries rather than restoring the initial working set.

Replication/partition lab models sync/async writes, pending replica ops, and flush of lag.

### 1.7 Progress, auth, and persistence

- Anonymous learning works with no login wall.
- Persistence is browser `localStorage` (`dfs-learning-v2`, plus career/workbench/projects/leadership keys).
- Step 28 Postgres/RLS schema and `IsolatedMemoryRepository` exist. They are **not wired** to the UI. No live auth.
- Step 29 added quiz attempt log, activity, revision queue, weak areas, and mastery estimates from lesson-level quiz scores.
- No admin CMS. Content is typed modules plus CI validators. Step 26 documented this.

### 1.8 Navigation

Practice is split across Curriculum lessons, Labs, Interviews (QBank, coding, diagnostic), Dashboard practice tab, and Playground. There is no unified Practice route.

## 2. Problems identified

| Area | Finding | Severity |
| --- | --- | --- |
| Evaluation | Lesson quizzes are single-choice only. No multi-select, ordering, matching, short answer, or numerical scoring. | High |
| Evaluation | Scoring is duplicated in two readers. Unanswered questions cannot be submitted, so a skipped question is blocked rather than scored as unanswered. | Medium |
| Persistence | Quiz answers are lost on refresh. | High |
| Mistake review | Only lesson-level scores exist. Incorrect question IDs are not stored. | High |
| QBank | Self-mark is treated like assessment. "Mark mastered" does not evaluate an answer. | High |
| QBank links | 18 published questions have empty `relatedLessonIds`. | Medium |
| Quiz quality | 17 quiz items use joke distractors (`Saves CSS`, `Slow DNS`, `Stores rows in CSS`, `Improves CSS layout`, and similar). | High |
| Quiz quality | 3 explanations are too short to teach the concept. | Medium |
| Hints | Structured exercises dump every hint at once. | Medium |
| Coding | No execution sandbox. Any new UI must keep that claim honest. | High |
| SD labs | Many of the 45 lab specs share a generic availability simulation unrelated to the named lab. | High |
| Caching lab | No TTL/expiration path. Reset empties the cache instead of restoring the starting state. | Medium |
| Admin | No safe web admin. Adding hidden buttons would be insecure. | Documented |
| Backend | Server-side scoring cannot be claimed for live learners. | Blocked by missing live backend |
| Validation | `validate:qbank` CLI is weaker than the domain validator. Lesson quiz validation does not flag joke distractors or short explanations. | Medium |
| Accessibility | Quiz radios work, but there is no question navigator, unanswered summary, or review mark. | Medium |
| Analytics | Step 29 analytics use lesson scores, not question outcomes. Mastery must stay distinct from quiz completion. | Medium |

## 3. Representative content review

Manual inspection covered:

- Structured quizzes across AI, data engineering, search, security, databases, networking, SRE, and leadership shards (sample, not all 272)
- QBank `db-0001` and `oop` items
- Coding problem `cp-001`
- Caching lab, replication lab, system design lab suite
- Both lesson readers and QBank practice mode

Findings from that sample:

- Many lesson quizzes test a real distinction, but joke distractors make several items too easy.
- QBank explanations are generally deep. The QBank is an interview study bank, not an auto-graded assessment.
- Coding UI is honest about non-execution.
- System design lab titles often promise a named simulation while the engine returns generic availability.
- Not every question in the bank was manually reviewed.

## 4. What can be improved instead of replaced

Keep:

- Published lessons, quizzes, exercises, QBank, labs, career coding bank, progress, anonymous access, Step 29 analytics
- Existing lesson quiz IDs and URLs/in-app lesson routes
- Non-execution coding policy unless a real sandbox exists
- Step 29 history as the evidence source for adaptive practice

Add or strengthen:

- Shared evaluation engine
- Quiz session recovery and per-question outcomes
- Unified practice hub connected to lessons
- Explainable adaptive selection from real evidence
- Stronger validation
- Honest coding and system design practice with rubrics
- Simulation fixes where current models are incomplete
- Mistake review using stored outcomes

## 5. Constraints for implementation

- Do not invent a second backend.
- Do not claim server evaluation while the SPA remains local-first.
- Do not execute untrusted learner code on the app server.
- Do not generate hundreds of new QBank items.
- Do not treat missing learner history as poor performance.
- Anonymous practice must remain available.
- Live browser screenshot QA is blocked until a browser binary exists. Use jsdom journeys and say so.
