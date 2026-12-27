# 01 SRE Product Architecture

- Date: 2026-12-27
- Status: implemented locally

## Decision

Step 39 adds one dedicated SRE operations route. It does not add a second architecture editor, a second failure simulator, or a second learner dashboard.

The live route is `sre`. The view is lazy-loaded from `src/components/sre-ops/sre-ops-view.tsx`.

## Reused systems

- Step 15 math in `src/domain/sre-sim-engines.ts` for availability, SLI, error budget, SLO versus SLA, and multi-window burn rate
- Step 15 Curriculum SRE tab, labs, and lessons `LES-110` to `LES-113`
- Step 38 `simulateCapacity`, `simulateQueue`, and `runFailureLab`
- Active Playground blueprint, or the `saas-api` preset if the canvas is empty
- Knowledge workspace `saveWorkspaceNote`
- Case library records `ecs-gitlab-2017-database` and `ecs-cloudflare-2019-waf`
- Existing Question Bank and assessment engine

## New modules

- `src/domain/sre-ops/dataset.ts`: deterministic synthetic telemetry
- `src/domain/sre-ops/engines.ts`: metrics, logs, traces, SLO windows, alerts, health, query subset
- `src/domain/sre-ops/incidents.ts`: five investigation scenarios
- `src/domain/sre-ops/learning.ts`: teaching copy, paths, exercises
- `src/domain/sre-ops/progress.ts`: `dfs-sre-ops-v1`

## Persistence

Learner SRE work stays in this browser. There is no account sync. The error-boundary reset now also clears `dfs-sre-ops-v1`.

## Navigation

Desktop navigation and search expose SRE. Mobile navigation stays at seven slots. The Learn slot highlights while the SRE route is open. The Curriculum SRE tab can open the operations area.
