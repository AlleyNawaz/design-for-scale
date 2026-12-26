# 13 Build and Release Engineering

- Date: 2026-12-26

## Teaching

The release briefing covers pipelines, environments, artifacts, versioning, release candidates, release notes, deployment strategies, rollbacks, feature flags, migrations, and configuration.

Rolling, blue-green, and canary deployments are compared by blast radius, cost, and rollback speed. A green build is not a verified release. After rollout, health and a critical path must be checked. Failure stops the rollout and restores the previous artifact.

`LES-109` mechanics now includes post-rollout verification and abort or rollback. Content version is 1.1.0.

## Exercise, assessment, simulation, project

- `prc-ex-release-strategy`
- Assessment `prc-as-release`
- `prc-sim-release`
- Studio project `stu-safe-release`

The release simulation does not deploy, shift production traffic, or roll back a live service. The studio train promotes local digests only.
