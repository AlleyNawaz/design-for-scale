# 17. API and Service Contracts

Project: Design for Scale
Phase: 02 (Architecture Specification)
Baseline commit: `d61c38c`

---

## 1. Current Phase vs Future Backend

Today (Phase A), Design for Scale runs as a local-first React SPA using pure domain modules (`src/domain/*`), dynamic TypeScript shard imports (`src/data/qbank/shards/*`), and Zod-validated `localStorage` (`dfs-workbench-v1`, `dfs-learning-v2`).

This document defines the canonical service contracts for **Phase B** (optional backend using PostgreSQL, authenticated sessions, and server-side search). Implementing these exact contracts lets the UI migrate cleanly from local repositories to HTTP API calls via a thin adapter interface without rewriting React views.

## 2. General API Conventions

- **Base path:** `/api/v1` (versioned in URL path; breaking changes require `/api/v2`).
- **Format:** JSON (`Content-Type: application/json; charset=utf-8`).
- **IDs:** Stable string slugs for public curriculum/QBank records (e.g., `db-0005`, `indexing-bplus-trees`) and UUID v4 for user-owned records (notes, attempts, blueprints).
- **Timestamps:** ISO 8601 UTC strings (e.g., `2026-12-25T18:00:00Z`).
- **Pagination:** Keyset/cursor pagination for feeds and large QBank queries (`?limit=25&cursor=<opaque>`); bounded offset pagination allowed only where total page jump is needed (`limit <= 50`).
- **Validation:** Every request body and query string is parsed strictly with shared Zod schemas. Unknown keys rejected on mutating endpoints.
- **Idempotency:** `POST` creation endpoints that can be retried by flaky mobile networks accept `Idempotency-Key` header (stored for 24 hours).

## 3. Standard Response and Error Envelope

Success response:
```json
{
  "data": {},
  "meta": {
    "nextCursor": "eyJpZCI6ImRiLTAwMjUifQ",
    "totalEstimate": 10200,
    "requestId": "req_01j8z4k2"
  }
}
```

Error response:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The limit query parameter must be between 1 and 50.",
    "details": [{ "field": "limit", "issue": "Too big: expected <=50" }],
    "requestId": "req_01j8z4k2"
  }
}
```

| HTTP Status | Error Code | When Used |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Malformed JSON, invalid query, failed Zod schema |
| 401 | `UNAUTHENTICATED` | Missing, expired, or revoked session cookie |
| 403 | `FORBIDDEN` | Valid session attempting to access another user's record or admin endpoint |
| 404 | `NOT_FOUND` | Unknown slug, archived non-public ID, or non-existent user record |
| 409 | `CONFLICT` | Duplicate email, stale `updatedAt` version mismatch (`If-Match` / optimistic lock) |
| 422 | `POLICY_VIOLATION` | Valid shape but disallowed action (e.g., unverified provenance URL on publish) |
| 429 | `RATE_LIMITED` | Exceeded per-IP or per-user bucket; includes `Retry-After` header |
| 500 | `INTERNAL_ERROR` | Unexpected server fault; internal stack traces never exposed to client |

## 4. Authentication and Profile Endpoints

All browser sessions use `HttpOnly`, `Secure`, `SameSite=Lax` cookies backed by hashed opaque tokens in the `sessions` table.

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Create account (email, password min 10 chars, displayName); returns safe user profile |
| `POST` | `/api/v1/auth/login` | Public | Verify credentials with Argon2id; rotate session cookie |
| `POST` | `/api/v1/auth/logout` | Session | Revoke current session row and clear cookie |
| `GET` | `/api/v1/auth/me` | Session | Return authenticated user profile, role, and sync version |
| `POST` | `/api/v1/auth/sync-guest` | Session | One-time import of guest `localStorage` backup JSON (Zod-validated, transactional merge) |
| `DELETE` | `/api/v1/account` | Session | Export option notice + full deletion of user progress, notes, attempts, and blueprints |

## 5. Curriculum, Roadmap, and Glossary Endpoints

Publicly cacheable read endpoints (`Cache-Control: public, s-maxage=300, stale-while-revalidate=3600`).

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/v1/domains` | Public | List top-level domains with counts of published lessons vs syllabus items |
| `GET` | `/api/v1/courses` | Public | Paginated course list filterable by `domain`, `difficulty` |
| `GET` | `/api/v1/courses/:slug` | Public | Full syllabus tree (modules, lesson metadata, prerequisites, estimated minutes) |
| `GET` | `/api/v1/lessons/:slug` | Public | Full lesson body, diagrams, worked examples, misconceptions, quiz, exercises |
| `GET` | `/api/v1/roadmap` | Public | 27 roadmap sections with parent/child topic keys and linked lesson slugs |
| `GET` | `/api/v1/case-studies` | Public | Catalog of case studies with `depth` flag (`deep_guide` vs `catalog_prompt`) |
| `GET` | `/api/v1/case-studies/:slug` | Public | Full guide (requirements, math, APIs, schema, read/write paths, failures, trade-offs) |
| `GET` | `/api/v1/glossary` | Public | Searchable glossary terms (`?q=&domain=&cursor=`) |

## 6. Question Bank and Company Prep Endpoints

Designed so list views never return full 15-section answer bodies.

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/v1/qbank/manifest` | Public | Exact counts per subject, difficulty, question type, company, and schema version |
| `GET` | `/api/v1/qbank/questions` | Public | Paginated summaries only (`id`, `slug`, `prompt`, `subject`, `difficulty`, `type`, `provenance`, `tags`, `hasCode`, `hasDiagram`). Filters: `subject`, `subtopic`, `difficulty`, `type`, `company`, `provenance`, `q`, `bookmarkedOnly`, `unsolvedOnly` |
| `GET` | `/api/v1/qbank/questions/:id` | Public | Full 15-section answer, code examples, diagram source, follow-ups, related lessons |
| `GET` | `/api/v1/companies` | Public | List 27 company profiles with honest provenance disclaimer and matched counts |
| `GET` | `/api/v1/companies/:slug` | Public | Company profile, role expectations, architecture focus, and linked question IDs |

## 7. Unified Search Endpoint

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/v1/search` | Public | Unified query `?q=&entityTypes=lesson,qbank,case_study,lab,glossary,company&difficulty=&limit=20`. Uses Postgres `tsvector` + `pg_trgm` typo tolerance and returns highlighted snippets, never full answer bodies |

Minimum query length is 2 characters for trigram matching; empty queries return quick navigation shortcuts only.

## 8. Learner State, Notes, Bookmarks, and Attempts

All endpoints scope strictly to `session.userId` (never accept `userId` from request body or query).

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/v1/me/dashboard` | Session | Aggregated real activity: continue lesson, streak from actual dates, weak subjects, recent attempts, due revisions |
| `PUT` | `/api/v1/me/progress/lessons/:slug` | Session | Set status (`not_started`, `in_progress`, `completed`), quiz score, updatedAt |
| `PUT` | `/api/v1/me/progress/topics/:topicKey` | Session | Update roadmap topic status |
| `PUT` | `/api/v1/me/progress/labs/:labId` | Session | Record lab completion and parameter presets tested |
| `GET` | `/api/v1/me/bookmarks` | Session | List saved entities filterable by `entityType` |
| `PUT` | `/api/v1/me/bookmarks/:entityType/:entityId` | Session | Toggle/add bookmark idempotently |
| `DELETE` | `/api/v1/me/bookmarks/:entityType/:entityId` | Session | Remove bookmark |
| `GET` | `/api/v1/me/notes` | Session | List personal notes filterable by `entityType`, `q` |
| `POST` | `/api/v1/me/notes` | Session | Create Markdown note linked to lesson, question, case study, or free-form |
| `PATCH` | `/api/v1/me/notes/:noteId` | Session | Update note text with `expectedUpdatedAt` conflict check |
| `DELETE` | `/api/v1/me/notes/:noteId` | Session | Delete note permanently |
| `POST` | `/api/v1/me/attempts` | Session | Submit quiz/QBank/mock self-rating (`confidence`, `elapsedMs`, `rubricScores`, `notes`) |
| `GET` | `/api/v1/me/revisions/due` | Session | Spaced repetition queue sorted by `nextReviewAt <= now()` |

## 9. Labs, Workbench, and Export Endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/v1/labs` | Public | List interactive lab definitions, formulas, and default scenarios |
| `GET` | `/api/v1/me/workbenches` | Session | List learner's saved architecture blueprints |
| `POST` | `/api/v1/me/workbenches` | Session | Create blueprint (topology JSON validated by Zod, max 500 kB payload) |
| `PATCH` | `/api/v1/me/workbenches/:id` | Session | Save updated topology, capacity assumptions, ADRs, or fault state |
| `DELETE` | `/api/v1/me/workbenches/:id` | Session | Delete blueprint |
| `GET` | `/api/v1/me/export` | Session | Full JSON backup download of learner data |

## 10. Moderation and Errata Endpoint

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/reports` | Public or Session | Report factual error, typo, or broken diagram (rate-limited, spam-filtered) |
| `GET` | `/api/v1/admin/reports` | Admin | Review open errata reports |
| `PATCH` | `/api/v1/admin/reports/:id` | Admin | Transition report status and attach resolving commit hash |

## 11. Phase A Client Adapter Interface

Until Phase B deploys, `src/services/` should expose repository interfaces (`CurriculumRepository`, `QBankRepository`, `LearningStateRepository`) with two planned implementations:

1. `LocalRepository` (Phase A): wraps `import()` shards and `localStorage`.
2. `HttpRepository` (Phase B): calls `/api/v1/*` with shared Zod response parsing.

React views depend only on the repository interface, keeping migration localized and testable.

## 12. Rate Limiting and Payload Ceilings

| Bucket | Limit | Window |
| --- | --- | --- |
| Public read endpoints | 120 req | 1 min / IP |
| `/api/v1/search` | 30 req | 1 min / IP |
| Auth login / register | 10 req | 15 min / IP + email hash |
| Mutating `/api/v1/me/*` | 60 req | 1 min / user |
| Error reports | 5 req | 10 min / IP |
| Max request body | 512 kB | Enforced at gateway (2 MB for `/auth/sync-guest`) |
