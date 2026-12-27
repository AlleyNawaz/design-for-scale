# 26 Known Limitations and Future Work

Date: 2026-12-27

## Partial

- `CYB` lessons remain compact course lessons, not the 16-section structured schema.
- Canonical lessons `LES-117` and `LES-118` still have thin-mechanics warnings.
- The threat model lab uses one flow, not a freeform diagram editor.
- The cryptography lab explains primitives and does not compute production cryptography.
- The AppSec header check uses one prefilled header set.
- Workbench trust-boundary review is text and findings, not a canvas overlay.
- Dedicated secret-store, KMS, and firewall node kinds were not added.
- Security lab progress is local and is not merged into dashboard mastery.
- Knowledge Workspace is reused through the Notes route. No second notes system was added, and no automatic security collection was created.
- The 11 goal paths are cards on the Security route. Only `path-security-engineering` was added to the structured learning catalog.
- New hypothetical cases and Studio projects share templates with case-specific briefs.
- One new documented engineering case was added. Other incident types reuse the Step 14 case set.

## Blocked

- Account sync and server-side learner isolation
- Hosted admin content management, because the SPA has no administrator authorization
- Live browser, keyboard, screen-reader, and mobile device QA
- Real cloud accounts, clusters, scanners, identity providers, and SIEM pipelines

## Not implemented

- Offensive tooling, public scanning, credential theft, or exploit reproduction
- Professional certification or employment guarantees
- Publication of the 25 unpublished structured lessons
- Step 44

## Recommended next work after approval

Live desktop and mobile QA of the Security route. After that, deepen the compact `CYB` lessons that still leave requested topics thinner than the structured lesson schema.
