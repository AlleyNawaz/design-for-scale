# 04 Identity and Access Security

Date: 2026-12-27

## Existing coverage reused

`CYB-05` covers passwords, recovery, MFA, passkeys, and sessions against NIST SP 800-63B-4. The NIST page `https://pages.nist.gov/800-63-4/sp800-63b.html` was checked on 2026-12-27. It still requires a 15-character minimum for single-factor passwords and an 8-character minimum when the password is only part of MFA.

`CYB-06` covers RBAC, ABAC, ReBAC, and tenant authorization. `CYB-08` covers OAuth, OpenID Connect, and RFC 9700. `LES-081` and `LES-082` remain the structured identity lessons. Step 14 project 02 hashes passwords with scrypt and gates MFA. Project 03 denies cross-tenant access.

## Step 43 additions

The authentication lab shows the teaching flow:

1. Login request
2. Credential verification
3. Password hash check
4. Session or token issuance
5. Token validation
6. Authorization decision
7. Expiration
8. Logout and revocation

Learners can set a fast hash, missing rate limit, missing MFA, unsigned token, expired token, and frontend-only authorization. The review rejects unsigned tokens, expired tokens, and frontend-only authorization.

The API lab denies a caller who does not own the object. Studio project `stu-authz-boundary` teaches server authorization. Existing Studio project `stu-auth-service` was left in place.

`sec-0029` covers JWT validation and server authorization.

## Limits

The lab does not run a live identity provider, issue real tokens, or store credentials. SAML, privileged access management, and federation stay in the existing courses rather than as new interactive labs.
