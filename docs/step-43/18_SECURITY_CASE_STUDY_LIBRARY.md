# 18 Security Case Study Library

Date: 2026-12-27

## Existing cases reused

The Step 14 cybersecurity programme already includes 20 case studies. Seven are publicly documented:

- Equifax Apache Struts Breach (2017)
- Capital One SSRF and Cloud Metadata Breach (2019)
- SolarWinds Orion Software Supply Chain Compromise (2020)
- Apache Log4j / Log4Shell Vulnerability (2021)
- MOVEit Transfer SQL Injection Campaign (2023)
- Okta Support System Credential/HAR Exposure (2023)
- XZ Utils Upstream Backdoor Attempt (2024)

The other 13 are labeled educational simulations.

The engineering case library already included `ecs-multi-tenant-saas` and cloud case `ecs-secure-cloud-data`.

## New engineering cases

| ID | Class |
| --- | --- |
| `ecs-log4shell-2021` | Documented incident |
| `ecs-secure-api-hypothetical` | Hypothetical |
| `ecs-authz-boundary-hypothetical` | Hypothetical |
| `ecs-ecommerce-threat-hypothetical` | Hypothetical |
| `ecs-cloud-config-hypothetical` | Hypothetical |
| `ecs-ir-investigation-hypothetical` | Hypothetical |
| `ecs-secure-rag-hypothetical` | Hypothetical |

The Log4Shell case uses CISA advisory AA21-356A, last revised 23 December 2021, and the Apache Log4j security page. Accessed on 2026-12-27. Confirmed facts are separated from engineering interpretation. The case does not reconstruct a named victim architecture or an exploit payload.

Hypothetical titles contain `Hypothetical`. Related paths are `path-security-engineering` and `path-security`.

## Limits

The six new hypothetical cases share one teaching template with case-specific titles, problems, and components. Step 43 did not add a second documented case for every requested incident type. Those topics remain in the Step 14 case set where a public source already exists.
