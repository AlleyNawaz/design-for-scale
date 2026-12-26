# 04 Real-World Research

- Date: 2026-12-26
- Access date recorded on every documented source: 2026-12-26
- Method: fetch the cited primary page or paper and compare the case claims with that text.

## Sources checked

| Source | URL | What was checked |
| --- | --- | --- |
| GitLab postmortem, 2017-02-10 | https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/ | Accidental primary deletion, failed pg_dump, DMARC-rejected emails, LVM restore, about 18 hours down, about 300 GB removed, staging disks about 60 Mbps, copy about 18 hours, restore target 17:20 UTC |
| Cloudflare postmortem, 2019-07-12 | https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/ | Deploy 13:42 UTC, global terminate 14:07, recovery toward expected levels by 14:09, WAF re-enabled 14:52, simulate mode still executes, Quicksilver, 27-minute core outage |
| Google Cloud incident 19009 | https://status.cloud.google.com/incident/cloud-networking/19009 | 2019-06-02 11:45 to 15:40 US/Pacific summary, packet loss window 3 hours 19 minutes to 4 hours 25 minutes, two misconfigurations and a maintenance bug, fail-static period, BGP withdrawal |
| Dynamo SOSP 2007 paper | https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf | Consistent hashing, N/R/W, sloppy quorum, hinted handoff, vector clocks, shopping-cart merge, each service runs its own instances, trusted single administrative domain |
| Kafka 3.6 design docs | https://kafka.apache.org/36/design/design/ | Partitioned log, one consumer per partition in a group, ISR commit rule, acks trade-off, sendfile unused when SSL is enabled, committed-write wait on the order of 10 ms, possible unavailability during network partitions |
| PostgreSQL 19 log-shipping docs | https://www.postgresql.org/docs/current/warm-standby.html | Asynchronous log shipping, streaming usually under one second, slots can fill pg_wal |
| Stripe idempotent requests | https://docs.stripe.com/api/idempotent_requests | API v1 saves the first status and body after execution begins, including 500s; keys up to 255 characters; keys removed after at least 24 hours; POST accepts keys |

## Corrections made during this review

1. GitLab data-loss window. The postmortem opening says modifications between 17:20 and 00:00 UTC were lost. A later impact section says data created between 17:20 and 23:30 UTC was lost. The wipe time is about 23:30 UTC. The restore target is 17:20 UTC. The case now records both published windows.
2. Dynamo users. The paper says Amazon services and later Amazon internal services used Dynamo. It does not use the sentence "used only by Amazon internal services." The case now follows the paper wording.
3. Dynamo security. The paper says nodes are assumed trusted in a single administrative domain. The case no longer claims the paper listed authentication requirements.
4. Dynamo scale. The paper reports measurements on a couple hundred nodes. The case no longer says the initial design targeted hundreds of hosts.
5. Dynamo `R + W > N`. The fetched paper describes N, R, W, and a quorum-like technique. It does not state that inequality as a formula. The inequality is now labeled engineering interpretation.
6. Kafka date. `2025-12-19` is a last-modified stamp on the cited page, not the Kafka 3.6.0 release. The source record now uses the 2023-10-10 release date and notes the later page stamp.

## Historical versus current

- GitLab, Cloudflare, and Google cases describe those public 2017 and 2019 reports.
- Dynamo describes the 2007 paper, not current DynamoDB.
- Stripe describes the public API v1 contract. The same Stripe page also summarizes different API v2 retry behavior. The case does not describe Stripe internal storage.
- PostgreSQL documentation is the current page accessed on 2026-12-26. Operators still need the docs for their installed major version.
- Kafka documentation is the 3.6 page. Later Kafka releases may differ.

## What was not researched as production fact

Hypothetical cases invent teaching systems. They do not cite a company architecture. Older deep guides that use product names remain outside this research set and should still be read as educational designs.
