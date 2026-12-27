# 22 Security and Privacy Review

Date: 2026-12-27

## Platform facts

Design for Scale remains a local-first SPA. There is no account login, no applied learner database, and no admin CMS. Public learning stays available without sign-in.

## Review notes

- Security labs use synthetic identifiers and do not execute host commands.
- Studio starters tell learners not to use real credentials.
- The operations lab labels every event synthetic.
- Question Bank answers stay behind the existing reader flow.
- Progress stays in browser localStorage key `dfs-security-engineering-v1`.
- Error-boundary reset now also clears `dfs-security-engineering-v1`.
- The app does not store learner passwords because it has no login.
- Educational reviews are labeled as not professional audits.
- No new dependency was added.

## Remaining platform limits

Shared-device isolation cannot be proven without accounts. Local storage can be read by anyone who can use the same browser profile. There is no server-side authorization for learner notes or Studio progress. The Step 28 schema remains unapplied.

This review does not claim the platform is secure merely because the Security route renders.
