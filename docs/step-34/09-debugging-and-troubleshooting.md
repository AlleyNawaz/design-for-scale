# 09 Debugging and Troubleshooting

- Date: 2026-12-26

## Process

The hub teaches a repeatable process: reproduce, read the error and stack, compare environments, form one hypothesis, test it, then change the smallest cause.

Related lessons: `LES-018`, `LES-042`, `LES-099`, `LES-111`, `LES-112`. `LES-041` remains filesystem teaching and is not used as a Linux diagnostics substitute.

## Scenarios

| Exercise | Scenario |
| --- | --- |
| `prc-ex-debug-prod` | API works locally and fails in production because one replica lacks `DATABASE_URL` |
| `prc-ex-debug-slow-query` | A query became slow; read the plan before adding a cache |
| `prc-ex-debug-double-job` | A background job sent mail twice after a timeout retry |
| `prc-ex-debug-regression` | A deploy introduced a checkout regression |

The debugging briefing also names unexpected frontend status codes and load failures. Those two shapes are taught in the briefing. They do not yet have dedicated exercises.

## Simulation

`prc-sim-incident` walks confirm impact, contain, gather evidence, then lasting fix. It does not page anyone or change production.
