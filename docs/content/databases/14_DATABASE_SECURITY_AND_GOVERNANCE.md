# 14. Database Security and Governance Report

- **Canonical lesson:** `LES-064` (`CRS-14`).
- **Coverage:** Parameterized queries, dynamic identifier allowlists (`ORDER BY`), least-privilege role separation, PostgreSQL Row-Level Security (RLS) + PgBouncer `SET LOCAL` warning, TLS in transit, encryption at rest, backup vault separation, PII masking, zero-downtime dual-role credential rotation, and audit logging.
- **Verification:** Safe query builder verified verbatim in Node.js 26; zero real credentials stored anywhere.
