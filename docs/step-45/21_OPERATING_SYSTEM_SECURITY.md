# Operating System Security

## Coverage

The security module extends Step 43 without replacing the cybersecurity curriculum. It covers isolation, memory protection, privileges, permissions, capabilities, secure boot fundamentals, sandboxing, seccomp, SELinux, AppArmor, audit logs, patching, and container limits.

Prerequisite lesson `LES-114` is the published security lesson used by the module.

## Case

`ecs-dirty-cow-2016` cites NVD for CVE-2016-5195. The case stays defensive and includes no exploit steps.

## Boundary

No exploitation tools, kernel modification environment, or host hardening script is provided. Diagnostic exercise `diag-perm` is a configuration review of a sample mode.
