# 04 Batch Processing

Date: 2026-12-27

## Lab

The Batch section lets learners change input record count, worker count, partition count, processing speed, worker failure rate, retry policy, and partition skew.

## Model

- Records are assigned to partitions.
- Skew puts 70 percent of records on the first partition.
- Wall time follows the slowest partition, not a perfect divide-by-workers estimate.
- Failures can retry or lose partitions depending on the retry policy.
- The UI compares elapsed seconds with an ideal linear estimate.

## Teaching coverage

The lab explains that MapReduce still maps, shuffles by key, and reduces. Practical batch uses such as logs, daily sales, user activity, monthly reports, and financial transactions are taught in the linked Step 16 courses and canonical lessons. This lab focuses on parallelism, imbalance, and retries.

The model is not a Spark or Hadoop cluster.
