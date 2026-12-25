# 06. Programming and Software Engineering Syllabus

Project: Design for Scale
Phase: Step 03 (Complete University-Level Curriculum Architecture)
Canonical Source: `docs/curriculum/curriculum-data.json`

Covers language-independent programming fundamentals (with multi-language comparisons across C, C++, Python, Java, JS), OS processes/concurrency/virtual memory/containers, paradigms/OOP/SOLID, design patterns, Git, testing pyramid, and CI/CD.

**Scope:** DOM-03, DOM-06, DOM-07, DOM-08 | **Courses:** 6 | **Lessons:** 26 | **Estimated Time:** 108 hours

---
## CRS-03: Core Programming Concepts and Problem Solving

- **Domain:** DOM-03 (Programming Fundamentals)
- **Difficulty:** Beginner
- **Estimated Time:** 24 hours
- **Target Audience:** Beginners moving from reading code to writing structured, debuggable programs.
- **Prerequisites:** CRS-01
- **Expected Prior Knowledge:** Basic familiarity with files, text editors, and running shell commands.
- **Skills Gained:** Control flow modeling, Memory tracing, Recursion, Debugging, Basic testing
- **Related Courses:** CRS-04, CRS-06, CRS-10
- **Next Recommended Course:** CRS-06

Teach language-independent program construction with targeted comparisons across C, Python, Java, C++, and JavaScript where runtime mechanics differ.

### Measurable Learning Outcomes

1. Write clear programs using variables, conditionals, loops, functions, collections, and error handling.
2. Trace stack vs heap memory, pass-by-value vs references, and recursion call frames accurately.
3. Isolate bugs systematically with assertions, stack traces, and automated unit checks.

**Final Project / Capstone:** Build a CLI contact/task manager storing validated JSON records, with error handling and automated unit tests.

### MOD-03-01: State, Control Flow and Functions

#### LES-013: Variables, Types, Expressions, Operators and Conditionals

- **Type:** `programming` | **Difficulty:** Beginner | **Est. Time:** 50 min | **Prereqs:** LES-002
- **Learning Objectives:** Compare static vs dynamic typing across C, Java, Python, and JS. Prevent equality coercion, integer division, and floating-point precision bugs.
- **Concepts Covered:** Primitive types, IEEE 754 float trap, Short-circuit boolean logic, Branching
- **Practical Relevance:** Prevents classic money-rounding (0.1 + 0.2) and truthiness defects.
- **Code / Demo:** Decimal cents vs float comparison in Python and JS
- **Diagram:** Inline SVG: Branch execution flow graph
- **Lab / Activity:** Write a fee calculator avoiding float rounding errors
- **Knowledge Check & Assessment:** 4 bug-spotting snippets
- **Interview Mapping:** programming-languages: float precision; static vs dynamic typing
- **Glossary Terms:** Static Typing, Dynamic Typing, IEEE 754
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-014: Loops, Iteration Patterns, Functions, Scope and Closures

- **Type:** `programming` | **Difficulty:** Beginner | **Est. Time:** 60 min | **Prereqs:** LES-013
- **Learning Objectives:** Write bounded loops without off-by-one defects. Trace lexical scope, variable shadowing, and how closures retain outer bindings.
- **Concepts Covered:** Loop invariants, Early return, Lexical scope, Pure functions, Closures
- **Practical Relevance:** Closures and scoping explain event callbacks, decorators, and subtle loop-capture bugs.
- **Code / Demo:** Closure counter and loop-variable comparison (JS/Python)
- **Diagram:** Inline SVG: Nested lexical environment boxes
- **Lab / Activity:** Refactor nested conditionals into small functions
- **Knowledge Check & Assessment:** 3 scope-output prediction tests
- **Interview Mapping:** programming-languages: closures & scope
- **Glossary Terms:** Lexical Scope, Closure, Pure Function
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-015: Arrays, Strings and Immutability Across Languages

- **Type:** `programming` | **Difficulty:** Beginner | **Est. Time:** 50 min | **Prereqs:** LES-014
- **Learning Objectives:** Explain contiguous storage and why repeated string concatenation in loops becomes quadratic. Slice and transform strings safely with Unicode awareness.
- **Concepts Covered:** Contiguous memory, Immutable strings, String builders, Indexing bounds
- **Practical Relevance:** Fixes hidden O(n^2) string building bottlenecks in backend serializers.
- **Code / Demo:** Loop concat vs join/StringBuilder benchmark explanation
- **Diagram:** Inline SVG: Mutable buffer vs immutable string copies
- **Lab / Activity:** Implement a CSV line tokenizer handling quotes
- **Knowledge Check & Assessment:** 3 trace exercises + edge cases
- **Interview Mapping:** programming-languages: string immutability
- **Glossary Terms:** Immutability, Contiguous Memory
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

### MOD-03-02: Memory, Recursion, Errors and Verification

#### LES-016: Pointers, References, Stack vs Heap and Garbage Collection Basics

- **Type:** `programming` | **Difficulty:** Intermediate | **Est. Time:** 65 min | **Prereqs:** LES-015
- **Learning Objectives:** Trace mutation via references vs copying values across C, Java, Python, and JS. Explain stack allocation, heap lifetime, memory leaks, and basic GC reachability.
- **Concepts Covered:** Pointers vs references, Stack vs heap, Aliasing, Null safety, Mark-and-sweep intro
- **Practical Relevance:** Prevents accidental state mutation, dangling refs, and unexpected GC latency spikes.
- **Code / Demo:** Aliasing mutation demo in C (pointer) vs Python (list ref)
- **Diagram:** Inline SVG: Stack frame pointing to shared heap object
- **Lab / Activity:** Trace reference graph before and after reassignment
- **Knowledge Check & Assessment:** 4 aliasing output quizzes
- **Interview Mapping:** programming-languages: pass by value vs reference; GC basics
- **Glossary Terms:** Pointer, Heap, Garbage Collection, Aliasing
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-017: Recursion, Base Cases and Converting Recursion to Iteration

- **Type:** `programming` | **Difficulty:** Beginner | **Est. Time:** 55 min | **Prereqs:** LES-014
- **Learning Objectives:** Design base cases and progress invariants that guarantee termination. Convert a tree/directory traversal between recursive and explicit-stack forms.
- **Concepts Covered:** Base case, Recursive step, Call stack growth, Tail recursion limits
- **Practical Relevance:** Foundation for trees, JSON parsing, DFS, divide-and-conquer, and DP.
- **Code / Demo:** Recursive vs iterative directory size calculator
- **Diagram:** Inline SVG: Call tree expanding and unwinding
- **Lab / Activity:** Implement nested JSON flattener both ways
- **Knowledge Check & Assessment:** 3 stack-overflow debugging items
- **Interview Mapping:** dsa: recursion to iterative stack
- **Glossary Terms:** Recursion, Base Case, Stack Overflow
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-018: Error Handling, Modules, File I/O, Debugging and Basic Testing

- **Type:** `programming` | **Difficulty:** Beginner | **Est. Time:** 60 min | **Prereqs:** LES-016
- **Learning Objectives:** Choose exceptions vs explicit result objects for expected vs unexpected failures. Structure reusable modules, close file handles safely, and write focused assertions.
- **Concepts Covered:** Exceptions vs Result types, Resource cleanup (finally/with), Modules, Debugger breakpoints, Arrange-Act-Assert
- **Practical Relevance:** Prevents swallowed errors, leaked file descriptors, and brittle unmaintainable code.
- **Code / Demo:** Safe file parser with resource cleanup and unit tests
- **Diagram:** Inline SVG: Happy path vs error propagation boundary
- **Lab / Activity:** Debug 3 seeded defects using stack traces and tests
- **Knowledge Check & Assessment:** Write 5 edge-case assertions for a parser
- **Interview Mapping:** programming-languages: exceptions vs errors
- **Glossary Terms:** Exception, File Descriptor, Unit Test
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-08: Processes, Threads, Scheduling and Concurrency

- **Domain:** DOM-06 (Operating Systems)
- **Difficulty:** Intermediate
- **Estimated Time:** 20 hours
- **Target Audience:** Backend, systems, and interview-prep learners.
- **Prerequisites:** CRS-02, CRS-03
- **Expected Prior Knowledge:** CPU registers, stack/heap memory, and basic function calls.
- **Skills Gained:** Concurrency debugging, Lock ordering, Scheduler trade-offs, IPC selection
- **Related Courses:** CRS-09, CRS-19, CRS-21
- **Next Recommended Course:** CRS-09

Teach kernel vs user space, system calls, processes vs threads, scheduling, synchronization primitives, race conditions, deadlocks, and IPC.

### Measurable Learning Outcomes

1. Explain context-switch cost between processes and threads including TLB impact.
2. Diagnose race conditions, deadlocks, starvation, and livelocks and prevent them cleanly.
3. Select mutexes, read-write locks, semaphores, condition variables, or channels for shared-state coordination.

**Final Project / Capstone:** Simulate a bounded producer-consumer queue with synchronization invariants, proving zero lost updates and zero deadlock.

### MOD-08-01: Execution Isolation and Scheduling

#### LES-035: Kernel Space, User Space, System Calls, Processes and Threads

- **Type:** `os` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-007, LES-016
- **Learning Objectives:** Distinguish privileged kernel mode from user mode and trace a syscall transition. Contrast isolated process address spaces against shared-memory threads.
- **Concepts Covered:** Ring protection, System calls, PCB/TCB, Process lifecycle states, Context switching
- **Practical Relevance:** Explains why creating processes is heavier than threads and why syscalls carry overhead.
- **Code / Demo:** strace-annotated read/write syscall walkthrough
- **Diagram:** Inline SVG: User mode -> syscall trap -> kernel -> return
- **Lab / Activity:** Inspect thread count and memory maps of a local process
- **Knowledge Check & Assessment:** 4 process vs thread comparison prompts
- **Interview Mapping:** operating-systems: process vs thread; syscall overhead
- **Glossary Terms:** Kernel Space, System Call, Context Switch
- **Existing Repo Asset:** Level 4 lesson `processes-threads-virtual-memory`

#### LES-036: CPU Scheduling Algorithms, Preemption and Throughput vs Latency

- **Type:** `os` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-035
- **Learning Objectives:** Compute waiting and turnaround times for FIFO, SJF, Round Robin, and MLFQ. Explain starvation risks and why interactive systems favor short time slices.
- **Concepts Covered:** Preemptive vs cooperative, Round Robin, MLFQ, Linux CFS/EEVDF, Convoy effect
- **Practical Relevance:** Explains noisy-neighbor stalls, tail latency spikes, and async event-loop blocking.
- **Code / Demo:** Scheduler metrics calculation snippet
- **Diagram:** Inline SVG: Gantt timeline comparing FIFO vs Round Robin
- **Lab / Activity:** LAB-OS-01 (browser-simulation: os-scheduling-lab.tsx)
- **Knowledge Check & Assessment:** Compute avg wait time for 4 jobs
- **Interview Mapping:** operating-systems: preemption & starvation
- **Glossary Terms:** Round Robin, MLFQ, Preemption
- **Existing Repo Asset:** Browser lab `os-scheduling-lab`

### MOD-08-02: Synchronization, Deadlocks and IPC

#### LES-037: Concurrency vs Parallelism, Race Conditions, Mutexes and Semaphores

- **Type:** `os` | **Difficulty:** Intermediate | **Est. Time:** 65 min | **Prereqs:** LES-035
- **Learning Objectives:** Demonstrate why a non-atomic counter increment loses updates across threads. Compare mutexes, spinlocks, read-write locks, semaphores, and condition variables.
- **Concepts Covered:** Critical section, Atomics/CAS, Mutex vs semaphore, Monitors, Spurious wakeups
- **Practical Relevance:** Prevents inventory overselling, corrupt caches, and double-charged payments.
- **Code / Demo:** Lost-update race trace + mutex fix + atomic CAS sketch
- **Diagram:** Inline SVG: Interleaved thread read-modify-write timeline
- **Lab / Activity:** LAB-OS-01 (synchronization/race pane in os-scheduling-lab.tsx)
- **Knowledge Check & Assessment:** 4 primitive selection scenarios
- **Interview Mapping:** operating-systems: mutex vs semaphore; spinlock trade-off
- **Glossary Terms:** Race Condition, Mutex, Semaphore, Compare-and-Swap
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-038: Deadlocks, Livelocks, Starvation and Lock-Ordering Prevention

- **Type:** `os` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-037
- **Learning Objectives:** Check all four Coffman conditions in a two-lock transfer example. Eliminate deadlocks via canonical lock ordering, try-lock backoff, or Banker intuition.
- **Concepts Covered:** Mutual exclusion, Hold and wait, No preemption, Circular wait, Lock ordering
- **Practical Relevance:** Database deadlocks and microservices lock cycles mirror OS deadlocks exactly.
- **Code / Demo:** Deadlocking transfer vs sorted account-ID lock order
- **Diagram:** Inline SVG: Wait-for resource cycle graph
- **Lab / Activity:** LAB-OS-01 (deadlock detector pane in os-scheduling-lab.tsx)
- **Knowledge Check & Assessment:** Spot circular wait in 3 snippets
- **Interview Mapping:** operating-systems: 4 Coffman conditions
- **Glossary Terms:** Deadlock, Livelock, Starvation
- **Existing Repo Asset:** Browser lab `os-scheduling-lab`

#### LES-039: Signals, Inter-Process Communication (Pipes, Shared Memory, Sockets)

- **Type:** `os` | **Difficulty:** Intermediate | **Est. Time:** 50 min | **Prereqs:** LES-035
- **Learning Objectives:** Choose between pipes, Unix domain sockets, shared memory, and message queues. Design graceful shutdown handlers for SIGTERM vs non-catchable SIGKILL.
- **Concepts Covered:** POSIX signals, SIGTERM/SIGKILL, Anonymous/named pipes, Shared memory, Unix sockets
- **Practical Relevance:** Governs zero-downtime Kubernetes rollouts and fast sidecar communication.
- **Code / Demo:** Graceful SIGTERM drain pattern in Node/Python
- **Diagram:** Inline SVG: Copy count comparison (pipe vs shm)
- **Lab / Activity:** Write graceful HTTP drain checklist on SIGTERM
- **Knowledge Check & Assessment:** 3 IPC choice scenarios
- **Interview Mapping:** operating-systems: IPC trade-offs; graceful shutdown
- **Glossary Terms:** IPC, SIGTERM, SIGKILL, Unix Socket
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-09: Virtual Memory, File Systems, Linux Internals and Containers

- **Domain:** DOM-06 (Operating Systems)
- **Difficulty:** Intermediate
- **Estimated Time:** 18 hours
- **Target Audience:** Backend, DevOps, SRE, and database engineers.
- **Prerequisites:** CRS-08
- **Expected Prior Knowledge:** Processes, threads, syscalls, and hardware memory hierarchy.
- **Skills Gained:** Memory tuning, Disk persistence awareness, Linux diagnostics, Container internals
- **Related Courses:** CRS-14, CRS-26
- **Next Recommended Course:** CRS-26

Explain virtual address translation, page tables, TLB, paging/swapping, inodes, journaling, file descriptors, and Linux namespaces/cgroups.

### Measurable Learning Outcomes

1. Trace virtual-to-physical address translation through multi-level page tables and the TLB.
2. Explain inodes, hard vs soft links, fsync, and how journaling prevents corruption on crash.
3. Explain how Linux namespaces, cgroups, and overlay filesystems construct a container without a VM.

**Final Project / Capstone:** Inspect a running process memory map, open file descriptors, page faults, and cgroup limits to produce a diagnostic brief.

### MOD-09-01: Memory and Storage Subsystems

#### LES-040: Virtual Memory, Page Tables, TLB, Page Faults and Replacement

- **Type:** `os` | **Difficulty:** Intermediate | **Est. Time:** 65 min | **Prereqs:** LES-010, LES-035
- **Learning Objectives:** Trace a 4 kB virtual address split into page number and offset. Compare LRU, Clock, and FIFO page replacement and explain thrashing.
- **Concepts Covered:** Paging vs segmentation, Multi-level page table, TLB hit/miss, Demand paging, Copy-on-write, Swap/OOM killer
- **Practical Relevance:** Explains fork() speed, container OOM kills, and database buffer-pool design.
- **Code / Demo:** Clock/LRU page fault simulation trace
- **Diagram:** Inline SVG: Virtual address -> TLB -> Page Table -> RAM frame
- **Lab / Activity:** Trace page faults for 2 reference strings
- **Knowledge Check & Assessment:** 4 TLB/page-fault scenarios
- **Interview Mapping:** operating-systems: page fault & TLB; copy-on-write
- **Glossary Terms:** Virtual Memory, Page Table, TLB, Thrashing
- **Existing Repo Asset:** Level 4 lesson `processes-threads-virtual-memory`

#### LES-041: File Systems, Inodes, File Descriptors, Journaling and fsync

- **Type:** `os` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-011, LES-035
- **Learning Objectives:** Explain why deleting an open file frees disk space only after the last FD closes. Explain page cache buffering and why databases call fsync before acknowledging commits.
- **Concepts Covered:** Inodes and dentries, Hard vs symbolic links, File descriptors, Journaling (ext4), Page cache, fsync
- **Practical Relevance:** Directly answers EMFILE errors, deleted-log disk full incidents, and crash durability.
- **Code / Demo:** Atomic write-temp-fsync-rename pattern
- **Diagram:** Inline SVG: FD table -> open file table -> inode -> blocks
- **Lab / Activity:** Trace open/unlink/close space reclamation
- **Knowledge Check & Assessment:** 3 durability & FD exhaustion questions
- **Interview Mapping:** operating-systems: inode vs hard link; fsync durability
- **Glossary Terms:** Inode, File Descriptor, Page Cache, fsync
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

### MOD-09-02: Linux Operations and Container Primitives

#### LES-042: Linux Diagnostics: Processes, Memory, I/O and Networking Tools

- **Type:** `lab` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-005, LES-041
- **Learning Objectives:** Map symptoms (high load, OOM, hung sockets) to exact tools (ps, top, vmstat, iostat, ss, lsof). Distinguish CPU-bound load average from I/O-wait load average.
- **Concepts Covered:** Load average, /proc filesystem, vmstat/iostat, ss/lsof, ulimit
- **Practical Relevance:** First-responder toolkit for every production outage.
- **Code / Demo:** Annotated cheat sheet of diagnostic commands & sample outputs
- **Diagram:** Inline SVG: Symptom-to-subsystem triage tree
- **Lab / Activity:** Triage 3 sample vmstat/ss snapshots (written-design)
- **Knowledge Check & Assessment:** Diagnose 3 resource bottlenecks from metrics
- **Interview Mapping:** sre: debugging high load average
- **Glossary Terms:** Load Average, iowait, /proc
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-043: Linux Namespaces, Cgroups and How Containers Actually Work

- **Type:** `os` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-040, LES-041
- **Learning Objectives:** Explain what PID, NET, MNT, UTS, and USER namespaces isolate. Explain how cgroups cap CPU/memory and why containers share the host kernel unlike VMs.
- **Concepts Covered:** Namespaces, Cgroups v2, chroot/pivot_root, OverlayFS, Container vs VM
- **Practical Relevance:** Demystifies Docker, Kubernetes pod sharing, and CPU throttling.
- **Code / Demo:** Inspecting namespace IDs under /proc/self/ns
- **Diagram:** Inline SVG: Container layers sharing host kernel vs hypervisor VMs
- **Lab / Activity:** Compare isolation boundaries in a security table
- **Knowledge Check & Assessment:** 4 container misconception checks
- **Interview Mapping:** cloud-devops: containers vs VMs
- **Glossary Terms:** Namespace, cgroup, OverlayFS
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-10: Programming Paradigms, OOP, SOLID and Clean Code

- **Domain:** DOM-07 (Programming Paradigms and Software Design)
- **Difficulty:** Intermediate
- **Estimated Time:** 16 hours
- **Target Audience:** Developers transitioning from working scripts to maintainable production codebases.
- **Prerequisites:** CRS-03
- **Expected Prior Knowledge:** Functions, closures, basic classes/structs, and error handling.
- **Skills Gained:** Modular design, SOLID refactoring, Coupling analysis, Clean APIs
- **Related Courses:** CRS-11, CRS-24
- **Next Recommended Course:** CRS-11

Compare procedural, OOP, functional, and declarative styles, then apply encapsulation, composition, SOLID, DRY/KISS/YAGNI, coupling/cohesion, and refactoring.

### Measurable Learning Outcomes

1. Choose between OOP, functional pipelines, and declarative rules based on problem shape.
2. Refactor tightly coupled modules using dependency injection and composition over inheritance.
3. Apply SOLID principles pragmatically without creating unnecessary abstraction layers.

**Final Project / Capstone:** Refactor a rigid billing script into modular, testable components using composition, DI, and explicit boundaries.

### MOD-10-01: Paradigms and Object-Oriented Design

#### LES-044: Procedural, Object-Oriented, Functional and Declarative Paradigms

- **Type:** `programming` | **Difficulty:** Intermediate | **Est. Time:** 50 min | **Prereqs:** LES-014
- **Learning Objectives:** Contrast how state changes are managed in OOP vs functional programming. Identify where declarative tools (SQL, CSS, Terraform) outperform imperative loops.
- **Concepts Covered:** Imperative vs declarative, Higher-order functions, Immutability, Side effects
- **Practical Relevance:** Broadens design choices beyond forcing every problem into class hierarchies.
- **Code / Demo:** Same order-total pipeline written imperatively vs functionally
- **Diagram:** Inline SVG: Shared mutable state vs pure transform pipe
- **Lab / Activity:** Rewrite a mutating loop into pure functions
- **Knowledge Check & Assessment:** 3 paradigm-fit questions
- **Interview Mapping:** programming-languages: functional vs OOP
- **Glossary Terms:** Functional Programming, Declarative, Side Effect
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-045: Encapsulation, Abstraction, Inheritance, Polymorphism and Composition

- **Type:** `programming` | **Difficulty:** Beginner | **Est. Time:** 60 min | **Prereqs:** LES-044
- **Learning Objectives:** Design classes that guard invariants instead of exposing raw mutable fields. Diagnose fragile base-class bugs and replace deep inheritance with composition.
- **Concepts Covered:** Encapsulation, Abstraction, Liskov intuition, Dynamic dispatch, Composition over inheritance
- **Practical Relevance:** Prevents brittle hierarchies that break whenever business rules shift.
- **Code / Demo:** Payment processor: fragile subclass vs composed interface
- **Diagram:** Inline SVG: Class inheritance tree vs composed strategy graph
- **Lab / Activity:** Convert a 3-level hierarchy into composed interfaces
- **Knowledge Check & Assessment:** 4 OOP misconception checks
- **Interview Mapping:** oop: composition vs inheritance; encapsulation
- **Glossary Terms:** Encapsulation, Polymorphism, Composition
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

### MOD-10-02: Design Principles and Clean Code

#### LES-046: SOLID Principles, Dependency Injection, Coupling and Cohesion

- **Type:** `architecture` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-045
- **Learning Objectives:** Identify concrete violations of SRP, OCP, LSP, ISP, and DIP in backend services. Measure module health by low coupling, high cohesion, and easy test substitution.
- **Concepts Covered:** SOLID, Dependency injection, Temporal vs logical coupling, Cohesion
- **Practical Relevance:** Makes unit testing possible without spinning up real payment gateways or databases.
- **Code / Demo:** OrderService before/after constructor DI
- **Diagram:** Inline SVG: Direct concrete dep vs inverted interface boundary
- **Lab / Activity:** Audit 3 realistic code smells and propose minimal fixes
- **Knowledge Check & Assessment:** 5 principle identification scenarios
- **Interview Mapping:** oop: SOLID in practice; dependency inversion
- **Glossary Terms:** SOLID, Dependency Injection, Cohesion, Coupling
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-047: DRY, KISS, YAGNI, Clean Code Organization and Safe Refactoring

- **Type:** `programming` | **Difficulty:** Intermediate | **Est. Time:** 50 min | **Prereqs:** LES-046
- **Learning Objectives:** Recognize when premature DRY creates worse coupling than small duplication. Execute behavior-preserving refactors protected by characterization tests.
- **Concepts Covered:** Rule of three, KISS/YAGNI, Naming and error boundaries, Small-step refactoring
- **Practical Relevance:** Prevents over-engineered frameworks that slow down every teammate.
- **Code / Demo:** Before/after splitting monolithic handler by responsibility
- **Diagram:** Inline SVG: Red-green-refactor safety cycle
- **Lab / Activity:** Refactor a messy function under existing unit tests
- **Knowledge Check & Assessment:** 3 over-abstraction judgment prompts
- **Interview Mapping:** software-design-patterns: when not to apply DRY
- **Glossary Terms:** DRY, KISS, YAGNI, Refactoring
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-11: Software Design Patterns and Anti-Patterns

- **Domain:** DOM-07 (Programming Paradigms and Software Design)
- **Difficulty:** Intermediate
- **Estimated Time:** 14 hours
- **Target Audience:** Developers designing extensible modules and preparing for LLD interviews.
- **Prerequisites:** CRS-10
- **Expected Prior Knowledge:** OOP interfaces, composition, SOLID, and basic UML reading.
- **Skills Gained:** Pattern selection, Extensible design, Anti-pattern detection
- **Related Courses:** CRS-24
- **Next Recommended Course:** CRS-24

Teach essential creational, structural, and behavioral patterns alongside real backend uses and anti-patterns to avoid.

### Measurable Learning Outcomes

1. Implement Factory, Builder, Adapter, Decorator, Facade, Proxy, Strategy, Observer, and State cleanly.
2. Explain which real-world frameworks use each pattern and when simpler functions replace them.

**Final Project / Capstone:** Design a pluggable notification & retry pipeline applying Strategy, Decorator, and Factory without bloat.

### MOD-11-01: Core Patterns and Pitfalls

#### LES-048: Creational Patterns: Factory, Builder, Prototype and Singleton Risks

- **Type:** `programming` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-046
- **Learning Objectives:** Use Builder and Factory to simplify complex validation and object creation. Explain why global mutable Singletons hinder concurrency and unit testing.
- **Concepts Covered:** Factory Method, Abstract Factory, Builder, Singleton pitfalls, Object pool
- **Practical Relevance:** Avoids telescoping constructors and hidden global state in tests.
- **Code / Demo:** HTTP Request Builder + testable Factory in TypeScript
- **Diagram:** Inline SVG: Client -> Factory -> concrete implementations
- **Lab / Activity:** Replace a 9-parameter constructor with a Builder
- **Knowledge Check & Assessment:** 3 creational pattern choice items
- **Interview Mapping:** software-design-patterns: Singleton problems
- **Glossary Terms:** Factory Pattern, Builder Pattern, Singleton
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-049: Structural Patterns: Adapter, Decorator, Facade, Proxy and Composite

- **Type:** `programming` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-048
- **Learning Objectives:** Wrap third-party SDKs cleanly with Adapter and Facade boundaries. Layer retries, metrics, and caching around services using Decorator and Proxy.
- **Concepts Covered:** Adapter, Decorator/Middleware, Facade, Proxy, Composite
- **Practical Relevance:** Middleware chains, ORM proxies, and payment SDK adapters rely on these daily.
- **Code / Demo:** Logging + retry Decorator wrapping an HTTP client interface
- **Diagram:** Inline SVG: Nested wrapper chain around core service
- **Lab / Activity:** Wrap a legacy API behind an internal Adapter
- **Knowledge Check & Assessment:** 4 Adapter vs Facade vs Proxy comparisons
- **Interview Mapping:** software-design-patterns: Adapter vs Proxy vs Decorator
- **Glossary Terms:** Adapter, Decorator, Proxy, Facade
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-050: Behavioral Patterns, State Machines and Common Anti-Patterns

- **Type:** `programming` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-049
- **Learning Objectives:** Replace brittle status-boolean soup with an explicit State pattern transition table. Identify God objects, spaghetti coupling, and premature optimization anti-patterns.
- **Concepts Covered:** Strategy, Observer, State, Command, Chain of Responsibility, God object
- **Practical Relevance:** Models order lifecycles, event listeners, undo queues, and pricing rules safely.
- **Code / Demo:** Order lifecycle finite state machine + Strategy discount rules
- **Diagram:** Inline SVG: Order state transitions rejecting invalid jumps
- **Lab / Activity:** Build a small transition guard rejecting unpaid shipments
- **Knowledge Check & Assessment:** 4 anti-pattern diagnosis scenarios
- **Interview Mapping:** low-level-design: state pattern for workflows
- **Glossary Terms:** Strategy, Observer, State Machine, God Object
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-12: Software Engineering, Git, Testing and Delivery Practices

- **Domain:** DOM-08 (Software Engineering and Development Practices)
- **Difficulty:** Intermediate
- **Estimated Time:** 16 hours
- **Target Audience:** Developers collaborating on production software teams.
- **Prerequisites:** CRS-03, CRS-10
- **Expected Prior Knowledge:** Writing functions, basic debugging, and command-line fluency.
- **Skills Gained:** Requirements writing, Git workflows, Automated testing, CI pipelines, Code review
- **Related Courses:** CRS-27, CRS-39
- **Next Recommended Course:** CRS-13

Cover requirements, Agile/Scrum/Kanban, Git internals and workflows, code review, testing pyramid, TDD, CI/CD, semantic versioning, and tech debt.

### Measurable Learning Outcomes

1. Write testable functional and non-functional requirements before implementation.
2. Operate Git branching, rebasing, pull requests, and conflict resolution safely.
3. Balance unit, integration, contract, and E2E tests inside an automated CI pipeline.

**Final Project / Capstone:** Configure a branch-based workflow specification with PR checklist, unit/integration/E2E test tiers, and SemVer release notes.

### MOD-12-01: Planning, Version Control and Team Collaboration

#### LES-051: SDLC, Requirements Engineering, Agile, Scrum and Kanban

- **Type:** `conceptual` | **Difficulty:** Beginner | **Est. Time:** 45 min | **Prereqs:** LES-018
- **Learning Objectives:** Distinguish functional requirements from measurable non-functional SLOs. Choose iterative Scrum sprints vs continuous Kanban flow based on work predictability.
- **Concepts Covered:** FR vs NFR, Acceptance criteria, Scrum ceremonies, WIP limits, Scope creep
- **Practical Relevance:** Clear requirements eliminate half of avoidable architectural rework.
- **Code / Demo:** Sample requirement spec + Given/When/Then criteria
- **Diagram:** Inline SVG: Kanban board highlighting WIP limit
- **Lab / Activity:** Rewrite 5 vague feature requests into testable criteria
- **Knowledge Check & Assessment:** 3 FR vs NFR classification exercises
- **Interview Mapping:** behavioral-leadership: handling changing scope
- **Glossary Terms:** SDLC, NFR, Kanban, WIP Limit
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-052: Git Internals, Branching Strategies, Rebasing, PRs and Code Reviews

- **Type:** `lab` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-005
- **Learning Objectives:** Explain commits, trees, blobs, branches, and HEAD without memorizing blind commands. Compare trunk-based dev vs GitFlow and resolve merge/rebase conflicts safely.
- **Concepts Covered:** DAG of commits, Merge vs rebase, Trunk-based dev, Small PRs, Constructive reviews
- **Practical Relevance:** Prevents broken history, giant unreviewable PRs, and team deployment bottlenecks.
- **Code / Demo:** Annotated git rebase, revert, bisect workflow commands
- **Diagram:** Inline SVG: Commit DAG before/after merge vs rebase
- **Lab / Activity:** Resolve a simulated conflict & run git bisect trace
- **Knowledge Check & Assessment:** 4 recovery scenarios (revert vs reset)
- **Interview Mapping:** cloud-devops: trunk-based vs GitFlow
- **Glossary Terms:** Commit Graph, Rebase, Trunk-Based Development
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

### MOD-12-02: Testing, Release Management and Maintenance

#### LES-053: Unit, Integration, Contract and E2E Testing with TDD

- **Type:** `programming` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-046
- **Learning Objectives:** Allocate fast unit tests, DB-backed integration tests, and minimal E2E flows cleanly. Avoid brittle mocks that test implementation details instead of behavior.
- **Concepts Covered:** Testing pyramid, Fakes vs stubs vs mocks, TDD cycle, Flaky test causes, Coverage limits
- **Practical Relevance:** Gives engineers confidence to refactor and deploy frequently without outages.
- **Code / Demo:** Test comparison: over-mocked test vs behavior integration test
- **Diagram:** Inline SVG: Testing pyramid (speed vs confidence)
- **Lab / Activity:** Design a test matrix for a checkout endpoint
- **Knowledge Check & Assessment:** 4 mock/flakiness diagnosis prompts
- **Interview Mapping:** software-design-patterns: unit vs integration trade-offs
- **Glossary Terms:** Testing Pyramid, TDD, Flaky Test
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-054: CI/CD Basics, Semantic Versioning, Tech Debt and Maintenance

- **Type:** `conceptual` | **Difficulty:** Intermediate | **Est. Time:** 50 min | **Prereqs:** LES-052, LES-053
- **Learning Objectives:** Map lint, typecheck, test, build, security scan, and release gates in CI. Classify technical debt clearly and communicate trade-offs via SemVer and changelogs.
- **Concepts Covered:** CI gates, CD vs continuous deployment, SemVer, Technical debt quadrants, Deprecations
- **Practical Relevance:** Connects daily coding habits to safe, predictable team releases.
- **Code / Demo:** Readable CI pipeline YAML walkthrough
- **Diagram:** Inline SVG: PR -> checks -> build artifact -> staging -> prod
- **Lab / Activity:** Evaluate 3 breaking API changes under SemVer
- **Knowledge Check & Assessment:** 3 release versioning exercises
- **Interview Mapping:** cloud-devops: CI vs CD; behavioral-leadership: tech debt prioritization
- **Glossary Terms:** CI/CD, SemVer, Technical Debt
- **Existing Repo Asset:** Planned (syllabus blueprint ready)
