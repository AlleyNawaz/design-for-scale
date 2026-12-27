# 14 Kubernetes Scheduling and Autoscaling

Date: 2026-12-27

The Scheduling section reuses `schedulePod` from `src/domain/devops-sim-engines.ts`. Learners change CPU requests and see Scheduled or Pending.

HPA teaching math uses current replicas, observed CPU, and a target. The page explains that more replicas do not help if nodes cannot fit the requests.
