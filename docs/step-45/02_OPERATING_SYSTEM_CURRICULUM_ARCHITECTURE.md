# Operating System Curriculum Architecture

## Decision

Step 45 adds a lazy `os` route. It does not create a second course catalog, terminal, diagram editor, notes workspace, or assessment engine.

Published lessons remain the canonical curriculum:

- `CRS-01` and `CRS-02` for hardware and command-line foundations.
- `CRS-08` for processes, scheduling, concurrency, and IPC.
- `CRS-09` for virtual memory, filesystems, Linux diagnostics, and containers.

The route adds 21 course modules that deepen those lessons. Each module includes objectives, prerequisites, a simple explanation, a technical explanation, a diagram sequence, an example, steps, mistakes, engineering context, troubleshooting, an exercise, an assessment prompt, an interview prompt, and further reading.

## Route sections

Learn, Process, Schedule, Memory, Concurrency, Files, Diagnose, Paths, Interview, and Sources.

## Reuse

- Existing labs: `cpu-architecture`, `os-scheduling`, `linux-perms-systemd`, `docker-layers-cgroups`.
- Older scheduler helper `scheduleProcesses` stays for the older lab.
- New scheduling engine `scheduleWorkload` supports FCFS, SJF, SRTF, Round Robin, priority, and multilevel queues.
- Knowledge Workspace, Project Studio, cases, Question Bank, SRE, cloud, security, and networking routes stay the integration points.

## Persistence

Operating-system lab evidence uses `dfs-operating-systems-v1`. It is not merged into dashboard mastery. Published lesson progress still uses `dfs-learning-v2`.

## Navigation

Desktop navigation includes OS. Mobile navigation stays at seven slots. Learners reach OS through Learn, search, Curriculum, or the desktop link.
