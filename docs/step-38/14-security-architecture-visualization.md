# 14 Security Architecture Visualization

`inspectSecurity` reviews the active topology for defensive design issues:

- Public database exposure
- Plain HTTP on a client connection
- Missing authentication boundary
- Gateway authentication disabled
- Internal service HTTP without TLS
- Administrative surfaces
- Undocumented encryption and secrets

Findings point to related lessons. The workbench does not provide offensive tooling.
