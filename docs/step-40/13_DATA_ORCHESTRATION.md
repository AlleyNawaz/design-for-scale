# 13 Data Orchestration

Date: 2026-12-27

## Lab

The Orchestration section is an educational DAG, not Apache Airflow and not a general workflow editor.

Default tasks:

- extract
- validate
- transform
- optional quality task between transform and publish
- publish

Learners can connect or remove the quality dependency, fail `validate`, retry the failed task, and inspect execution order, logs, and downstream impact.

## Teaching

The lab explains that an orchestrator schedules bounded tasks and should not become the compute engine. Stream processors stay on unbounded events. Question Bank item `de-0029` covers the same comparison.
