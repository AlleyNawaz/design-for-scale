# 02 Public API Design

- Date: 2026-12-26
- Base path: `/api/v1`
- Host: local process only, `http://127.0.0.1:8787`

## Public catalog routes

These routes need no token. They return published educational data only.

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/api/v1/health` | none | Reports local mode and `hostedProductionApi: false` |
| GET | `/api/v1/openapi.json` | none | Canonical local OpenAPI document |
| GET | `/api/v1/curriculum` | none | Counts and published courses |
| GET | `/api/v1/lessons` | none | Paginated published lesson summaries |
| GET | `/api/v1/lessons/{id}` | none | Published lesson teaching fields. Quiz answer keys omitted |
| GET | `/api/v1/paths` | none | Learning paths |
| GET | `/api/v1/paths/{id}` | none | One path |
| GET | `/api/v1/topics` | none | Roadmap topics |
| GET | `/api/v1/cases` | none | Published case summaries |
| GET | `/api/v1/cases/{id}` | none | Published case detail. Assessment answer keys omitted |
| GET | `/api/v1/projects` | none | Published studio project summaries |
| GET | `/api/v1/projects/{id}` | none | Published studio project definition |
| GET | `/api/v1/glossary` | none | Curriculum glossary |
| GET | `/api/v1/github/repositories/{owner}/{name}` | none | Public GitHub metadata only |
| GET | `/api/v1/integrations` | none | Connection state. GitHub remains disconnected |

Collection query parameters: `page`, `pageSize`, `sort`, `order`, `q`. Lessons also accept `difficulty` and `courseId`. Cases accept `domain`. Projects accept `difficulty`.

## Authenticated local routes

These routes require a bearer token. They operate on the local API store, not browser `localStorage`.

| Method | Path | Scope |
| --- | --- | --- |
| GET | `/api/v1/me` | `profile:read` |
| GET, POST | `/api/v1/me/progress` | `progress:read` |
| GET, POST | `/api/v1/me/notes` | `notes:read` / `notes:write` |
| GET, PATCH, DELETE | `/api/v1/me/notes/{id}` | `notes:read` / `notes:write` |
| GET, POST | `/api/v1/me/bookmarks` | `bookmarks:read` / `bookmarks:write` |
| DELETE | `/api/v1/me/bookmarks/{id}` | `bookmarks:write` |
| GET, POST | `/api/v1/me/tokens` | `profile:read` |
| DELETE | `/api/v1/me/tokens/{id}` | `profile:read` |
| GET, POST | `/api/v1/me/webhooks` | `webhooks:manage` |
| DELETE | `/api/v1/me/webhooks/{id}` | `webhooks:manage` |
| POST | `/api/v1/me/webhooks/{id}/rotate` | `webhooks:manage` |
| GET | `/api/v1/me/webhooks/{id}/deliveries` | `webhooks:manage` |
| POST | `/api/v1/me/project-submissions` | `projects:read` |
| POST | `/api/v1/me/assessments` | `progress:read` |

## Operator routes

| Method | Path | Auth |
| --- | --- | --- |
| POST | `/api/v1/local/bootstrap` | `X-DFS-Operator-Secret` |
| GET | `/api/v1/operator/metrics` | `X-DFS-Operator-Secret` |

Personal access tokens cannot call operator routes.

## Not exposed

- Unpublished lessons `LES-133` through `LES-157`
- Draft case `ecs-draft-video-pipeline`
- Draft studio project `stu-draft-video-pipeline`
- Browser notes, bookmarks, quiz history, collaboration notes, or knowledge workspace records
- Administrative content operations
- GitHub account credentials

## Status codes

200 success, 201 created, 400 validation, 401 authentication, 403 insufficient scope, 404 not found, 413 body too large, 415 unsupported media type, 429 rate limited, 500 internal error.
