# 21. Platform Engineering and Internal Developer Platforms

Project: Design for Scale
Phase: Step 13 (DevOps, Linux Systems Administration, CI/CD, Containers and Platform Engineering)

## Mapping to Canonical Curriculum & Assets
- **Lesson:** `CRS-27` `LES-109` (IDP, golden paths, release workflows).
- **Project:** `examples/devops-projects/11-idp-golden-path.mjs`.
- **Reference glossary:** `Golden path`, `IDP` (with synonyms `backstage`, `crossplane`, `paved road`).
- **Simulation case:** `do-cs-15` (low IDP adoption from rigid wrappers).

## Core Concepts Covered
- Treating the internal platform as a product: measure real team adoption and lead-time friction rather than mandating rigid wrappers.
- Golden paths that ship secure defaults automatically: non-root containers, TLS, OpenTelemetry instrumentation, health probes, and cost attribution tags.
- Keeping clean escape hatches so experienced teams can customize when requirements exceed the default template.
