# 32 Testing and Validation

Date: 2026-12-27

## New tests

- `src/domain/__tests__/cloud-native.test.ts`: 7 tests
- `src/domain/__tests__/cloud-native-journeys.test.tsx`: 3 tests
- `npm run validate:cloudnative`: 2 files, 10 tests, passed

Coverage includes Dockerfile parsing, Compose relationships, workload scaling, service discovery, storage bind, scheduling, gated troubleshooting, Terraform plan and drift, Ansible idempotency, GitOps status, pipeline blocking, platform checklist, mesh bounds, security findings, hypothetical cost, recovery objectives, access-control style reviews, and local progress.

## Existing gates

- `validate:lessons`: 135 / 160 published, 0 errors, 46 warnings
- `validate:qbank`: 278, 0 errors, 0 warnings
- `validate:assessment`: passed
- `validate:cases`: passed
- `validate:studio`: passed, 48 smoke tests
- `validate:practices`: passed
- `validate:collaboration`: passed
- `validate:knowledge`: passed
- `validate:platform`: passed
- `validate:workbench`: 21 / 21
- `validate:sreops`: 6 / 6
- `validate:dataplatform`: 15 / 15
- `validate:aiengineering`: 9 / 9
- `validate:cloudnative`: 10 / 10
- `typecheck`: 0 errors
- `lint`: 0 errors
- `test:examples`: 166 / 166
- `npm test`: 75 / 75 files, 376 / 376 tests, 16.82 s
- `build`: index 773.17 kB, gzip 227.47 kB, `cloud-native-view` 56.79 kB, gzip 15.76 kB
- `smoke:dist`: 0 errors, 137 assets

`npm test` was run alone after validators. An earlier QBank depth failure on `cd-0028` was fixed before this re-run. Tests were not weakened. Live browser QA was not run. No Docker daemon, Kubernetes cluster, Terraform apply, or cloud account was executed.
