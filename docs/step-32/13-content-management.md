# 13 Content Management

- Date: 2026-12-26

## Current publishing path

Case studies are authored as typed TypeScript modules. Publication status is a field on each record. Public UI reads published records only.

Authorized publishing in this SPA means:

1. Edit the typed module.
2. Run `npm run validate:cases`.
3. Keep drafts unpublished until review is complete.
4. Rely on CI, which now runs `validate:cases`.

There is no create, edit, review, publish, or unpublish screen.

## Why no admin interface was added

The live app has no authenticated administrator session. Step 28 auth and database remain unwired. A hidden admin button in a static SPA would not be server-side authorization. Step 30 already recorded that limitation for assessment content. The same limit applies here.

Building an insecure admin form was rejected.

## What authors can still do in source

- create or edit a case module
- change publication status
- update sources, claims, diagrams, related lessons, and challenges
- run the validator and read the issue list from the test failure

Review of references remains a human reading step. The validator checks that a documented case has sources and that verified claims cite those source IDs. It does not fetch the URLs.

## Security finding

Public learners can read published cases and submit local challenge drafts. They cannot publish a case through the UI. Draft content is shipped in the client bundle if the module is imported by the library index. The public reader and search refuse to display the draft. A determined reader of the JavaScript bundle could still find draft text. That is a static-SPA limitation, not an access-control system.

## Documented limitation

Safe administrative create, edit, review, publish, and unpublish need server-side authorization. Until that exists, content management stays a source-and-CI workflow.
