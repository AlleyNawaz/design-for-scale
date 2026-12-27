# 15 Security Lab Implementation

Date: 2026-12-27

## Reused labs

The 30 Step 14 labs remain in `CyberLabsSuite`. Opening security labs from the Security route or the Curriculum cybersecurity tab now sets the Labs track to `cyber`.

## New Security route labs

| Section | What the learner does | Engine |
| --- | --- | --- |
| AppSec | Review input, encoding, SQL binding, cookies, headers, and upload | `reviewInputValidation`, `reviewOutputEncoding`, `reviewSqlBinding`, `reviewSession`, `reviewHeaders`, `reviewUpload` |
| Auth | Inspect an authentication flow and find insecure settings | `reviewAuthFlow` |
| Threat model | Toggle controls, read the report, choose a mitigation | `reviewThreatFlow` |
| Crypto | Choose a primitive and read a certificate check | `reviewCryptoChoice`, `reviewCertificate` |
| API | Change object owner and review authorization, webhook, and tenant filter | `reviewApiRequest`, `reviewWebhook`, `reviewTenantRows` |
| Cloud | Toggle storage, IAM, secrets, network, and RBAC | `reviewCloudConfig`, `reviewNetworkPath`, `reviewDependency`, `reviewAiControls` |
| Operations | Review synthetic events, set a threshold, write a summary | `reviewSyntheticEvents`, `prioritizeAlert` |
| Architecture | Read an educational review of a sample blueprint | `reviewSecurityArchitecture` |

Progress is stored in `dfs-security-engineering-v1`. Recording a lab is practice evidence. It is not mastery and not a certification.

## Safety

Every lab shows the educational simulation label. The labs do not scan hosts, run exploits, execute learner shell commands, or contact a live SOC. Synthetic operations events are labeled synthetic.

Studio starter smoke tests pass. Acceptance tests fail until the learner implements the model. The web app does not run that project code.
