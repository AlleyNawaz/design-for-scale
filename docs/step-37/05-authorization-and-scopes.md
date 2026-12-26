# 05 Authorization and Scopes

- Date: 2026-12-26

## Scopes

| Scope | Allows |
| --- | --- |
| `curriculum:read` | Reserved for future authenticated curriculum extras. Public catalog routes do not require it |
| `projects:read` | Create a local project submission event for a published studio project |
| `profile:read` | Read the token owner profile and manage that owner's tokens |
| `progress:read` | Read and write local platform progress and assessment events |
| `notes:read` | Read the owner's local platform notes |
| `notes:write` | Create, update, and delete the owner's local platform notes |
| `bookmarks:read` | Read the owner's local platform bookmarks |
| `bookmarks:write` | Create and delete the owner's local platform bookmarks |
| `webhooks:manage` | Register, rotate, inspect, and delete the owner's webhooks |

These scopes do not expose browser `localStorage` records. They also do not expose another learner's local API records.

## Ownership rules

- Every private record stores `userId`.
- Handlers filter by the authenticated token user.
- A request for another user's note, bookmark, token, or webhook returns `404`.
- A token cannot mint a new token with a scope it does not already have.
- Operator routes ignore personal access tokens.

## Tests

Authorization tests cover missing tokens, invalid tokens, expired tokens, revoked tokens, insufficient scopes, and cross-user note access.
