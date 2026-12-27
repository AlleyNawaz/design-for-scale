# 05 Stream Processing

Date: 2026-12-27

## Lab

The Streaming section is a deterministic partitioned-log simulation. Learners can change producers, events per producer, partitions, consumers, throughput, a failed consumer, and delivery mode. They can inspect produced counts, offsets, lag, late events from a tumbling window, and a replay preview from a chosen offset.

## Concepts covered in the lab

- Producers, partitions, offsets, consumer groups, lag, replay
- Ordering within a partition
- At-most-once, at-least-once, and effectively-once notes
- Event time versus late events through a watermarked tumbling window
- Difference between a Kafka-style log and a traditional message queue
- Flink and Spark Structured Streaming as processors that add event time and state

## Honest limit

This lab does not start Kafka, Flink, or Spark. Existing lessons `LES-119` to `LES-121` remain the canonical Kafka teaching path.
