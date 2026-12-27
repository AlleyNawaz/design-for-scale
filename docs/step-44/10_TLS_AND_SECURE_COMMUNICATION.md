# TLS and Secure Communication

Step 44 extends TLS from the networking path. It does not repeat the Step 43 cryptography curriculum.

Covered on the route: TLS handshake, certificate chains, validation, expiry, SNI, ALPN, mutual TLS, termination, and end-to-end encryption. The packet simulator includes an expired-certificate failure after TCP succeeds.

Published `LES-072` remains the TLS and HTTP version lesson. Question Bank item `net-0012` covers handshake checks.

Limitation: there is no live certificate fetch and no `openssl s_client` execution. Troubleshooting examples are controlled text.
