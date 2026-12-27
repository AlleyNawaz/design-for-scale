# Technical Architecture Decisions

## Decision

Add a lazy `language` route with deterministic educational engines for `dfs-lang-v1`. Reuse published lessons, Step 45 operating systems, Step 46 database links, Project Studio, cases, the Question Bank, and the Knowledge Workspace.

## Why this shape

A host compiler or `eval` playground would execute learner code on the machine. A second lesson catalog, notes system, or assessment engine would duplicate the product. The teaching subset keeps results deterministic and labeled.

## Persistence

Route evidence uses `dfs-language-engineering-v1`. Dashboard mastery is unchanged. Error-boundary reset also clears that key.

## Navigation

Desktop navigation and search can open Language. Mobile navigation stays at seven slots. Learn highlight includes the language route.

## Related record

ADR-057 in `docs/ARCHITECTURE_DECISIONS.md` records this decision.
