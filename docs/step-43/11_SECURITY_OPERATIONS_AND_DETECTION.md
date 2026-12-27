# 11 Security Operations and Detection

Date: 2026-12-27

## Existing coverage reused

`CYB-16` covers monitoring, detection, SIEM concepts, and alert triage. Step 39 already provides synthetic metrics, logs, traces, and incident investigation. Step 14 project 13 flags brute-force bursts. The Security route links to SRE rather than building a second observability product.

## Step 43 additions

The operations lab uses seven synthetic events. Every event note starts with `Synthetic`. Learners can:

- review the event table
- set a failed-login threshold
- see a detection rule and correlation note
- see alert priority
- write an incident summary of at least 24 characters

`sec-0036` covers synthetic alert triage and log correlation. Studio project `stu-sec-monitoring` uses the same teaching idea.

## Limits

There is no SIEM, endpoint agent, or live log pipeline. The rule is a single failed-login threshold over a fixed sample. Coverage measurement and threat hunting stay in `CYB-16`.
