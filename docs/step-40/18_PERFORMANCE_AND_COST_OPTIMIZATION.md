# 18 Performance and Cost Optimization

Date: 2026-12-27

## Challenge

The Cost section compares a full scan with a pruned scan. The model uses explicit educational rates:

- scan: 0.005 units per GB
- compute: 0.4 units per hour
- storage: 0.02 units per GB-month

The pruned scan is cheaper in this fixture. The UI states that these figures are not AWS, GCP, or Azure prices.

## Teaching

The lab names partition pruning, columnar files, and fewer shuffles as levers. Distributed and lakehouse labs cover skew, small files, and compaction.
