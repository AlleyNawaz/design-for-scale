# 14 Admin and Content Operations

- **Date:** 2026-12-26

## Current state

There is no authenticated admin application. Content is authored as typed TypeScript modules and checked by CI validators.

Step 30 did not add create, edit, publish, or preview screens. Hidden frontend buttons would not be authorization.

## Safe workflow today

1. Edit lesson, Question Bank, or assessment modules.
2. Run `npm run validate:lessons`, `npm run validate:qbank`, and `npm run validate:assessment`.
3. Run tests and build.

## Required later

A future admin surface needs server-side authorization, unpublished-content isolation, and an audit trail. That work is blocked on the unwired Step 28 auth and database.
