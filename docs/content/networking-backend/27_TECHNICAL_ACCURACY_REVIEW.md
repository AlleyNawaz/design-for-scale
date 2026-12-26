# 27. Technical Accuracy Review

Verified protocol/security guardrails enforced:
- HTTP/2 multiplexing still experiences TCP head-of-line blocking (fixed in QUIC/HTTP/3).
- CORS is strictly browser SOP relaxation, NOT server auth.
- Signed JWS JWT payloads are Base64URL-readable, NOT encrypted.
- OAuth 2.0 Implicit flow deprecated in favor of Auth Code + PKCE (RFC 9700).
- SSRF hostname checks explicitly warn about DNS rebinding and IMDSv2.
- Webhook HMAC checks strictly require raw bytes + timestamp skew + `timingSafeEqual`.
