# Database Security

Security teaching reuses `LES-064`, the security course module, and the existing security engineering route.

## Covered

- Authentication and authorization
- Roles, privileges, and least privilege
- Row-level and column-level protection
- Encryption in transit and at rest
- Secret handling
- Parameterized queries and identifier allowlists
- Masking, auditing, backup sensitivity, and separate migration roles

## Question Bank

`db-0014` teaches bound parameters and identifier allowlists. The SQL example uses a placeholder and synthetic table names. It does not include credentials.

## Limits

The database route does not run a live authorization server or connect to a database. Examples use synthetic identifiers only.
