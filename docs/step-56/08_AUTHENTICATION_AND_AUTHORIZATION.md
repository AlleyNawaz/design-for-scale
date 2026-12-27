# Step 56 Authentication and Authorization

## Module

The authentication module covers authentication versus authorization, password hashing, salt and work factors, session authentication, cookie authentication, token authentication, access tokens, refresh tokens, JWT structure and verification, OAuth 2.0, OpenID Connect, API keys, RBAC, ABAC, permission systems, multi-factor authentication, account recovery, session revocation, token rotation, and service-to-service authentication.

Passwords are stored as slow hashes with a unique salt and a work factor, such as Argon2id, scrypt, or bcrypt. A JWT payload is readable. Verification checks the algorithm, signature, issuer, audience, and expiry. `alg none` is rejected. Authorization checks the object on the server.

LES-082, LES-083, and LES-115 remain the published authentication lessons.

## Teaching helpers

The laboratories include `teachingPasswordHash`, `signTeachingJwt`, and `verifyTeachingJwt`. These are educational models. They are not scrypt, bcrypt, Argon2, or a real JWT library. The auth laboratory states that the stored value is a teaching hash, not a production password library, and that the lab never stores the plaintext password.

A wrong teaching password fails. A viewer write fails RBAC. A teaching JWT with `alg none` is rejected.

## Laboratories

- Authentication flow simulator
- Authorization and RBAC explorer
- JWT verification educational lab

## Limits

The laboratories do not connect to a live identity provider. Studio auth projects use teaching hashes and synthetic users. The Step 08 reference auth service remains the place where salted scrypt and `timingSafeEqual` were used for a local example. That reference is separate from the Step 56 teaching hash.
