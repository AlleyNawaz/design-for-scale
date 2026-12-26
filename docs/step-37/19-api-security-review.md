# 19 API Security Review

- Date: 2026-12-26
- Scope: local API and developer portal
- This is not a certification or complete security assurance

## Findings and remediation

| Risk | Result | Notes |
| --- | --- | --- |
| Broken object-level authorization | Mitigated in local tests | Cross-user note reads return 404 |
| Broken function-level authorization | Mitigated for current routes | Operator routes reject personal tokens |
| Authentication weaknesses | Partial | Tokens are hashed. There is still no hosted account system |
| Excessive data exposure | Mitigated for public routes | Quiz and case answer keys omitted. Browser stores unused |
| Mass assignment | Mitigated | Handlers read allowlisted fields |
| Injection | Low for current store | No SQL is executed by the local API |
| Input validation | Implemented | JSON object, length, enum, and URL checks |
| CORS | Local allowlist | Only local Vite origins are allowed by the Node server |
| CSRF | Not applicable to bearer tokens | The local API does not use cookies |
| SSRF | Partial | Literal private and metadata hosts are blocked. DNS rebinding checks are not implemented |
| Rate-limit bypass | Process-local only | A second process would have its own counters |
| Token leakage | Mitigated in responses | Secrets appear once. Errors do not echo tokens |
| Replay | Partial | Webhook timestamps use a 300 second window |
| Webhook signatures | Implemented | HMAC-SHA256 with timestamp |
| Dependency security | Unchanged | No new runtime dependency was added |

## Tests run

Local tests covered invalid tokens, expired tokens, revoked tokens, insufficient scopes, cross-user access, invalid JSON fields, rate limits, unsafe webhook URLs, and invalid signatures.

No production data was used.
