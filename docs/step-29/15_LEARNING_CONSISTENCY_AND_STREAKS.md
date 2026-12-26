# 15 LEARNING CONSISTENCY AND STREAKS

- **Date:** 2026-12-26
- **Code:** `src/domain/learning/streaks.ts`

## Qualifying activity

A local day qualifies after lesson completion, quiz submit, exercise mark, goal completion, or revision mark. Opening a page does not qualify. Background requests do not write qualifying days.

## Timezone

Dates use the local calendar through `Intl.DateTimeFormat('en-CA')`. Tests pin UTC to check yesterday-still-alive and missed-day break behavior.

## Display

The streak badge appears only when the current streak is greater than 0. Copy explains how a streak starts. Missed days are not shamed. There are no streak notifications.
