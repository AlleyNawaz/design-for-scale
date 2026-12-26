# 00 EXISTING LEARNING EXPERIENCE AUDIT

- **Date:** 2026-12-26
- **Branch:** `main`
- **HEAD at audit:** `156b4e6` (`docs: add 24 Step 28 reports...`)
- **Working tree at audit start:** clean, tracking `origin/main`

This audit records what the running application actually does before Step 29 work. Historical Step 26 counts were re-verified with `npm run validate:lessons`.

## 1. Verified curriculum inventory

Command: `npm run validate:lessons`

| Asset | Verified now | Step 26 baseline |
| --- | ---: | ---: |
| Approved curriculum lessons | 160 | 160 |
| Published structured lessons | 135 | 135 |
| Not started (`CRS-37`, `CRS-38`) | 25 | 25 |
| Code examples | 135 | n/a |
| Verified code examples | 128 / 135 | 128 / 135 |
| Diagrams | 149 | 149 |
| Exercises | 135 | 135 |
| Quiz items | 272 | 272 |
| Validator errors | 0 | 0 |

The published denominator for learner progress is **135**. Unpublished `LES-133` to `LES-157` are not available to learners.

A second lesson pool still exists: **13** legacy Level 4 deep lessons in `src/data/curriculum/lessons.ts`. The current dashboard uses this pool as its main completion denominator (`completedCount/ALL_LESSONS.length`). That is a real product gap. Structured `LES-xxx` lessons already record visits, completion, quizzes, and exercises in the same store, but the dashboard ignores them.

## 2. Step 28 dependency check

Step 28 reports (`docs/step-28/22_BACKEND_IMPLEMENTATION_SCORECARD.md`, `23_FINAL_HANDOFF_AND_NEXT_PHASE.md`) claim **LOCAL MULTI-USER IMPLEMENTATION COMPLETE**. Inspection of the repository confirms a narrower reality:

| Capability | Status | Evidence |
| --- | --- | --- |
| PostgreSQL/Supabase schema SQL | Present, not applied | `supabase/migrations/0001_multi_user_learning.sql` |
| RLS policies | Present in SQL only | `auth.uid() = user_id` |
| Repository contract + in-memory isolation | Present | `src/services/learning-repository.ts`, tests in `src/services/__tests__/learning-repository.test.ts` |
| `.env.example` | Present, empty | `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` unset |
| Live auth UI | Missing | No sign-in, sign-out, or session provider in `src/App.tsx` |
| Persistent learner profiles | Missing in the SPA | No profile store wired to UI |
| Database-backed progress | Missing | `LearningProvider` reads/writes `localStorage` key `dfs-learning-v2` |
| Quiz/exercise history in backend | Missing in the SPA | Quiz results collapse to `bestQuizPct` + `attempts`; exercises are a boolean ID list |
| Cross-device sync | Missing | No Supabase client, no sync UI |
| Frontend repository wiring | Missing | `src/App.tsx` never imports `learning-repository.ts` |

**Step 29 rule:** personalization must run on the existing local learning store. Do not invent accounts, display names from auth, or claim synchronization.

## 3. Current learner surfaces

### Homepage
`src/components/home/home-view.tsx` is a public marketing/learn surface. Start Learning opens `ALL_LESSONS[0]`. No account wall.

### Curriculum navigation
`CurriculumView` covers the roadmap, master tracker, structured courses, and later programme tabs. Structured lessons open through `StructuredLessonReader`.

### Lesson pages
- Structured reader: `visitLesson`, `markLessonCompleted`, `recordQuizAttempt`, `toggleExerciseCompleted`.
- Legacy reader: same four actions.
- Structured quiz submit is blocked until every question is answered.
- Unanswered questions therefore do not appear in submitted attempts for structured lessons.
- Exercise completion is **self-marked**. It is not auto-graded and is not server-executed.

### Learning progress store
`src/state/learning-store.tsx`:
- Persists `progress[lessonId] = { completed, bestQuizPct, attempts, lastViewedAt, completedAt }`.
- A quiz score `>= 80` also marks the lesson completed. Completion is therefore mixed with quiz success.
- `studyMinutesToday` increases by estimated lesson minutes or a fixed 5/10 minute increment. This is not measured attention.
- `studyDays` uses UTC dates (`toISOString().slice(0, 10)`), which can shift streaks near local midnight.
- Opening a lesson (`VISIT_LESSON`) does not add a study day. That part is already reasonable.
- `resetLearning` restores defaults.
- Anonymous public learning works with no registration.

### Quiz and exercise evidence
Available:
- Per-lesson best quiz percent and attempt count.
- Exercise IDs the learner marked done.
- QBank self-status `mastered` / `needs_review`.
- Interview self-score history.

Missing:
- Timestamped quiz attempt history.
- Per-question correctness history.
- Auto-graded exercise results.
- Activity timeline.

### Existing dashboard
`src/components/dashboard/dashboard-view.tsx` is a real local dashboard, not a placeholder. It shows:
- Recommended next lesson from weak quiz scores, then the active legacy path, then the first incomplete legacy lesson.
- Daily minute goal with a progress ring.
- Active `LEARNING_PATHS` selector (7 paths, all pointing at legacy lesson IDs).
- Weak topics when `bestQuizPct < 80`.
- Bookmarks and recently studied lessons.
- Honest content inventory from `runContentAudit()`.

Gaps versus Step 29:
- Denominator is 13 legacy lessons, not 135 published structured lessons.
- Weak-area copy can sound punitive (`fell below 80%`).
- Recommendation text claims "mastery updated" after a passing quiz.
- No structured-course paths grounded in `STRUCTURED_COURSES`.
- No goal CRUD, revision queue, quiz history, or activity history.
- No learner preferences beyond path and daily minutes.
- Resume uses recommendation, not necessarily the last accessed lesson.

### Search, notes, labs, interviews
These remain local-first and public. Notes and bookmarks persist in the same learning store.

### Authentication and profiles
None in the UI. Display name is unavailable unless the learner types one locally.

### Database schema
Step 28 tables cover profiles, preferences, lesson progress, quiz attempts, and exercise attempts. There are no tables for goals, sessions, mastery, or recommendations. Step 29 should derive dashboard summaries instead of adding unused backend tables while the SPA is disconnected from Postgres.

### Existing analytics and recommendations
Recommendation and weak-topic logic live inside `LearningProvider`, tightly coupled to React. Calculations are not independently unit-tested. `recharts` is already a dependency and is used by the capacity estimator, not the dashboard.

### Design system and responsive behavior
`DESIGN.md` tokens, `Button`, `Badge`, `ProgressRing`, Inter/JetBrains Mono, dark default theme. Dashboard uses the existing surface/border language. Mobile nav still omits some destinations; that is a pre-existing shell issue, not introduced here.

## 4. Real vs placeholder

| Feature | Real? |
| --- | --- |
| Lesson visit / complete / quiz / exercise persistence | Real, localStorage |
| Dashboard recommendation from quiz scores | Real, but legacy-pool only |
| Content inventory numbers | Real, computed |
| Daily study minutes | Placeholder-like: estimated, not measured |
| Streak | Real qualifying-day list, but UTC |
| Multi-user auth / profiles / sync | Not implemented in the product UI |
| AI tutor recommendations | Offline curriculum assistant exists; it is not used for dashboard ranking |
| Mastery distinct from completion | Not implemented |

## 5. Implementation dependencies for Step 29

1. Keep anonymous local learning. Do not add a fake login.
2. Build pure engines for progress, mastery, weak areas, recommendations, goals, streaks, revision, and history.
3. Extend `dfs-learning-v2` with defaulted fields so existing saved progress still loads.
4. Treat 135 published structured lessons as the curriculum denominator.
5. Keep the 13 legacy lessons as a separate labeled pool.
6. Record quiz attempts going forward; reconstruct at most one legacy aggregate per lesson when history is empty.
7. Label exercise evidence as self-reported.
8. Persist goals, revision marks, preferences, optional sessions, and activity locally.
9. Do not load unpublished lessons into progress percentages or recommendations.
10. Tests must use hand-calculated fixtures, not only the engine compared with itself.

## 6. Gaps that remain after this audit

- Live PostgreSQL, auth, and cross-device isolation journeys cannot be executed until external credentials exist.
- Shared-device account isolation cannot be proven without accounts.
- Browser screenshot QA may still be blocked if no Chromium binary is available.
