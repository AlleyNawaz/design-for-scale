# 14 RELEASE SECURITY REVIEW

vercel.json enforces X-Content-Type-Options: nosniff, X-Frame-Options: DENY, Referrer-Policy: strict-origin-when-cross-origin, and Permissions-Policy: camera=(), microphone=(), geolocation=(). Safe URL guards block javascript:/data:. Live network npm audit was not run in the offline sandbox.

- **Date:** 2026-12-26
- **Branch:** `main` (local commits only, not pushed)
