# 07 Failure Analysis

- Date: 2026-12-26

## Incident method

The reader incident section separates:

- triggering event
- root cause
- contributing factors
- detection
- detection failure
- customer impact
- recovery
- recovery failure
- communication
- prevention
- follow-up

Documented incidents say the details come from the cited public report. Hypothetical incidents say the timeline is invented for teaching.

## Documented incidents

### GitLab.com, January 31, 2017

The public postmortem describes an accidental primary data-directory removal during a standby rebuild. Replication had already stopped. The standby directory had been wiped. pg_dump backups were missing. Failure emails were rejected. Azure disk snapshots were not enabled for the database servers. Recovery used an LVM snapshot and a slow staging copy.

The case uses blameless language: the mistaken host is named, and the missing restore ownership, backup monitoring, and host identity checks are named with it.

The same postmortem states two data-loss windows. The case records both and treats 17:20 UTC as the restore target.

### Cloudflare, July 2, 2019

The public postmortem describes a WAF managed-rule deploy at 13:42 UTC, CPU exhaustion on HTTP and HTTPS serving cores, a 27-minute core outage, global terminate at 14:07, traffic recovery toward expected levels by 14:09, and WAF re-enable at 14:52. Simulate mode still executed the rule. Control-plane access depended on the failing edge.

### Google Cloud incident 19009, June 2, 2019

The public status report describes packet loss after maintenance automation descheduled network control-plane jobs in multiple physical locations. Two misconfigurations and a software bug combined. The network ran fail-static for several minutes, then BGP routes were withdrawn. Debugging tools competed for the congested network. Configuration had to be rebuilt after the control plane was descheduled.

## Hypothetical incidents

- `ecs-payment-ledger` invents a timeout that is treated as a confirmed failure and then retried with a new key.
- `ecs-cascading-overload` invents a short database stall that layered retries keep alive after the stall ends.

Both incidents are labeled hypothetical.

## Failure scenarios on every case

Every published case also has failure scenarios with three parts: what happens, how the architecture responds, and where it remains vulnerable. Examples include replica lag, simulate-mode rule execution, leader failover, consumer crash after processing, asynchronous standby loss, cache outage, duplicate webhook delivery, and autoscale during overload.

## Limits

- No private incident record was used.
- Follow-up lists for documented incidents stay inside the public report. The GitLab case does not claim which 2017 improvements are still in force.
- Hypothetical timelines are teaching devices.
