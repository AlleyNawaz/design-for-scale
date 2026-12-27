# Containers and Resource Isolation

## Coverage

The container module extends Steps 42 and 44. It covers PID, network, mount, user, IPC, and UTS namespaces, cgroups, CPU and memory limits, filesystem isolation, runtimes, and the difference between containers and virtual machines.

`LES-043` and the existing `docker-layers-cgroups` lab remain the published base. Question Bank item `os-0017` states that containers share the host kernel.

## Boundary

No container runtime is started. The hypothetical container OOM case is labeled hypothetical.
