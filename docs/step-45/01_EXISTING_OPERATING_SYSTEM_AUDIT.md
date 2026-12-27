# Existing Operating System Audit

Inspected on 2026-12-27 against the live working tree. Earlier step reports were used only as maps. Planned features were not assumed to exist.

## What already exists

### Published lessons

`CRS-01` Computing Fundamentals publishes hardware and command-line foundations:

- `LES-001` How CPU, RAM, Storage and Peripherals Run a Program
- `LES-005` Command-Line Fundamentals, Pipes, Redirection and Filesystems
- `LES-006` Environment Variables, Configuration and Inspecting Processes

`CRS-02` CPU Architecture publishes:

- `LES-007` Registers, ALU, Control Unit and the Fetch-Decode-Execute Cycle
- `LES-008` Assembly Fundamentals, Calling Conventions and Stack Frames
- `LES-009` Pipelining, Hazards and Branch Prediction
- `LES-010` L1/L2/L3 Cache Hierarchy, Cache Lines and False Sharing
- `LES-011` Interrupts, DMA, Storage Devices and I/O Latency
- `LES-012` Multicore Processors, SIMD and GPU Architecture

`CRS-08` Processes, Threads, Scheduling and Concurrency publishes:

- `LES-035` Kernel Space, User Space, System Calls, Processes and Threads
- `LES-036` CPU Scheduling Algorithms, Preemption and Throughput vs Latency
- `LES-037` Concurrency vs Parallelism, Race Conditions, Mutexes and Semaphores
- `LES-038` Deadlocks, Livelocks, Starvation and Lock-Ordering Prevention
- `LES-039` Signals, Inter-Process Communication

`CRS-09` Virtual Memory, File Systems, Linux Internals and Containers publishes:

- `LES-040` Virtual Memory, Page Tables, TLB, Page Faults and Replacement
- `LES-041` File Systems, Inodes, File Descriptors, Journaling and fsync
- `LES-042` Linux Diagnostics: Processes, Memory, I/O and Networking Tools
- `LES-043` Linux Namespaces, Cgroups and How Containers Actually Work

A legacy lesson, `processes-threads-virtual-memory`, still exists in the older catalog. Published structured lessons are the canonical curriculum. Unpublished Step 03 lessons were not rewritten.

Related published courses also touch operating systems:

- `CRS-03` stack and heap references
- `CRS-14` database storage and buffer concepts
- `CRS-26` containers and Kubernetes
- `CRS-28` reliability and performance
- Step 42 cloud-native route covers containers from an operations angle
- Step 43 security route covers defensive isolation without a full OS internals course
- Step 44 networking route covers protocols. Linux socket and kernel networking detail is still thin.

### Labs and calculators

- `cpu-architecture` converts integers and steps a fetch-decode-execute cycle. It is not a full hardware simulator.
- `os-scheduling` uses `scheduleProcesses` for FCFS, non-preemptive SJF, and Round Robin on a fixed four-process workload. It also shows a circular-wait deadlock toggle. It does not compute response time, SRTF, priority, or multilevel queues.
- `linux-perms-systemd` converts octal permissions and steps a systemd-style state. It is not a live systemd session.
- `docker-layers-cgroups` models image layers and a cgroup memory limit. It does not run Docker.
- The existing scheduler helper does not reject every invalid input class and does not expose per-process waiting, turnaround, and response tables.

### Question Bank, cases, Studio, and paths

- `operating-systems` has 10 published questions, `os-0001` through `os-0010`.
- Topics already covered include process versus thread, mutex versus semaphore, deadlock, virtual memory, namespaces, epoll, deleted log files, signals, bash, and Linux network triage.
- Gaps include scheduling calculations, address translation, page replacement, system-call versus library distinction, IPC comparison, virtualization, and diagnostic interpretation.
- No dedicated operating-system case domain exists. New cases must use an existing allowed domain.
- Project Studio published count after Step 44 is 75.
- Learning paths do not yet include a dedicated operating-systems path set.

### Platform constraints

- There is no hosted learner API, login, or applied database.
- Progress stays in browser localStorage.
- Mobile navigation has seven slots.
- The app must not execute arbitrary learner code or host shell commands.
- Live browser QA tooling was not available during this audit.

## What needs new work

- A connected operating-systems route that teaches the missing depth without duplicating published lessons.
- Deterministic labs for process and thread state, expanded scheduling math, virtual memory, concurrency and deadlock, filesystem and I/O, and Linux diagnostics with controlled sample outputs.
- Learning paths, Question Bank items, cases, and Studio projects.
- Tests for calculations, state transitions, invalid input, progress persistence, and journeys.

## Reuse decisions

- Keep `CRS-01`, `CRS-02`, `CRS-08`, and `CRS-09` as the published lesson base.
- Keep the four existing OS-related labs and link them from the new route.
- Keep `scheduleProcesses` for the older lab. Add a fuller scheduling engine for the new laboratory.
- Reuse Project Studio, cases, Question Bank, Knowledge Workspace, workbench, SRE, cloud, security, and networking routes.
- Do not add a real terminal, second notes system, or second assessment engine.
