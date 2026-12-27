# 01 Cloud Native Product Architecture

Date: 2026-12-27

## Decision

Step 42 adds a lazy `cloud` route. It does not add a second architecture editor, a second developer portal, a Docker daemon, a Kubernetes cluster, a Terraform apply path, or a cloud account.

## Surfaces

- `src/components/cloud-native/cloud-native-view.tsx`: connected learning labs
- `src/domain/cloud-native/`: deterministic engines, curriculum notes, and local progress
- Existing Step 12 and Step 13 lessons, labs, engines, and example projects remain the canonical cloud and DevOps material
- Project Studio, cases, Question Bank, Practices, the developer platform, SRE operations, and the workbench are reused

## Persistence

Learner lab progress is stored in `dfs-cloud-native-v1`. Public learning does not require login. There is no account sync. Published lesson progress still uses `dfs-learning-v2`.

## Honesty rules

Every lab labels educational simulation. Terraform plans are not applied. Image reviews do not claim a scanner ran. Cost uses learner-supplied hypothetical prices.
