# 20 Content Management

- Date: 2026-12-26

Publishing remains a typed-module and CI workflow.

Authors can:

- edit a project module
- change publication status
- update phases, starters, tests, difficulty, lesson links, and case links
- run `npm run validate:studio`

There is no create, edit, publish, or unpublish screen. The SPA has no authenticated administrator session. A hidden admin button would not be server-side authorization.

Draft text can still exist in the client bundle if the module is imported. Public UI and search refuse to display the draft. That is a static-SPA limitation.
