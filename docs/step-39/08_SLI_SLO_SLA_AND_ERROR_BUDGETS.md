# 08 SLI, SLO, SLA, and Error Budgets

The SLO tab lets a learner set:

- SLI kind: availability, latency, durability, freshness, or correctness
- SLO percent
- SLA percent
- Window days
- Eligible requests
- Bad requests

It calculates allowed downtime, SLI, consumed budget, remaining budget, burn rate, and SLO versus SLA action.

Multi-window burn uses the existing Step 15 engine: 14.4x page, 6x page, and 1x ticket.

Assumptions are shown in the UI. An SLO is treated as a target for a defined SLI, not as a promise of uninterrupted uptime.
