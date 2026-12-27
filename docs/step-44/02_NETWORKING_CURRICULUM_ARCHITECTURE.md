# Networking Curriculum Architecture

## Decision

Step 44 adds a lazy `network` route. It does not create a second course catalog. Published lessons `LES-067` through `LES-075` remain the lesson core. The route adds engineering depth, labs, paths, interview prompts, and links to Studio, cases, Cloud, Security, SRE, the workbench, and Notes.

## Route sections

Learn, Addressing, Routing, Packet, DNS, HTTP, TCP, Troubleshoot, Observe, Paths, Interview, Standards.

## Reused systems

- Curriculum lessons and existing labs `networking`, `cidr-tcp`, `http-dns-lab`, and `load-balancing`.
- `calculateCidr` from `src/domain/lab-engines.ts`.
- Architecture Workbench as the only diagram editor.
- Knowledge Workspace through the Notes route.
- Project Studio, case library, and Question Bank.
- Step 39 SRE route for observability context.
- Step 42 cloud route and Step 43 security route.

## Persistence

Local evidence is stored in `dfs-networking-engineering-v1`. The score is not merged into dashboard mastery. Lesson completion is not treated as professional network engineering ability.

## Navigation

Desktop navigation includes Network. Mobile navigation stays at seven slots. Network is reached through Learn, search, Curriculum, or desktop navigation.
