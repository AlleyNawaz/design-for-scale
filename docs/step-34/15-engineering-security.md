# 15 Engineering Security

- Date: 2026-12-26

## Teaching

Secure development is taught as a lifecycle review habit. Canonical lessons remain `LES-114`, `LES-115`, `LES-116`, and `LES-118`.

The hub briefing covers input validation, authentication, authorization, secrets, dependency security, API security, sessions, error leakage, sensitive logs, supply chain, and deploy practice.

Learners are told not to store credentials in source, not to log tokens, and not to treat a present JWT as admin permission.

## Exercise

`prc-ex-security-lifecycle` requires removing a committed key, enforcing server-side admin authorization, and hiding stack traces from clients.

Related studio project: `stu-dependency-audit`. Examples in the hub use fake placeholder secrets such as `API_KEY=live-demo` only as defects to reject.
