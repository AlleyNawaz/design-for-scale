# 00 Platform and Backend Readiness Audit

- Date: 2026-12-26
- Branch: `main`
- HEAD at audit: `156b4e6`
- Scope: Steps 26 through 36, plus live source for identity, persistence, APIs, Studio, progress, assessment, knowledge workspace, collaboration, notifications, admin, errors, logging, and deployment
- Method: inspect the live repository. Prior step reports were used only as a map.

## Verdict

Design for Scale does not have a live HTTP backend suitable for external integrations.

The product is a local-first React 19, Vite 6, TypeScript 5.8, and Tailwind CSS v4 SPA. Anonymous public learning works in the browser. Learner progress, studio notes, collaboration notes, and knowledge workspace records live in `localStorage`. Static hosting through `vercel.json` rewrites unknown paths to `index.html`.

Step 28 through Step 36 added schema, repository contracts, and isolated tests. Live inspection confirms that this foundation is still unwired:

- `package.json` has no server framework, Supabase client, auth SDK, or API script.
- `.env` and `.env.local` are absent. `.env.example` values are empty.
- `LearningRepository`, `IsolatedMemoryCollaborationRepository`, and the knowledge repository are used by tests, not by the SPA.
- There is no login UI, account session, shared database, notification service, or admin console.
- There are no existing HTTP API endpoints to reuse.

A production public developer API cannot be claimed from the current deployment. Step 37 can still add a local, testable integration boundary that serves published catalog data and documents blocked production capabilities honestly.

## Live capability map

| Capability | Live status | Evidence |
| --- | --- | --- |
| HTTP API | Absent | No `node:http` server, no `/api` route, no Vite proxy |
| Authentication | Absent | No login UI. Auth docs from Step 28 remain unwired |
| Authorization | Browser-local only | Shared-device isolation cannot be proven without accounts |
| User identity | Absent | No user table, session, or profile surface |
| Database persistence | Unapplied schema only | `0001`, `0002`, and `0003` migrations exist. No live database |
| Learner progress | Browser `dfs-learning-v2` | SPA is not connected to `LearningRepository` |
| Assessment records | Browser-local | Assessment validators and quiz logs stay in the SPA store |
| Project Studio | Browser `dfs-projects-portfolio-v1` | Published project definitions are static TypeScript |
| Knowledge workspace | Browser `dfs-knowledge-v1` plus lesson notes in `dfs-learning-v2` | Private by default. Public search indexes official content only |
| Collaboration | Browser `dfs-collaboration-v1` | Live groups, invitations, and notifications are disabled |
| Notifications | Absent as a platform service | Collaboration UI states accounts are not configured |
| Admin | Absent | No admin routes or operator console |
| Error handling | SPA error boundary | No API error contract |
| Logging | Browser console and test output | No request IDs or API metrics |
| Deployment | Static SPA on Vercel | Rewrites send application routes to `index.html` |
| CI | GitHub Actions Node 22 | Validators, typecheck, lint, tests, build, smoke |

## What previous milestones actually left

| Step | Claimed direction | Live remainder |
| --- | --- | --- |
| 26 | Backend-free SPA | Still true for the shipped frontend |
| 27 | Static release readiness | Deployment remains a static SPA |
| 28 | Multi-user backend foundation | Migration, `.env.example`, and repository contracts. Live DB, auth, and sync blocked |
| 29 to 34 | Learning, assessment, curriculum, cases, Studio, practices | Browser-local product features |
| 35 | Collaboration | Local Collab hub. Unapplied `0002`. Isolated repository tests only |
| 36 | Knowledge workspace | Local Notes workspace. Unapplied `0003`. Live sync blocked |

Do not treat milestone prompts as implemented features.

## Existing API patterns to reuse

There is no HTTP API pattern. The reusable contracts are:

1. Typed TypeScript domain modules and Zod schemas.
2. Publication helpers such as `isPublicCase` and `isPublicStudioProject`.
3. Compact published indexes such as `PUBLISHED_LESSON_SEARCH_INDEX`.
4. Isolated repository tests that deny another actor access.
5. Honest UI copy when a live backend capability is unavailable.

Step 37 should not introduce Express, Fastify, or a second frontend data architecture. A local Node HTTP process using built-in `node:http` can wrap the existing published catalogs.

## Data that may be public

These records are already available to anonymous learners in the SPA:

- Published lesson metadata and published lesson teaching content
- Structured learning paths and published courses
- Roadmap topics
- Published engineering case studies
- Published Project Studio definitions
- Curriculum glossary entries

Unpublished lessons `LES-133` through `LES-157` are excluded from `PUBLISHED_LESSON_SEARCH_INDEX`. Draft studio and case records stay unpublished.

## Data that must stay private

- Lesson notes, topic notes, bookmarks, quiz history, and study sessions in `dfs-learning-v2`
- Studio progress and private portfolio notes in `dfs-projects-portfolio-v1`
- Practices progress in `dfs-practices-v1`
- Collaboration notes in `dfs-collaboration-v1`
- Knowledge workspace records in `dfs-knowledge-v1`

Those stores are browser-local. Exposing them through a public API would invent multi-user access that the product does not have.

## Suitability for external integrations

| Requirement | Ready now | Blocked |
| --- | --- | --- |
| Serve published catalog JSON | Yes, from existing TypeScript sources in a local process | Production HTTP hosting |
| Personal access tokens for a shared learner store | Local test store only | Live accounts and database |
| Read a learner's SPA progress remotely | No | SPA stores are not a server API |
| Webhooks for live team invitations | No | Live teams and notifications do not exist |
| GitHub OAuth account linking | No | No OAuth app, no client secret, no authorization to create one |
| Distributed rate limiting | No | A local process can only enforce process-local limits |

## Safe Step 37 boundary

1. Document the blocked production backend.
2. Implement a local Node HTTP API for published public catalogs.
3. Implement hashed personal access tokens, scopes, and owner checks against a local platform store used by tests and `npm run api`.
4. Do not present the local platform store as the browser learning store.
5. Sign local webhooks with HMAC-SHA256 and document at-least-once delivery.
6. Keep GitHub account connection unavailable until OAuth is configured with explicit authorization.
7. Keep the SDK inside the repository and unpublished.
8. Add an unapplied `0004` schema for a future live backend.

## Unsafe work that must not ship

1. A claim that Vercel currently hosts `/api/v1`.
2. Fake connected integrations or fake GitHub accounts.
3. Public endpoints that read another learner's notes, progress, or tokens.
4. Plaintext API secrets in storage, logs, URLs, or errors.
5. Administrative operations on public routes.
6. Exactly-once webhook claims or distributed rate-limit claims.
