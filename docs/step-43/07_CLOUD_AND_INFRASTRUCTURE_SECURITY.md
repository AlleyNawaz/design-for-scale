# 07 Cloud and Infrastructure Security

Date: 2026-12-27

## Existing coverage reused

`CYB-12` covers cloud security architecture. `LES-117` and `LES-118` remain published infrastructure security lessons. Step 42 already added a cloud-native security review. Step 14 project 12 triages reachable vulnerabilities. Step 43 does not repeat the Step 42 container, Kubernetes, or Terraform labs.

## Step 43 additions

The cloud lab reviews simulated configuration for:

- public storage
- wildcard IAM
- a secret in a repository
- a flat network
- wildcard Kubernetes RBAC

It also reuses the firewall path checker, dependency triage, and AI control review. The page states that no cloud account or live model is used. Dependency triage reports `scannerRan: false`.

The Security route links to the Step 42 cloud route. Studio projects `stu-cloud-config-review` and `stu-k8s-security` are local models. `sec-0031` covers public storage and wildcard identity.

## Limits

No cloud credential, cluster, or image scanner is used. Provider-specific consoles are not simulated. Learners review teaching records and existing courses.
