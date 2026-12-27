# 08 Software Supply Chain Security

Date: 2026-12-27

## Existing coverage reused

`CYB-13` and `CYB-14` cover secure development, testing, and dependency risk. `LES-118` remains the structured supply-chain lesson. `sec-0017` already covers SLSA, SBOMs, and signing. Step 14 case studies include SolarWinds and XZ Utils as publicly documented incidents.

## Step 43 additions

The cloud lab includes dependency triage with CVSS, reachability, exposure, and fix availability. It states that no scanner ran.

Studio projects `stu-secure-cicd` and `stu-supply-chain-review` ask learners to keep secrets out of logs, block unsigned promotion, and record a lockfile inventory.

The new engineering case `ecs-log4shell-2021` teaches inventory and patching from CISA AA21-356A and the Apache Log4j security page. It does not publish an exploit payload.

`sec-0032` covers lockfiles, SBOMs, and transitive inventory.

## Limits

The app does not scan the learner repository, generate a real SBOM, or verify artifact signatures. CI/CD projects are local Node models.
