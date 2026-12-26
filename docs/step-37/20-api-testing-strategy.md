# 20 API Testing Strategy

- Date: 2026-12-26

## Automated coverage

| Area | Location |
| --- | --- |
| Public catalog, pagination, unpublished exclusion | `src/domain/__tests__/developer-platform.test.ts` |
| Auth, scopes, expiry, revocation, ownership | `src/domain/__tests__/developer-platform.test.ts` |
| Rate limits | `src/domain/__tests__/developer-platform.test.ts` |
| Webhook signatures, retries, duplicate event IDs | `src/domain/__tests__/developer-platform.test.ts` |
| OpenAPI route alignment | `src/domain/__tests__/developer-platform.test.ts` |
| Local SDK list helper | `src/domain/__tests__/developer-platform.test.ts` |
| Journeys A, B, D, E, F | `src/domain/__tests__/platform-journeys.test.tsx` |
| Portal and existing learning UI | full `npm test` |

## Live local checks

With `npm run api`, Journey A, B, and C were also exercised over HTTP on `127.0.0.1:8787`. Journey C used a local receiver on port 8799.

## Gaps

- No hosted production API tests
- No live GitHub OAuth journey
- No browser visual QA in this session
