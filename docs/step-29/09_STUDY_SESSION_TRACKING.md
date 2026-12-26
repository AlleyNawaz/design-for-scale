# 09 STUDY SESSION TRACKING

- **Date:** 2026-12-26
- **Code:** `src/components/dashboard/study-session-tracker.tsx`, `src/domain/learning/study-sessions.ts`

## Behavior

Session tracking is off by default. When enabled, opening a lesson starts a session. Active milliseconds increase only while the session is active.

Paused when:
- the tab is hidden
- no pointer or key interaction for 5 minutes
- the learner leaves the lesson route

The tracker does not record keystroke content or other sites.

## Honesty

The dashboard states that time on a page is not understanding. When tracking is off, the UI says no study minutes are estimated. The old `studyMinutesToday` field remains in storage for compatibility and is not used as the dashboard time measure.

## Privacy

Tracking is optional and local. Learners can disable it in History preferences.
