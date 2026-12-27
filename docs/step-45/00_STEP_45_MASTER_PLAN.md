# Step 45 Master Plan

## Mission

Add an Operating Systems and Computer Systems Engineering learning area inside Design for Scale. The area teaches how operating systems run programs, manage processes and threads, schedule CPUs, protect memory, store files, and isolate containers. Learners practice with deterministic educational simulations.

This plan was written after inspecting the live repository. Steps 05 and 13 already published hardware, operating system, Linux, and container lessons and labs. Step 45 reuses that material. It does not create a second course catalog, terminal, diagram editor, notes system, or assessment engine.

## Existing foundation

- Published lessons `LES-001` through `LES-012`, `LES-035` through `LES-043`, plus related command-line lessons `LES-005` and `LES-006`.
- Existing labs: `cpu-architecture`, `os-scheduling`, `linux-perms-systemd`, and `docker-layers-cgroups`.
- Existing scheduler helper `scheduleProcesses` supports FCFS, non-preemptive SJF, and Round Robin for the older lab.
- Question Bank subject `operating-systems` currently holds `os-0001` through `os-0010`.
- Step 39 SRE, Step 42 cloud native, Step 43 security, and Step 44 networking routes already exist.
- Project Studio categories stay within the existing six categories.
- Case domains stay within the existing case domain list.

## Implementation decisions

1. Add a lazy `os` route, matching the Step 39 to Step 44 pattern.
2. Persist operating-system lab evidence in `dfs-operating-systems-v1`. Do not merge that local score into dashboard mastery.
3. Keep mobile navigation at seven slots. Learners reach OS through Learn, search, Curriculum, or desktop navigation.
4. Implement deterministic engines for process and thread state, scheduling metrics, address translation, TLB, page replacement, allocation, deadlock detection, synchronization, filesystem permissions, I/O models, and Linux diagnostic sample outputs.
5. Label every simulator as an educational model. Do not execute host commands, control real processes, or run learner code.
6. Reuse published lessons and existing labs. Deepen missing topics in the operating systems route rather than rewriting the 16-section lesson catalog.
7. Add learning paths that point at published courses.
8. Extend the Question Bank, case library, and Project Studio without duplicate systems.
9. Add `validate:operatingsystems` and wire it into CI.
10. Document actual results. Do not claim live browser QA, a real shell, or control of the host operating system.

## Out of scope

- Hosted learner API, login, or account sync.
- A real shell, host process controller, or kernel module loader.
- Offensive exploitation tools or unrestricted kernel modification.
- A second architecture editor or notes workspace.
- Rewriting unpublished Step 03 lessons.
- Starting Step 46.

## Acceptance approach

Verify scheduling waiting, turnaround, and response times, virtual address translation, page replacement, deadlock detection, permission checks, and invalid input with automated tests. Run the existing project validators plus `validate:operatingsystems`. Record exact results in the Step 45 reports.
