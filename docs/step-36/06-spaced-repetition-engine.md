# 06 Spaced Repetition Engine

- Date: 2026-12-26

## Algorithm

The scheduler is an SM-2 variant.

Ratings map to SM-2 quality:

- Again = 1
- Difficult = 3
- Good = 4
- Easy = 5

Quality below 3 resets repetitions and sets the interval to 1 day. A successful first review uses 1 day. The second successful review uses 6 days. Later reviews multiply the previous interval by ease. Ease cannot fall below 1.3.

A new card is due immediately so a learner can revise without waiting.

## Limits

SM-2 is a scheduling heuristic. It does not guarantee long-term retention. Difficult still counts as a successful recall in this mapping, with a lower ease than Good or Easy.

The product does not invent review activity and does not require a daily streak.

Due, overdue, and upcoming counts are computed from stored schedules. Overdue means the due time is more than 24 hours in the past.
