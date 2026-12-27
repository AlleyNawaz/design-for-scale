# TLS, HTTPS, and Network Cryptography

The Secure section includes a TLS handshake explorer.

## Lab behavior

- Choose TLS 1.2 or TLS 1.3
- Present a teaching certificate for `api.example.test`
- Fail closed on expiry or hostname mismatch
- Optionally show mutual TLS
- State that no private key is shown and no real handshake is performed

RFC 8446 is cited in case `ecs-rfc8446-tls13`.

## Limits

The explorer is a step list, not a cryptographic handshake. It does not print keys, certificates from the host, or live revocation data. Step 43 security material remains the cryptography curriculum.
