# 16 Administration

- Date: 2026-12-26

There is still no authenticated admin application. Content remains typed TypeScript modules checked by CI.

A future admin surface needs server-side roles, report queues, discussion moderation, group management, spam investigation, contribution review, suspension, and an audit log.

Step 35 adds administrator and community-moderator checks in the isolated repository. Suspension requires an administrator. The SPA exposes no admin controls.

Hidden buttons are not authorization. Ordinary learners cannot open moderation records in the tests or the UI.
