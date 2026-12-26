# 00 Existing Platform and Collaboration Audit

- Date: 2026-12-26
- Branch: `main`
- HEAD at audit: `156b4e6`
- Scope: Steps 26 through 34, plus live source for identity, persistence, authorization, projects, assessment, and moderation
- Method: inspect the live repository. Prior step reports were used only as a map.

## Verdict

Design for Scale remains a local-first React SPA. Anonymous public learning works in the browser. There is no live multi-user backend.

Step 28 added a PostgreSQL/RLS migration, `.env.example`, and `LearningRepository`. Live inspection confirms that foundation is still unwired:

- `package.json` has no Supabase, auth, or database client.
- `.env` and `.env.local` are absent. `.env.example` values are empty.
- `LearningRepository` is imported only by its unit tests.
- The SPA learning store still writes `dfs-learning-v2`.
- There is no login, account, profile, group, discussion, invitation, notification, admin, or moderation UI.

Step 35 must not present hardcoded users or local-only notes as a real multi-user community. Live collaboration that needs identity, membership, invitations, private workspaces, notifications, and moderation stays blocked until auth and a shared database are provisioned and wired.

Safe work that can ship now:

1. Honest architecture, schema, and authorization contracts for future collaboration.
2. Isolated in-memory repository tests that prove cross-user denial with two actor IDs.
3. Local educational collaboration: activities, team-workflow teaching, peer-review practice, personal studio planning, lesson reflection, and official knowledge notes.
4. UI that states live groups, discussions, teams, notifications, and moderation are unavailable.

Unsafe work that must not ship:

1. Fake users, fake membership, or fake activity.
2. A second insecure backend.
3. Claims that Journeys A through F succeeded as live two-person browser sessions.

## Platform constraints that shape Step 35

| Constraint | Live evidence |
| --- | --- |
| Stack | React 19, Vite 6, TypeScript 5.8, Tailwind CSS v4 SPA. No new backend framework. |
| Auth | No auth SDK, no login UI, no session. Step 28 delegated credentials to managed auth and never wired it. |
| Accounts | No account lifecycle in the SPA. `user_profiles` exists only in unapplied SQL. |
| Database | `supabase/migrations/0001_multi_user_learning.sql` is the only migration. It has not been applied from this workspace. |
| Authorization | SQL RLS is `auth.uid() = user_id` on five learning tables. Runtime enforcement exists only in `IsolatedMemoryRepository` tests. |
| Learner profiles | No profile UI. Portfolio entries are private by default in `dfs-projects-portfolio-v1`. |
| Learning progress | `dfs-learning-v2`. Publication remains 135 of 160. Unpublished lessons stay `LES-133` through `LES-157`. |
| Project Studio | 15 published studio projects plus draft `stu-draft-video-pipeline`. Progress lives on the portfolio key. |
| Portfolios | Step 22 portfolio builder, fact-only, private by default. No public profile page. |
| Assessment | Local practice and quiz engines. No server scoring in the SPA. |
| Learning paths | Structured paths, including `path-professional-practices`. |
| Code review exercises | Practices hub review fixtures and `prc-as-review`. Local comments. No forge. |
| Engineering workflow content | Step 34 Practices topics, including team communication and branching. Simulations do not run Git or CI. |
| Notifications | No notification system. Sonner is used only for local UI toasts. |
| Admin | No authenticated admin CMS. Step 30 documented that hidden buttons are not authorization. |
| Moderation | None. |
| Routing | In-memory SPA routes. No URL collaboration routes. |
| Search | Client search over official content. No private collaboration index. |
| Mobile nav | Seven slots. Practices highlights under Learn. |

## Steps 26 through 34, as they affect collaboration

- Step 26 audited product maturity, admin absence, privacy, and search. It did not add community features.
- Step 27 prepared static launch readiness. No multi-user services.
- Step 28 designed a personal learning backend. Schema covers `user_profiles`, `user_preferences`, `learning_progress`, `quiz_attempts`, and `exercise_attempts`. It does not include groups, discussions, teams, reviews, notifications, reports, or moderation. Live auth, migration apply, and sync remain blocked on external credentials.
- Step 29 added a local learner dashboard. Analytics stay in the browser. Account isolation cannot be proven without accounts.
- Step 30 added assessment. Admin operations remain absent. Server scoring remains blocked.
- Step 31 improved published curriculum and glossary. Collaboration is not a curriculum surface.
- Step 32 added engineering cases. Challenges are local written work.
- Step 33 added Project Studio as the only long-form project system. Status can be `submitted_for_review`, but that status is a local studio flag, not a peer assignment.
- Step 34 added professional practices, including review and team communication exercises. Those exercises stay local and honest.

## Existing collaboration capabilities

| Capability | Status |
| --- | --- |
| Authentication | Absent in the running app |
| User accounts | Absent in the running app |
| Database persistence for learners | Local storage only |
| Cross-user authorization | Not available in the SPA |
| Learner profiles | Absent |
| Learning groups | Absent |
| Technical discussions | Absent |
| Lesson discussions | Absent |
| Project teams | Absent |
| Peer review between learners | Absent. Local review practice exists in Practices |
| Community knowledge | Absent |
| Notifications between users | Absent |
| Moderation | Absent |
| Admin tools | Absent |
| GitHub or forge integration | Absent. Must not be claimed |

## Backend readiness assessment

| Check | Result |
| --- | --- |
| Live PostgreSQL | Not provisioned from this workspace |
| Live auth | Not configured |
| SPA connected to `LearningRepository` | No |
| Collaboration tables | Do not exist yet |
| Cross-user API | Does not exist |
| Email notifications | Not configured |
| File uploads | Not present. Step 35 must not add executable uploads |

Conclusion: the backend does not currently support real multi-user collaboration. Step 35 may extend the unapplied schema and isolated authorization tests. It may ship local educational collaboration. It must not claim a live community.

## What Step 35 will not do

- It will not invent learner activity.
- It will not add a parallel backend.
- It will not publish unpublished lessons.
- It will not treat popular local notes as verified knowledge.
- It will not start Step 36.
