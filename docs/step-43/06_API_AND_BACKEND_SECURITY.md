# 06 API and Backend Security

Date: 2026-12-27

## Existing coverage reused

`CYB-08` maps OWASP API Security Top 10:2023. The 2023 edition page was checked on 2026-12-27 and still presents API1 through API10. Step 14 project 04 guards BOLA and mass assignment. `LES-080` remains a related API lesson.

## Step 43 additions

The API lab checks:

- authentication of the caller
- object-level ownership
- request key allowlists through the existing API authorization engine
- rate limit
- response field filtering
- webhook signature, timestamp skew, and replay
- tenant row filtering for synthetic orders

When the selected owner is `user-2`, the sample response also includes `email`, so the filter check fails. That is a teaching fixture, not a live API.

Studio projects `stu-secure-rest-api`, `stu-api-security-assess`, and `stu-multitenant-saas-sec` extend Project Studio. `sec-0028` covers broken object-level authorization.

## Limits

The lab does not host an HTTP API. Webhook verification is a boolean teaching check, not a live HMAC receiver. API inventory is covered in the assessment project brief and `CYB-08`, not as a separate inventory crawler.
