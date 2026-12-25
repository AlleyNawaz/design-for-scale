# 07. Operating Systems Course Report

Project: Design for Scale
Phase: Step 05 (Computer Science Foundation Programme)

Complete 9-lesson OS & Linux internals curriculum covering syscalls, schedulers, concurrency/CAS, deadlocks, IPC/SIGTERM, virtual memory/TLB/COW, inodes/fsync, triage tools, and containers.

## CRS-08: Processes, Threads, Scheduling and Concurrency

- **Status:** 5/5 published (COMPLETE)
- **Difficulty:** Intermediate | **Est. Time:** 20h | **Prerequisites:** CRS-02, CRS-03
- **Capstone:** Simulate a bounded producer-consumer queue with synchronization invariants, proving zero lost updates and zero deadlock.

| Lesson ID | Title | Level | Time | Status | Code (Verified) | Diagrams | Exercises | Quiz |
| --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: |
| `LES-035` | Kernel Space, User Space, System Calls, Processes and Threads | Intermediate | 60m | `published` | 1 (1 verified) | 1 | 1 | 2 |
| `LES-036` | CPU Scheduling Algorithms, Preemption and Throughput vs Latency | Intermediate | 55m | `published` | 1 (1 verified) | 1 | 1 | 2 |
| `LES-037` | Concurrency vs Parallelism, Race Conditions, Mutexes and Semaphores | Intermediate | 65m | `published` | 1 (1 verified) | 1 | 1 | 2 |
| `LES-038` | Deadlocks, Livelocks, Starvation and Lock-Ordering Prevention | Intermediate | 55m | `published` | 1 (1 verified) | 1 | 1 | 2 |
| `LES-039` | Signals, Inter-Process Communication (Pipes, Shared Memory, Sockets) | Intermediate | 50m | `published` | 1 (1 verified) | 1 | 1 | 2 |

## CRS-09: Virtual Memory, File Systems, Linux Internals and Containers

- **Status:** 4/4 published (COMPLETE)
- **Difficulty:** Intermediate | **Est. Time:** 18h | **Prerequisites:** CRS-08
- **Capstone:** Inspect a running process memory map, open file descriptors, page faults, and cgroup limits to produce a diagnostic brief.

| Lesson ID | Title | Level | Time | Status | Code (Verified) | Diagrams | Exercises | Quiz |
| --- | --- | --- | ---: | --- | ---: | ---: | ---: | ---: |
| `LES-040` | Virtual Memory, Page Tables, TLB, Page Faults and Replacement | Intermediate | 65m | `published` | 1 (1 verified) | 1 | 1 | 2 |
| `LES-041` | File Systems, Inodes, File Descriptors, Journaling and fsync | Intermediate | 60m | `published` | 1 (1 verified) | 1 | 1 | 2 |
| `LES-042` | Linux Diagnostics: Processes, Memory, I/O and Networking Tools | Intermediate | 55m | `published` | 1 (1 verified) | 1 | 1 | 2 |
| `LES-043` | Linux Namespaces, Cgroups and How Containers Actually Work | Intermediate | 55m | `published` | 1 (1 verified) | 1 | 1 | 2 |
