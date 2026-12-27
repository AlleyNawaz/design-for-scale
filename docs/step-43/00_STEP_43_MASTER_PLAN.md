# 00 Step 43 Master Plan

Date: 2026-12-27
Branch: `main`
HEAD: `cf5234b0697926073bcf152e02f04e0fa09e99ddb719c31db3b816743bbfdebb`

## Verdict after inspection

Design for Scale already has a Step 14 cybersecurity programme. Step 43 should connect that programme into one defensive engineering journey. It should not create a second cybersecurity course catalog, a second lab suite, a second notes system, a second architecture editor, or a second project system.

## Plan

1. Reuse `CYB-01` to `CYB-20`, `LES-114` to `LES-118`, 30 cyber labs, 15 security example projects, 20 cyber case studies, `path-security`, Question Bank `sec-0001` to `sec-0024`, Step 38 workbench findings, Step 39 SRE, Step 40 data, Step 41 AI, and Step 42 cloud.
2. Add a lazy `security` route with labeled educational labs for application security, authentication, threat modeling, cryptography concepts, API checks, cloud configuration, and synthetic security operations.
3. Extend the existing workbench security inspector with an explainable review. Do not add a second diagram editor.
4. Add `path-security-engineering` that reuses published courses. Keep `path-security`.
5. Add non-duplicate Question Bank items, hypothetical security cases, one sourced Log4Shell case, and Project Studio projects with local starters.
6. Correct current-standard claims: OWASP Top 10:2025, OWASP API Security Top 10:2023, OWASP LLM Top 10:2026, NIST CSF 2.0. Verification date 2026-12-27.
7. Persist lab work in `dfs-security-engineering-v1`. Published lesson progress stays in `dfs-learning-v2`.
8. Keep public learning available without login. Do not execute host attacks, scanners, or arbitrary learner code.
9. Run existing validators plus a new `validate:securityengineering` gate. Document actual results.

## Out of scope

- Live penetration testing, public target scanning, or exploit tooling
- A hosted admin CMS
- Account sync
- Real cloud credentials
- Professional certification claims
- Step 44
