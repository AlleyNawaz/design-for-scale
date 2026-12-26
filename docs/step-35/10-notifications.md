# 10 Notifications

- Date: 2026-12-26

## Intended events

- Project or team invitation
- Review request
- Discussion reply
- Review feedback
- Milestone change
- Moderator response to a report

Learners should control preferences. Notifications must come from real events.

## Current implementation

Email is not configured. In-app notifications between users are also unavailable in the SPA because there are no accounts.

The isolated repository creates notifications for replies, invitations, review requests, released feedback, milestone updates, and moderation outcomes. Those records exist only inside authorization tests.

No fake activity feed was added. Local saves use ordinary status text, not social notifications.
