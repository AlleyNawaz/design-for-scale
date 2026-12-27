# Step 55 Web Security

## Module

The security module builds on LES-116 and LES-077. It covers same-origin policy, CORS, Content Security Policy, cross-site scripting, cross-site request forgery, clickjacking, injection, DOM-based flaws, prototype pollution, dependency and supply-chain risk, secure cookies, authentication, session management, token handling, OAuth and OpenID Connect concepts, Subresource Integrity, Trusted Types, security headers, browser storage, and third-party scripts.

Frontend validation is taught as a product check. It is not the security boundary. Demonstrations stay in controlled teaching examples. The course does not provide steps for attacking a real website.

## Laboratories

- CORS decision simulator: allows same-origin reads, blocks a credentialed wildcard origin, and names preflight for a non-simple method.
- Frontend security threat explorer: compares a text sink with an HTML sink, names CSRF cookie defenses, and names frame controls for clickjacking.
- Browser storage explorer: distinguishes cookies, localStorage, sessionStorage, and IndexedDB.

The threat laboratory uses fictional teaching payloads. It does not contact a live website.

## Related project and case

`stu-frontend-secure-auth` keeps a teaching session out of localStorage. `ecs-frontend-security-hypothetical` moves a session out of localStorage, renders comments as text, and keeps server authorization.

## Limits

No live identity provider, Content Security Policy change, or authorized penetration test was performed. The application Content Security Policy was not weakened.
