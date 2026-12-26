# 20 End-to-End Testing

- Date: 2026-12-26

Live two-browser journeys are blocked because auth and a shared database are not configured. Claiming otherwise would invent multi-user collaboration.

## Repository journeys

`src/domain/__tests__/collaboration.test.ts` covers:

- Journey A: join a public group and persist membership
- Journey B: lesson discussion, reply, author notification, continued access
- Journey C: submission, review, private feedback, release to submitter
- Journey D: team around a studio project, invitation, task, private workspace
- Journey E: report, moderator action, ordinary learner denied
- Journey F: private team and profile denial, search omission, no email leak

## SPA journeys

`src/domain/__tests__/collaboration-journeys.test.tsx` covers:

- Opening Collab and seeing Join unavailable
- Saving a local activity
- Saving review practice without claiming execution
- Disabled report control for an anonymous learner

## Existing learning

App, practices, studio, cases, lessons, and assessment validators remain the regression gates.
