# Auth service starter

Starter scaffold for `stu-auth-service`.

```bash
node --test examples/studio-starters/auth-service/smoke.test.mjs
node --test examples/studio-starters/auth-service/acceptance.test.mjs
```

Smoke tests prove salted scrypt hashing. Acceptance tests fail until you implement register, login, and refresh rotation.

Do not store or log raw passwords. After you attempt the work, you may study `examples/backend-projects/02-auth-service.mjs`.
