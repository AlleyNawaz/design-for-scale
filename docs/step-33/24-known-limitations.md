# 24 Known Limitations

- Date: 2026-12-26

1. There is no browser IDE and no sandboxed learner-code execution.
2. Acceptance checkboxes are self-reported. The app does not run learner tests.
3. Starter acceptance tests fail until the learner implements the core operations. CI runs smoke tests only.
4. Step 28 auth, database, and sync remain unwired. Studio progress stays in this browser.
5. There is no admin CMS.
6. Draft text can still be found by inspecting the client bundle.
7. Mobile navigation has no Studio slot.
8. Live browser, device, and screen-reader QA were not fully run. Journey checks used jsdom. Related implementation labs are listed in the reader and opened from Curriculum, not from a dedicated studio deep link.
9. Full-stack studio projects were not added. Existing RWE full-stack specs remain.
10. The 24 RWE specifications were kept. Their generated requirement templates were not rewritten.
11. Search still indexes older project catalogues with uneven open targets.
12. Portfolio repository links are unverified text.
13. Submitted for review is a local status. No reviewer workflow exists.
14. The main bundle remains large. Search data is still eager.
15. This work is local and uncommitted. Steps 29 through 32 also remain uncommitted.
16. Step 33 did not start Step 34.
