# 02 Cybersecurity Curriculum Architecture

Date: 2026-12-27

## Decision

Step 43 does not create a second cybersecurity course catalog. The live curriculum is the Step 14 programme `CYB-01` to `CYB-20`, plus published structured lessons such as `LES-114` to `LES-118`, `LES-080` to `LES-082`, and `LES-130`.

The new Security engineering route maps domains A to N onto those courses. Learners open Curriculum to read the course text.

## Levels

Step 14 course levels already include Beginner, Intermediate, and Advanced. Specialist work is taught through later courses, labs, Studio projects, and the interview section. Step 43 did not invent new professional levels or certification tracks.

## Domain map

| Domain | Courses reused | What the Security route adds |
| --- | --- | --- |
| A Fundamentals | `CYB-01`, `LES-114` | Learn section fundamentals |
| B Network and infrastructure | `CYB-09`, `LES-115` | Link to existing network labs |
| C Application security | `CYB-07`, `LES-116` | AppSec lab |
| D Identity and access | `CYB-05`, `CYB-06`, `LES-081`, `LES-082` | Auth lab |
| E Cryptography | `CYB-03`, `CYB-04`, `LES-115` | Crypto lab notes |
| F Backend and API | `CYB-08`, `LES-080` | API lab |
| G Cloud and infrastructure | `CYB-12`, `LES-117` | Cloud review lab and Step 42 link |
| H Supply chain | `CYB-13`, `LES-118` | Dependency triage in the cloud lab |
| I Database and data | `CYB-11`, `CYB-18` | Tenant row filter in the API lab |
| J AI security | `CYB-19`, `LES-130` | AI control review on the 2026 list |
| K Security operations | `CYB-16`, `LES-110` | Synthetic operations lab and Step 39 link |
| L Incident response | `CYB-16`, `CYB-17` | Incident summary gate |
| M Governance and compliance | `CYB-20`, `LES-114` | Standards library |
| N Threat modeling | `CYB-02`, `CYB-15`, `LES-114` | Threat model lab and workbench review |

## Course inventory reused

`CYB-01` Foundations. `CYB-02` Threat modelling. `CYB-03` Cryptography fundamentals. `CYB-04` Applied cryptography. `CYB-05` Authentication. `CYB-06` Authorisation and IAM. `CYB-07` Web application security and OWASP Top 10:2025. `CYB-08` API security and OWASP API Top 10:2023. `CYB-09` Network security. `CYB-10` Host security. `CYB-11` Database security. `CYB-12` Cloud security. `CYB-13` Software security engineering. `CYB-14` Security testing. `CYB-15` Secure architecture and Zero Trust. `CYB-16` Security operations and incident response. `CYB-17` Digital forensics. `CYB-18` Privacy engineering. `CYB-19` AI security. `CYB-20` Governance.

Live count: 20 courses and 22 course lessons. `CYB-01` and `CYB-07` each have two lessons. The others have one lesson each.

## Learning paths

`path-security` remains. `path-security-engineering` extends it with `CRS-35` and `CRS-28`. The Security route also lists 11 goal paths with prerequisites, objectives, courses, exercises, projects, effort assumptions, and competencies. Those paths do not claim certification or employment outcomes.

## What was not rewritten

The compact `CYB` lessons were not converted into the 16-section structured lesson schema. Canonical published lessons remain `135 / 160`. No unpublished curriculum lesson was published to raise a completion count.
