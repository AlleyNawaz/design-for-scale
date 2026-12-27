# 17 Security Project Studio Integration

Date: 2026-12-27

## Reuse

Project Studio remains the only long-form project system. Existing `stu-auth-service` was kept. Published Studio projects are now 60, including 15 new security engineering projects.

## New projects

| ID | Title | Difficulty | Hours |
| --- | --- | --- | --- |
| `stu-secure-rest-api` | Secure REST API | Beginner | 16 |
| `stu-authz-boundary` | Authentication and authorization service | Intermediate | 18 |
| `stu-multitenant-saas-sec` | Secure multi-tenant SaaS architecture | Advanced | 20 |
| `stu-ecommerce-threat-model` | Threat modeling for an e-commerce platform | Intermediate | 16 |
| `stu-secure-upload` | Secure file upload system | Beginner | 14 |
| `stu-cloud-config-review` | Cloud security configuration review | Intermediate | 16 |
| `stu-k8s-security` | Kubernetes security architecture | Advanced | 20 |
| `stu-secure-cicd` | Secure CI/CD pipeline | Advanced | 18 |
| `stu-supply-chain-review` | Software supply chain security review | Intermediate | 16 |
| `stu-sec-monitoring` | Security monitoring dashboard | Intermediate | 16 |
| `stu-ir-investigation` | Incident response investigation | Advanced | 18 |
| `stu-secure-rag` | Secure RAG application | Advanced | 20 |
| `stu-api-security-assess` | API security assessment | Intermediate | 16 |
| `stu-distributed-sec-review` | Security architecture review for a distributed system | Expert | 28 |
| `stu-ssdlc-project` | Secure software development lifecycle project | Beginner | 18 |

Each project has a problem, requirements, architecture notes, phases, starter, validation commands, quality checklist, extensions, rubric, and report prompts. Starters live under `examples/studio-starters/`.

## Honest limits

The 15 projects share one builder template. Case-specific titles, problems, phases, and starter folders differ. The starter exports a factory that throws `NOT_IMPLEMENTED` until the learner writes the model. Smoke tests passed 63 / 63. The app does not claim the learner deployed a project.

Step 14 standalone projects in `examples/security-projects/` remain available and are separate from Studio.
