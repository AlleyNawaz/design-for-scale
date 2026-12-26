# 24 Known Limitations

- Date: 2026-12-26

1. Simulations do not run Git, GitHub Actions, a forge review, or a production deploy.
2. The web app does not execute learner code. Studio acceptance tests run on the learner machine.
3. Practices review comments are checked locally for length and a reasoning cue. They are not posted to a forge.
4. Debugging covers several scenarios. Unexpected frontend status and traffic-spike failures are taught in the briefing and do not yet have dedicated exercises.
5. `LES-052` shell example remains unverified.
6. Git pull teaching now follows current Git documentation. Learners on older Git may still see merge-by-default behavior and must check their version and config.
7. Publication remains 135 of 160. No new `LES-` IDs were added.
8. There is no admin CMS. Step 28 auth and sync remain unwired.
9. Mobile navigation has no Practices slot.
10. Live browser, device, and screen-reader QA were not run.
11. Search still eager-loads practices metadata. The main bundle remains large.
12. This work is local and uncommitted. Steps 29 through 33 also remain uncommitted.
13. Step 34 did not start Step 35.
