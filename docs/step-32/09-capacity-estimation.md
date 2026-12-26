# 09 Capacity Estimation

- Date: 2026-12-26

Capacity exercises show assumptions, stepwise formulas, results, and uncertainty. They are teaching estimates.

## Published exercises

| Case | Exercise | What it estimates |
| --- | --- | --- |
| GitLab 2017 | Educational restore-time estimate | Copy time from published size and staging disk rate |
| Dynamo 2007 | Educational quorum latency check | Wait for W acknowledgements using invented sample latencies |
| Kafka 3.6 | Educational consumer parallelism check | Active consumers limited by partition count |
| URL shortener | Educational redirect traffic estimate | Average and peak-hour redirects per second |
| Job processing | Educational worker count estimate | Workers needed for a hypothetical arrival rate |
| Cascading overload | Educational retry amplification check | Worst-case attempt multiplication across three retry layers |

## Example: GitLab restore arithmetic

Assumptions taken from the postmortem:

- about 300 GB copied
- staging disks about 60 Mbps, treated as about 7.5 MB/s
- rough transfer `300 GB / 7.5 MB/s` is about 11 hours of raw transfer

The postmortem says copying took around 18 hours. The case states that the arithmetic is an educational check, not a reconstruction of every restore step.

## Example: URL shortener traffic

Assumptions:

- 2 million redirects per day
- peak hour carries 15 percent of daily redirects
- peak hour treated as 3,600 seconds

Results:

- about 23 redirects/s average
- 300,000 peak-hour redirects
- about 83 redirects/s peak-hour average

The case says a viral link can exceed that average.

## Cases without a capacity block

Cloudflare, Google Cloud, PostgreSQL, Stripe, multi-tenant SaaS, and the payment ledger do not include a capacity exercise. Their quantitative claims stay inside the cited source or the written challenge.

## Rules followed

- Units are named.
- Assumptions are listed before the arithmetic.
- Uncertainty is required when a capacity block exists.
- Invented teaching numbers are labeled as teaching numbers.
- Published GitLab figures stay attributed to the postmortem.
