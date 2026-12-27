# Step 56 Multi-Tenant Backend Architecture

## Module

The multi-tenant module covers single-tenant versus multi-tenant systems, tenant identification, tenant isolation, shared database models, separate database models, schema-per-tenant architecture, tenant-aware authorization, row-level security, tenant data leakage prevention, tenant-specific configuration, resource quotas, tenant rate limits, billing integration concepts, tenant migrations, and data export and deletion.

Tenant identity must bind to the authenticated principal. A tenant header alone is not tenant identification. Shared tables need a tenant predicate on every query. Cache keys and object prefixes also need the tenant. Isolation tests create two tenants and prove that one tenant cannot read the other tenant's rows.

LES-066 covers sharding and can apply when a tenant becomes a hot key. LES-082 and LES-116 cover authorization and access control.

## Laboratories

- Multi-tenant isolation workbench: a caller from `tenant-a` cannot read a `tenant-b` row when the predicate is present. Dropping the predicate is a leak risk.
- Authorization and RBAC explorer keeps role checks on the teaching server.

Related Question Bank items include `sec-0066` and `hld-0048`. The hypothetical tenant-leak case is `ecs-backend-tenant-leak-hypothetical`.

## Limits

The isolation laboratory uses synthetic tenant ids. It does not connect to a real multi-tenant database or apply live row-level security. Step 28 row-level security migrations remain unwired for hosted learner sync.
