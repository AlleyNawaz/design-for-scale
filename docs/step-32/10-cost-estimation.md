# 10 Cost Estimation

- Date: 2026-12-26

Cost exercises name currency, pricing date, region, pricing assumptions, infrastructure assumptions, and cost drivers. They do not invent vendor prices.

## Published cost exercises

### GitLab 2017

- Currency: USD
- Pricing date: 2017 incident context; no current vendor quote is used
- Region: staging and production hosts described by GitLab, without a published price sheet
- Public cost fact used: staging used cheaper Azure classic disks without Premium Storage
- Drivers: staging disk class, backup storage, restore duration and staff time
- Note: pricing was not invented

The postmortem says those cheaper disks became the restore bottleneck. The case uses that operational consequence. It does not convert the incident into a current cloud bill.

### Hypothetical URL shortener

- Currency: USD
- Pricing date: no vendor price sheet is used
- Region: unspecified teaching region
- Drivers: redirect compute, cache memory, database storage, analytics retention
- Note: pricing was not invented. This exercise names cost drivers only.

## Cases without a cost block

The other published cases discuss cost only where a decision already has an operational consequence, such as cheaper disks or extra replicas. They do not include a priced estimate.

## Why prices were omitted

Current public cloud prices vary by region, discount, and date. This step had no authorized pricing source to quote. Naming drivers is the honest exercise. A later step can add dated price sheets if those sheets are fetched and cited.

## Validator rule

A cost block must identify currency, pricing date, and region, and its note must say that vendor prices were not invented or that the figure is not a vendor quote.
