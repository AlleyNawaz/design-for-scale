# 01 Project Studio Architecture

- Date: 2026-12-26
- Decision: add one Project Studio on top of the existing RWE catalogue, portfolio store, lessons, cases, and search.

## Why this shape

The audit found 24 Step 22 specifications, local portfolio storage, runnable example modules, and no browser IDE. Creating a second progress system, a fake in-browser runner, or an admin CMS would overclaim the architecture.

Step 33 therefore adds:

- typed studio projects with publication status
- a library and reader
- local Node starter scaffolds
- progress fields on `dfs-projects-portfolio-v1`
- search, Home, Curriculum, and Dashboard entry points

The 24 RWE specs, implementation labs, scenarios, and capstone remain.

## Runtime path

1. Learner opens Project Studio.
2. Public library reads published projects only.
3. Reader shows specification, architecture, project-specific phases, starter commands, rubric, related lessons, cases, and implementation labs.
4. Learner runs starter smoke and acceptance tests locally with Node.
5. Progress, acceptance checks, and portfolio notes save in this browser.

## Reused systems

- Published structured lessons
- Step 32 engineering cases
- Portfolio URL safety and local projects store
- Existing design system
- Existing example reference modules, labeled as references

## Not added

- Browser IDE
- Server-side evaluation of learner code
- Account sync
- Admin publishing UI
