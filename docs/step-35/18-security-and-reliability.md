# 18 Security and Reliability

- Date: 2026-12-26

## Current posture

The SPA still has no auth session. React text rendering encodes output. Local notes are stored as JSON in the browser. The collaboration repository rejects `<script` and `javascript:` patterns, duplicate discussions, and oversized fields.

No file upload was added. No executable code upload or execution was added.

## Future live requirements

Authentication, authorization, CSRF protection where cookies are used, rate limiting, invitation expiry, spam controls, private file access, API access control, and audit logging must be enforced on the server. Frontend checks are not enough.

## Testing

Unauthorized access is tested in the isolated repository: private profiles, private teams, unreleased reviews, moderation lists, and suspended accounts.

This is not a security certification or a complete security audit. Live auth, live RLS, and live abuse controls remain unwired.
