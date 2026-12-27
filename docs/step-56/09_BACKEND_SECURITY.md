# Step 56 Backend Security Engineering

## Module

The security module builds on LES-114, LES-116, and LES-117. It covers input validation, output encoding, SQL injection prevention, NoSQL injection prevention, command injection prevention, SSRF, CSRF, XSS from backend-generated content, broken access control, IDOR, mass assignment, insecure deserialization, file upload security, path traversal, secret management, secure headers, rate limiting, request size limits, dependency vulnerabilities, audit logging, data privacy, and threat modeling.

Defensive examples on the route use parameterized queries and tenant predicates. A logged-in caller still cannot read every invoice id. Logs omit secrets. This course does not authorize scanning or attacking a live system.

## Laboratories

- API security threat explorer: a SQL injection teaching case explains parameterized queries.
- File upload architecture explorer: a path-like filename such as `../secret.pdf` is rejected.
- Multi-tenant isolation workbench: a query without a tenant predicate is a leak risk.
- Rate limiter workbench: an empty bucket returns a reject.

The Interview section includes the `idor-invoice` challenge: authenticate on the server, authorize the invoice, and return 404 or 403 without leaking another tenant record.

## Limits

The laboratories use synthetic inputs. They do not scan a live API, execute uploaded files, or connect to a real identity provider. Security teaching stays defensive.
