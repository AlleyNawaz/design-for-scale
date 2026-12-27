# 09 Database and Data Security

Date: 2026-12-27

## Existing coverage reused

`CYB-11` covers least privilege, RLS, tokenization, and backups. `CYB-18` covers privacy and data governance. Step 14 project 10 isolates tenants with RLS. Step 40 already teaches data classification, lineage, and governance labs. Step 43 links those materials instead of duplicating the data platform.

## Step 43 additions

The AppSec lab compares concatenated and parameterized SQL. The API lab filters synthetic rows by tenant. Workbench findings still warn when a client can reach a database directly.

`stu-multitenant-saas-sec` asks for tenant row filters and tenant-scoped cache keys. Existing case `ecs-multi-tenant-saas` remains the related hypothetical isolation case.

## Limits

The browser does not run PostgreSQL RLS. The tenant filter is an in-memory teaching model. Masking, tokenization, retention, and secure deletion stay in `CYB-11` and `CYB-18` rather than as new interactive labs.
