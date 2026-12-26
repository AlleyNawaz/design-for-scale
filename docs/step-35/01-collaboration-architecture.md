# 01 Collaboration Architecture

- Date: 2026-12-26
- Branch: `main`

## Decision

Reuse the existing SPA and the Step 28 PostgreSQL/RLS foundation. Do not introduce a new database or backend framework.

Split Step 35 into two layers:

1. **Live multi-user layer.** Profiles, groups, discussions, teams, invitations, reviews, notifications, reports, and moderation. This layer needs authenticated users and a shared database. The contracts, schema, and isolated authorization tests are implemented. The SPA does not present this layer as live.
2. **Local educational layer.** Activities, team-workflow teaching, peer-review practice, personal studio planning, lesson reflection, and official knowledge notes. This layer stores only the current browser learner's notes in `dfs-collaboration-v1`. It is labeled as local study, not community activity.

## Boundaries

| Class | Examples | Who may read | Current storage |
| --- | --- | --- | --- |
| Public learning content | Lessons, published studio projects, official collaboration notes | Anyone | Bundled TypeScript |
| Private learner information | Email, progress, local notes | The learner, once accounts exist | Browser storage today |
| Group information | Membership, private group posts | Members and moderators | Future database |
| Team project information | Tasks, private submissions, unpublished reviews | Team members | Future database |
| Public community contributions | Public discussions and reviewed notes | Authenticated or public readers, after moderation rules | Future database. None exist now |
| Private feedback | Peer review comments before the submitter is allowed to see them | Reviewer, submitter after release, moderators | Future database |
| Administrative information | Reports, suspension, audit log | Moderators and administrators | Future database |

Official lesson content remains the source of instruction. Community answers must never overwrite a lesson.

## Identity and roles

Future platform roles:

- Member
- Group moderator
- Community moderator
- Administrator

Future team roles reuse Project Studio work:

- Project owner
- Team lead
- Developer
- Reviewer
- Contributor

Group owners manage membership and group settings. Group moderators can lock discussions and remove harmful group content. Members can read permitted group content and post. Ordinary members cannot open moderation records.

## Data relationships

When the database is live, collaboration tables reference `auth.users(id)` and the Step 28 profile row. Membership is unique per group or team. Invitations are single-use tokens with an expiry. Discussions may reference a published lesson or published studio project. Reviews reference a submission and a rubric. Notifications are created from real events. Reports point at content. Moderation actions are append-only.

Deletion:

- Deleting a user cascades private progress and redacts public attribution where retention requires the discussion to remain.
- Removing a member does not delete the group.
- Deleting a team does not delete the published studio project definition.
- Moderation records are retained for audit.

## Access policies

Least privilege:

- Anonymous readers keep public lessons and published projects.
- Private profiles stay private unless the owner publishes selected fields.
- Email is never a public profile field.
- Private groups, private teams, unpublished reviews, and moderation records fail closed.
- Search returns only content the actor is allowed to read.
- Frontend hiding is never authorization.

The isolated repository enforces these rules in tests. Live RLS must match those rules before the SPA is connected.

## SPA behavior until the backend is live

The Collab route explains the limitation, then offers local study:

- Study learning-group catalogs without fake membership
- Complete structured activities
- Practice peer review against a published fixture
- Plan a studio project as a personal team plan
- Write lesson reflections
- Read official knowledge notes
- See that notifications, reports, and admin tools need accounts

No other learner is invented.

## Reuse

- Project definitions, rubrics, and portfolio architecture stay in Project Studio.
- Review teaching stays aligned with Practices.
- Official lessons stay in `lessons-v2`.
- Search stays client-side over official content.
- Anonymous learning remains available without an account wall.
