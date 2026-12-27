# 03 Application Security Coverage

Date: 2026-12-27

## Existing coverage reused

`CYB-07` teaches browser security and OWASP Top 10:2025. The live 2025 list, verified on 2026-12-27 at `https://owasp.org/Top10/2025/`, is:

1. A01 Broken Access Control
2. A02 Security Misconfiguration
3. A03 Software Supply Chain Failures
4. A04 Cryptographic Failures
5. A05 Injection
6. A06 Insecure Design
7. A07 Authentication Failures
8. A08 Software or Data Integrity Failures
9. A09 Security Logging and Alerting Failures
10. A10 Mishandling of Exceptional Conditions

`LES-116` and the Step 14 labs already cover injection, XSS, CSRF, SSRF, uploads, headers, and sessions. Step 14 standalone project 05 tests HTML escape, CSRF timing, and parameterized SQL. Project 06 tests upload checks. Project 09 tests security headers.

## Step 43 additions

The AppSec lab reviews:

- allowlist input validation, including fail-closed invalid patterns
- HTML text encoding, with a note that encoding is context-specific
- concatenated versus parameterized SQL
- session cookie flags
- a fixed teaching header set
- a sample `.png` upload against the existing upload checker

The lab is a deterministic educational review. It does not attack a host or render untrusted HTML as script.

Question Bank items `sec-0026` and `sec-0027` add validation, encoding, and session questions. Existing items `sec-0001`, `sec-0002`, and `sec-0013` remain.

## Coverage limits

The AppSec lab does not include a separate interactive exercise for every requested topic, including deserialization, path traversal, business logic, and dependency scanning. Those topics stay in `CYB-07`, `CYB-13`, and `CYB-14`. The header review uses one prefilled teaching header set. Learners cannot freely edit every header in that lab.
