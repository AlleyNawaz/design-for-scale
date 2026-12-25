# 13. Security and Privacy Architecture

Project: Design for Scale
Phase: 02 (Architecture Specification)

---

## 1. Threat Model Summary

| Threat | Current Risk (Local-First SPA) | Phase B Risk (Cloud Backend) | Primary Control |
| --- | --- | --- | --- |
| XSS (stored / DOM) | Low (React auto-escapes JSX, 0 `dangerouslySetInnerHTML`) | Medium (user notes, Markdown, Mermaid) | Strict escaping, `securityLevel: 'strict'` in Mermaid, strict CSP headers, never render raw untrusted HTML |
| SQL Injection | None (no DB yet) | High if unguarded | Parameterized queries / typed ORM only; allowlist dynamic sort columns |
| CSRF | None (no auth cookies yet) | High on cookie sessions | `SameSite=Lax`, `HttpOnly`, `Secure` cookies + Origin/CSRF token checks |
| Credential leaks | None (no auth) | High if mishandled | Argon2id salted password hashing, login rate limiting, never store secrets in Git or Docker layers |
| Malicious JSON import | Low (Zod validated) | Medium | `BlueprintSchema` / `WorkspaceExportSchema` strict bounds, max array lengths, size cap |
| Arbitrary user code execution | None (no runner) | Critical if unsafe | Never run learner code on app server; isolate inside Firecracker/gVisor microVMs with zero egress |
| Prompt injection (AI tutor) | Low (offline deterministic) | High once live LLM wired | Separate system rules from untrusted RAG/user text; enforce tenant ACL pre-filters and tool allowlists |

## 2. Authentication Flow (Phase B Optional Backend)

```mermaid
sequenceDiagram
  participant C as Client Browser
  participant A as Auth API
  participant R as Redis (Sessions + Rate Limit)
  participant DB as PostgreSQL
  C->>A: POST /auth/login (email, password)
  A->>R: Check login rate limit (IP + account)
  A->>DB: Fetch user password_hash (Argon2id)
  A->>A: Verify Argon2id + constant-time check
  A->>R: Store opaque session ID (TTL 7 days)
  A-->>C: Set-Cookie (HttpOnly, Secure, SameSite=Lax)
```

*Explanation:* Opaque session cookies keep instant logout and revocation simple while blocking JavaScript XSS theft of tokens.

## 3. Public vs Private Data Boundaries

- **Public:** Curriculum domains, courses, lessons, QBank questions & answers, company profiles, case studies, labs, glossary, reference library.
- **Private (strictly scoped by `user_id` or local browser):** Notes, bookmarks, quiz/assessment attempts, QBank attempt history, saved architecture blueprints, personal goals, email/profile.

## 4. Privacy & Secrets Discipline

- Zero third-party ad trackers or invasive session recording.
- Learning progress works completely offline/anonymously without forcing account creation.
- Secrets (future DB URLs, OAuth client secrets, LLM keys) reside strictly in deployment environment variables, never prefixed `VITE_` and never committed to Git.
- Run `npm audit` and GitHub Dependabot checks regularly.
