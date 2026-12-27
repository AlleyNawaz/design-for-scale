# 14 Threat Modeling Framework

Date: 2026-12-27

## Existing coverage reused

`CYB-02` teaches DFDs, STRIDE, PASTA, and abuse cases. `CYB-15` teaches secure architecture and Zero Trust. `sec-0005` covers STRIDE at trust boundaries. Step 14 project 01 detects missing controls on a threat flow. The workbench already had a Security panel.

## Step 43 additions

The threat modeling lab uses one orders flow. Learners toggle authentication, TLS, validation, audit logging, and rate limiting. The review lists assets, entry point, trust boundary, STRIDE-style findings, risk level, and a written report.

Learners select a mitigation. Hiding a button is marked as not a mitigation. The page states that remaining risk stays after the listed controls and that the review is not a professional audit.

`sec-0033` covers a STRIDE threat model for a public API. Studio project `stu-ecommerce-threat-model` asks for assets, boundaries, threats, and mitigations.

## Limits

The lab does not let the learner draw a freeform data-flow diagram. PASTA and attack trees stay in `CYB-02`. Risk levels come from the existing deterministic threat-flow engine.
