# 05. Computer Science Foundation Syllabus

Project: Design for Scale
Phase: Step 03 (Complete University-Level Curriculum Architecture)
Canonical Source: `docs/curriculum/curriculum-data.json`

Covers hardware intuition, binary/UTF-8, CPU architecture, cache lines, discrete math, probability/Little Law, and full DSA from Big O to DP and Bloom filters.

**Scope:** DOM-01, DOM-02, DOM-04, DOM-05 | **Courses:** 6 | **Lessons:** 28 | **Estimated Time:** 118 hours

---
## CRS-01: Computing Fundamentals, Data Representation and Command Line

- **Domain:** DOM-01 (Computer and Digital Foundations)
- **Difficulty:** Beginner
- **Estimated Time:** 14 hours
- **Target Audience:** Absolute beginners, career switchers, and first-year students.
- **Prerequisites:** None
- **Expected Prior Knowledge:** Basic computer literacy (opening files and using a browser).
- **Skills Gained:** Binary reasoning, Encoding debugging, CLI navigation, Process inspection
- **Related Courses:** CRS-02, CRS-03
- **Next Recommended Course:** CRS-03

Demystify hardware, software, binary/hex encoding, text representation, compilation vs interpretation, and everyday Linux shell workflows.

### Measurable Learning Outcomes

1. Explain how CPU, RAM, storage, and I/O devices cooperate to run a program.
2. Convert integers between binary, decimal, and hexadecimal and explain UTF-8 character encoding.
3. Compare compilers, interpreters, and bytecode runtimes when turning source code into execution.
4. Navigate filesystems, manage environment variables, pipe streams, and inspect running processes in a POSIX shell.

**Final Project / Capstone:** Inspect a local program from source text to running process, documenting file format, env config, and memory/CPU usage.

### MOD-01-01: How Computers Execute Software

#### LES-001: How CPU, RAM, Storage and Peripherals Run a Program

- **Type:** `conceptual` | **Difficulty:** Beginner | **Est. Time:** 45 min | **Prereqs:** None
- **Learning Objectives:** Trace where a program lives on disk versus in RAM during launch. Explain why RAM is volatile and much faster than SSD/HDD storage.
- **Concepts Covered:** Hardware vs software, RAM vs storage, Buses and peripherals, Boot sequence
- **Practical Relevance:** Prevents confusion about memory leaks, slow startup times, and disk-bound apps.
- **Code / Demo:** None (optional ps/ls memory footprint command)
- **Diagram:** Inline SVG: Disk -> RAM -> CPU data path
- **Lab / Activity:** LAB-CLI-01 (external-lab: inspect process RSS vs file size)
- **Knowledge Check & Assessment:** 3 MCQs + 1 trace-the-launch exercise
- **Interview Mapping:** cs-architecture: RAM vs disk; Latency hierarchy basics
- **Glossary Terms:** CPU, RAM, SSD, Volatile Memory
- **Existing Repo Asset:** Level 4 lesson `cpu-memory-storage`

#### LES-002: Binary, Hexadecimal, Bits, Bytes and Integer Representation

- **Type:** `conceptual` | **Difficulty:** Beginner | **Est. Time:** 60 min | **Prereqs:** LES-001
- **Learning Objectives:** Convert values between decimal, binary, and hexadecimal accurately. Explain signed vs unsigned integers and two complement negation.
- **Concepts Covered:** Bits and bytes, Base-2 and base-16, Two complement, Integer overflow
- **Practical Relevance:** Explains bitmasks, color codes, IPv4 addresses, permissions, and overflow bugs.
- **Code / Demo:** Python/JS bitwise & base conversion snippets with output
- **Diagram:** Inline SVG: 8-bit signed integer wheel
- **Lab / Activity:** LAB-CPU-01 (browser-simulation: cpu-architecture-lab.tsx)
- **Knowledge Check & Assessment:** 5 conversion exercises + 3 MCQs
- **Interview Mapping:** cs-architecture: overflow & two complement
- **Glossary Terms:** Bit, Byte, Hexadecimal, Two Complement
- **Existing Repo Asset:** Browser lab `cpu-architecture-lab`

#### LES-003: Character Encoding, ASCII, Unicode, UTF-8 and File Formats

- **Type:** `conceptual` | **Difficulty:** Beginner | **Est. Time:** 50 min | **Prereqs:** LES-002
- **Learning Objectives:** Distinguish ASCII code points from variable-width UTF-8 byte sequences. Identify why text corruption (mojibake) happens across systems.
- **Concepts Covered:** ASCII, Unicode code points, UTF-8 vs UTF-16, Endianness basics, Text vs binary files
- **Practical Relevance:** Prevents database truncation, broken emoji handling, and malformed API payloads.
- **Code / Demo:** Python/JS UTF-8 byte length comparison
- **Diagram:** Inline SVG: UTF-8 1-to-4 byte prefix bit table
- **Lab / Activity:** Hex dump exercise comparing JSON text vs PNG magic bytes
- **Knowledge Check & Assessment:** 4 encoding debugging prompts
- **Interview Mapping:** cs-architecture: UTF-8 vs string length
- **Glossary Terms:** ASCII, Unicode, UTF-8, Endianness
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

### MOD-01-02: Translation and Command-Line Fluency

#### LES-004: How Compilers, Interpreters and Virtual Machines Execute Code

- **Type:** `conceptual` | **Difficulty:** Beginner | **Est. Time:** 50 min | **Prereqs:** LES-001
- **Learning Objectives:** Compare ahead-of-time compilation (C/Go), bytecode VMs (Java/Python), and JIT engines (V8). Explain trade-offs between startup time, runtime speed, and portability.
- **Concepts Covered:** Lexing and parsing, Machine code, Bytecode, JIT compilation, Linking basics
- **Practical Relevance:** Guides language and runtime choices for latency-sensitive vs rapid-iteration services.
- **Code / Demo:** Side-by-side C compile command vs Python bytecode dis output
- **Diagram:** Inline SVG: Source -> Binary vs VM pipeline
- **Lab / Activity:** Trace execution steps for a small script
- **Knowledge Check & Assessment:** 3 comparison questions + 2 MCQs
- **Interview Mapping:** programming-languages: compiled vs interpreted
- **Glossary Terms:** Compiler, Interpreter, Bytecode, JIT
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-005: Command-Line Fundamentals, Pipes, Redirection and Filesystems

- **Type:** `lab` | **Difficulty:** Beginner | **Est. Time:** 60 min | **Prereqs:** LES-001
- **Learning Objectives:** Navigate absolute and relative paths safely using POSIX shell commands. Compose stdin, stdout, stderr redirection and pipes to filter log files.
- **Concepts Covered:** Working directory, Permissions basics, stdin/stdout/stderr, Pipes, grep/sed/awk intro
- **Practical Relevance:** Every backend developer, SRE, and DevOps engineer debugs production via CLI tools.
- **Code / Demo:** Annotated shell pipeline filtering HTTP 500 log lines
- **Diagram:** Inline SVG: stdin -> cmd1 -> pipe -> cmd2 -> file
- **Lab / Activity:** Log triage shell task (external-lab)
- **Knowledge Check & Assessment:** Write 4 shell commands solving log queries
- **Interview Mapping:** operating-systems: CLI debugging
- **Glossary Terms:** POSIX, Pipe, stdout, stderr
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-006: Environment Variables, Configuration and Inspecting Processes

- **Type:** `conceptual` | **Difficulty:** Beginner | **Est. Time:** 45 min | **Prereqs:** LES-005
- **Learning Objectives:** Explain how PATH and environment variables configure applications without recompiling. Locate running processes, open ports, and exit codes.
- **Concepts Covered:** Environment variables, PATH lookup, Exit status codes, Processes vs applications, Signals intro
- **Practical Relevance:** Core foundation for twelve-factor apps, Docker containers, and CI/CD pipelines.
- **Code / Demo:** Shell export, env lookup in Node/Python, exit code check
- **Diagram:** Inline SVG: Parent shell exporting env to child process
- **Lab / Activity:** Inspect child process env inheritance locally
- **Knowledge Check & Assessment:** 3 troubleshooting scenarios
- **Interview Mapping:** cloud-devops: 12-factor config; operating-systems: exit codes
- **Glossary Terms:** Environment Variable, PID, Exit Code
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-02: CPU Architecture, Memory Hierarchy and Parallel Hardware

- **Domain:** DOM-02 (Computer Architecture and Organization)
- **Difficulty:** Intermediate
- **Estimated Time:** 18 hours
- **Target Audience:** CS students and developers wanting mechanical sympathy for performance.
- **Prerequisites:** CRS-01
- **Expected Prior Knowledge:** Binary numbers, bytes, and basic program execution concepts.
- **Skills Gained:** Cache-friendly thinking, Hardware latency estimation, CPU vs GPU reasoning
- **Related Courses:** CRS-08, CRS-35
- **Next Recommended Course:** CRS-08

Understand registers, instruction cycles, pipelining, L1/L2/L3 cache behavior, virtual memory hardware, interrupts, storage I/O, and GPUs.

### Measurable Learning Outcomes

1. Trace an instruction through fetch, decode, execute, memory access, and write-back stages.
2. Calculate why L1 cache hits outperform RAM and SSD reads by orders of magnitude.
3. Explain how branch misprediction, false sharing, and cache misses hurt real application throughput.
4. Contrast multicore CPUs against massively parallel GPUs for compute vs AI workloads.

**Final Project / Capstone:** Analyze two matrix traversal loops (row-major vs column-major) and explain the measured latency difference using cache lines.

### MOD-02-01: CPU Internals and Instruction Execution

#### LES-007: Registers, ALU, Control Unit and the Fetch-Decode-Execute Cycle

- **Type:** `conceptual` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-002
- **Learning Objectives:** Identify roles of PC, IR, general registers, ALU, and control unit. Trace 3 simple machine instructions step by step.
- **Concepts Covered:** Von Neumann vs Harvard, ALU, Registers, Instruction set architecture, RISC vs CISC
- **Practical Relevance:** Explains why compiled binaries target x86-64 vs ARM64 and how CPU clocks work.
- **Code / Demo:** Annotated mini-assembly add/load/branch trace
- **Diagram:** Inline SVG: CPU registers, ALU, and memory bus
- **Lab / Activity:** LAB-CPU-01 (browser-simulation: cpu-architecture-lab.tsx)
- **Knowledge Check & Assessment:** Trace register values across 4 instructions
- **Interview Mapping:** cs-architecture: RISC vs CISC; instruction cycle
- **Glossary Terms:** ALU, Register, ISA, RISC, CISC
- **Existing Repo Asset:** Level 4 lesson `cpu-memory-storage` | Browser lab `cpu-architecture-lab`

#### LES-008: Assembly Fundamentals, Calling Conventions and Stack Frames

- **Type:** `programming` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-007
- **Learning Objectives:** Read basic function prologue, return address push, and stack cleanup instructions. Explain why deep recursion triggers stack overflow.
- **Concepts Covered:** Stack pointer, Frame pointer, Registers vs stack args, Return address
- **Practical Relevance:** Helps debug segfaults, core dumps, stack traces, and recursion overhead.
- **Code / Demo:** Tiny C function beside readable assembly output
- **Diagram:** Inline SVG: Call stack frame growth on nested calls
- **Lab / Activity:** Trace stack depth for recursive factorial
- **Knowledge Check & Assessment:** 3 stack-frame reading questions
- **Interview Mapping:** cs-architecture: stack frame layout
- **Glossary Terms:** Call Stack, Stack Frame, Calling Convention
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-009: Pipelining, Hazards and Branch Prediction

- **Type:** `conceptual` | **Difficulty:** Advanced | **Est. Time:** 55 min | **Prereqs:** LES-007
- **Learning Objectives:** Explain how instruction pipelining raises throughput without lowering single-instruction latency. Diagnose data and control hazards and why sorted data speeds branching.
- **Concepts Covered:** 5-stage pipeline, Data/control hazards, Forwarding, Branch prediction, Speculative execution
- **Practical Relevance:** Explains real-world CPU stalls in hot database scans and tight loops.
- **Code / Demo:** Sorted vs unsorted array conditional sum benchmark design
- **Diagram:** Inline SVG: Overlapped pipeline stages with stall bubble
- **Lab / Activity:** Written hazard calculation exercise
- **Knowledge Check & Assessment:** 3 pipeline stall calculations
- **Interview Mapping:** cs-architecture: branch misprediction cost
- **Glossary Terms:** Pipeline, Hazard, Branch Prediction
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

### MOD-02-02: Memory Hierarchy, Storage and Parallel Hardware

#### LES-010: L1/L2/L3 Cache Hierarchy, Cache Lines and False Sharing

- **Type:** `conceptual` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-007
- **Learning Objectives:** Explain temporal and spatial locality using 64-byte cache lines. Describe cache coherence and why two threads updating adjacent counters slow down.
- **Concepts Covered:** L1/L2/L3 latency, Cache line, MESI coherence basics, False sharing, NUMA
- **Practical Relevance:** Separates fast contiguous arrays from slow pointer-chasing linked lists in production.
- **Code / Demo:** Row-major vs column-major loop comparison
- **Diagram:** Inline SVG: CPU cores, L1/L2/L3 caches, shared RAM
- **Lab / Activity:** Locality calculation exercise
- **Knowledge Check & Assessment:** 4 cache miss reasoning prompts
- **Interview Mapping:** cs-architecture: cache locality & false sharing
- **Glossary Terms:** Cache Line, Spatial Locality, False Sharing, NUMA
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-011: Interrupts, DMA, Storage Devices (NVMe/SSD/HDD) and I/O Latency

- **Type:** `conceptual` | **Difficulty:** Intermediate | **Est. Time:** 50 min | **Prereqs:** LES-010
- **Learning Objectives:** Compare polling, interrupts, and DMA when moving bytes from disk or NIC to RAM. Compare sequential vs random IOPS on HDD, SATA SSD, and NVMe SSD.
- **Concepts Covered:** Interrupts, DMA, HDD seek vs SSD pages, Write amplification, Memory-mapped I/O
- **Practical Relevance:** Directly governs database log design (WAL/LSM) and log ingestion throughput.
- **Code / Demo:** Quick IOPS latency math script
- **Diagram:** Inline SVG: DMA transfer bypassing CPU copy loop
- **Lab / Activity:** Calculate max throughput from latency + queue depth
- **Knowledge Check & Assessment:** 3 latency comparison scenarios
- **Interview Mapping:** cs-architecture: DMA & NVMe vs HDD
- **Glossary Terms:** Interrupt, DMA, IOPS, NVMe
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-012: Multicore Processors, SIMD and GPU Architecture Fundamentals

- **Type:** `conceptual` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-010
- **Learning Objectives:** Distinguish latency-optimized CPU cores from throughput-optimized GPU warps. Identify workloads suited to SIMD vectorization vs GPU matrix math.
- **Concepts Covered:** SMT/Hyper-threading, SIMD, GPU SMs and memory bandwidth, HBM vs DDR
- **Practical Relevance:** Essential prerequisite for AI inference serving, video encoding, and analytical engines.
- **Code / Demo:** Vectorized vs scalar dot-product walkthrough
- **Diagram:** Inline SVG: Few large CPU cores vs many small GPU ALUs
- **Lab / Activity:** Memory-bandwidth bound vs compute-bound check
- **Knowledge Check & Assessment:** 3 hardware-choice scenarios
- **Interview Mapping:** ai-ml-systems: why GPUs fit matrix math; cs-architecture: SIMD
- **Glossary Terms:** SIMD, GPU, HBM, Memory Bandwidth
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-04: Discrete Mathematics, Logic and Graph Theory

- **Domain:** DOM-04 (Mathematics and Discrete Structures for Computer Science)
- **Difficulty:** Intermediate
- **Estimated Time:** 20 hours
- **Target Audience:** Learners building rigorous reasoning for algorithms, databases, and security.
- **Prerequisites:** CRS-01
- **Expected Prior Knowledge:** High-school algebra and basic familiarity with variables.
- **Skills Gained:** Formal logic, Induction proofs, Combinatorics, Modular math, Graph modeling
- **Related Courses:** CRS-05, CRS-07, CRS-13
- **Next Recommended Course:** CRS-06

Teach propositional logic, sets, relations, induction, combinatorics, modular arithmetic, recurrences, and graph theory tied directly to engineering problems.

### Measurable Learning Outcomes

1. Simplify complex boolean conditions accurately using truth tables and De Morgan laws.
2. Model relational schemas, permissions, and dependencies using sets, relations, and graphs.
3. Solve common algorithmic recurrence relations to derive Big O time complexity.

**Final Project / Capstone:** Model a university course prerequisite checker using DAG representation, cycle detection, and formal edge proofs.

### MOD-04-01: Logic, Sets, Induction and Counting

#### LES-019: Propositional Logic, Boolean Algebra and De Morgan Laws

- **Type:** `conceptual` | **Difficulty:** Beginner | **Est. Time:** 50 min | **Prereqs:** None
- **Learning Objectives:** Verify logical equivalence using truth tables. Apply De Morgan laws to simplify nested if conditions and SQL WHERE clauses.
- **Concepts Covered:** AND/OR/NOT/XOR, Implication, De Morgan laws, Logic gates, CNF/DNF intro
- **Practical Relevance:** Directly simplifies feature flags, access policies, and database predicates.
- **Code / Demo:** Refactoring negated filter predicate in JS/SQL
- **Diagram:** Inline SVG: Logic gate truth table mapping
- **Lab / Activity:** Simplify 5 convoluted authorization rules
- **Knowledge Check & Assessment:** 4 truth-table equivalence questions
- **Interview Mapping:** cs-architecture: bitwise XOR tricks
- **Glossary Terms:** Boolean Algebra, De Morgan Law, Truth Table
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-020: Sets, Relations, Functions and Mathematical Induction

- **Type:** `conceptual` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-019
- **Learning Objectives:** Map SQL joins, set operations, and equivalence classes to discrete math relations. Write a base case and inductive step proving loop/algorithm correctness.
- **Concepts Covered:** Set operations, Cartesian product, Injective/bijective functions, Partial orders, Induction
- **Practical Relevance:** Underpins relational algebra, hash uniqueness, and proving recursive algorithms work.
- **Code / Demo:** Python set operations matching SQL UNION/INTERSECT/EXCEPT
- **Diagram:** Inline SVG: Venn & injective/bijective mapping diagram
- **Lab / Activity:** Prove closed-form sum of first n integers by induction
- **Knowledge Check & Assessment:** 3 relation classification prompts
- **Interview Mapping:** dbms-sql: set vs bag semantics
- **Glossary Terms:** Relation, Bijection, Induction, Partial Order
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-021: Combinatorics, Modular Arithmetic and Recurrence Relations

- **Type:** `conceptual` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-020
- **Learning Objectives:** Count permutations and combinations for brute-force search bounds and ID keyspaces. Apply modular arithmetic to ring buffers, hashing, and RSA intuition. Estimate runtime of divide-and-conquer recurrences via recursion trees and Master Theorem.
- **Concepts Covered:** Permutations/combinations, Pigeonhole principle, Modulo, Master Theorem intuition
- **Practical Relevance:** Used for URL shortener keyspace math, consistent hashing rings, and Merge Sort proofs.
- **Code / Demo:** ID collision keyspace calculation script
- **Diagram:** Inline SVG: Recursion tree summing work per level
- **Lab / Activity:** Solve 4 recurrences (binary search, merge sort, tree walk)
- **Knowledge Check & Assessment:** 4 counting and modulo calculations
- **Interview Mapping:** high-level-design: base62 keyspace; dsa: Master theorem
- **Glossary Terms:** Modular Arithmetic, Pigeonhole Principle, Recurrence
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

### MOD-04-02: Graph Theory Foundations

#### LES-022: Graphs, Trees, DAGs, Connectivity and Real Engineering Models

- **Type:** `conceptual` | **Difficulty:** Intermediate | **Est. Time:** 50 min | **Prereqs:** LES-020
- **Learning Objectives:** Classify directed/undirected, weighted/unweighted, cyclic/acyclic graphs and trees. Model social networks, package managers, and distributed workflows as graphs.
- **Concepts Covered:** Vertices and edges, Degree, Paths and cycles, DAGs, Bipartite graphs, Tree properties
- **Practical Relevance:** Foundation for routing, build pipelines, query plans, and dependency resolution.
- **Code / Demo:** Adjacency list vs adjacency matrix representation
- **Diagram:** Inline SVG: Cyclic graph vs DAG vs spanning tree
- **Lab / Activity:** Model 3 real software systems as graphs
- **Knowledge Check & Assessment:** 4 graph property identification prompts
- **Interview Mapping:** dsa: tree vs DAG vs general graph
- **Glossary Terms:** DAG, Adjacency List, Bipartite Graph
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-05: Probability, Statistics and Performance Mathematics

- **Domain:** DOM-04 (Mathematics and Discrete Structures for Computer Science)
- **Difficulty:** Intermediate
- **Estimated Time:** 14 hours
- **Target Audience:** Backend, SRE, system design, and AI infrastructure learners.
- **Prerequisites:** CRS-04
- **Expected Prior Knowledge:** Algebra, basic functions, and logarithms.
- **Skills Gained:** Percentile reasoning, Collision math, Capacity estimation, Fan-out latency
- **Related Courses:** CRS-23, CRS-28, CRS-34
- **Next Recommended Course:** CRS-23

Teach probability, conditional probability, distributions, percentiles, tail latency math, and Little Law for estimation and observability.

### Measurable Learning Outcomes

1. Explain why p95 and p99 latency reveal outages that average latency hides.
2. Compute birthday-paradox collision risk for distributed IDs and hashes.
3. Apply Little Law (L = lambda * W) to size thread pools, connection pools, and queues.

**Final Project / Capstone:** Size a checkout API service using Little Law, tail latency fan-out amplification, and monthly SLA error budget math.

### MOD-05-01: Probability and Latency Distributions

#### LES-023: Probability, Bayes Rule and the Birthday Paradox in Distributed IDs

- **Type:** `conceptual` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-021
- **Learning Objectives:** Compute independent vs conditional probabilities accurately. Estimate hash/UUID collision likelihood using birthday-bound approximation.
- **Concepts Covered:** Conditional probability, Bayes rule, Expected value, Birthday bound, Bloom filter false positives
- **Practical Relevance:** Directly applies to UUIDv4 safety, deduplication caches, and anomaly detection.
- **Code / Demo:** Birthday collision probability calculator
- **Diagram:** Inline SVG: Collision risk curve vs item count
- **Lab / Activity:** Compare collision odds for 32-bit, 64-bit, and 128-bit IDs
- **Knowledge Check & Assessment:** 3 probability word problems
- **Interview Mapping:** high-level-design: ID collision math; ai-ml-systems: Bayes rule
- **Glossary Terms:** Birthday Paradox, Expected Value, False Positive
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-024: Mean vs Percentiles, Tail Latency Amplification and Little Law

- **Type:** `system-design` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-023
- **Learning Objectives:** Calculate p99 fan-out probability when one request calls N parallel services. Apply L = lambda * W to size concurrency limits and database connection pools.
- **Concepts Covered:** Mean/median/p95/p99, Heavy-tailed distributions, Tail latency amplification, Little Law, Availability math
- **Practical Relevance:** Core tool behind SRE SLOs, autoscaling triggers, and back-of-the-envelope system design.
- **Code / Demo:** Fan-out p99 simulation snippet
- **Diagram:** Inline SVG: Request queue with arrival rate and wait time
- **Lab / Activity:** LAB-CAP-01 (Capacity Estimator / estimation-littles-law)
- **Knowledge Check & Assessment:** 4 capacity and fan-out calculations
- **Interview Mapping:** sre: p99 vs average; high-level-design: Little Law sizing
- **Glossary Terms:** p99 Latency, Little Law, Tail Amplification
- **Existing Repo Asset:** Level 4 lesson `estimation-littles-law`

---

## CRS-06: Complexity Analysis, Linear Structures and Hash Tables

- **Domain:** DOM-05 (Data Structures and Algorithms)
- **Difficulty:** Intermediate
- **Estimated Time:** 22 hours
- **Target Audience:** Developers mastering foundational DSA and coding interview patterns.
- **Prerequisites:** CRS-03, CRS-04
- **Expected Prior Knowledge:** Loops, functions, arrays, basic pointers/references, and recursion.
- **Skills Gained:** Asymptotic analysis, Memory-aware DS choice, Hash internals, Linear patterns
- **Related Courses:** CRS-07, CRS-24
- **Next Recommended Course:** CRS-07

Build strong intuition for Big O/Omega/Theta, dynamic arrays, linked lists, stacks, queues, hash tables, binary search, two pointers, and sliding window.

### Measurable Learning Outcomes

1. Prove best, average, amortized, and worst-case time and space complexity.
2. Explain internal resizing of dynamic arrays and collision resolution inside hash tables.
3. Apply two pointers, sliding window, monotonic stack, and binary search to linear optimization problems.

**Final Project / Capstone:** Implement a bounded LRU cache combining a hash map and doubly linked list with O(1) get/put and full edge-case tests.

### MOD-06-01: Asymptotics and Linear Structures

#### LES-025: Big O, Big Omega, Big Theta and Amortized Complexity

- **Type:** `algorithm` | **Difficulty:** Beginner | **Est. Time:** 50 min | **Prereqs:** LES-021
- **Learning Objectives:** Distinguish upper, lower, and tight asymptotic bounds. Explain why dynamic array append is O(1) amortized despite occasional O(n) copy.
- **Concepts Covered:** Big O/Omega/Theta, Amortized analysis, Space complexity, Auxiliary stack space
- **Practical Relevance:** Prevents misreading hidden quadratic loops and memory blowups at production scale.
- **Code / Demo:** Dynamic array doubling growth trace
- **Diagram:** Inline SVG: Growth curve comparing O(1), O(log n), O(n), O(n log n), O(n^2)
- **Lab / Activity:** Analyze 6 nested/halving functions
- **Knowledge Check & Assessment:** 5 complexity classification MCQs
- **Interview Mapping:** dsa: amortized append; space complexity traps
- **Glossary Terms:** Big O, Amortized Analysis, Time Complexity
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-026: Dynamic Arrays, Linked Lists, Stacks, Queues and Deques

- **Type:** `algorithm` | **Difficulty:** Beginner | **Est. Time:** 60 min | **Prereqs:** LES-025, LES-016
- **Learning Objectives:** Compare cache locality and insert/delete costs of arrays vs linked lists. Implement a circular queue and explain where stacks/deques appear in systems.
- **Concepts Covered:** Dynamic array, Singly/doubly linked list, Circular buffer, Deque, Monotonic stack
- **Practical Relevance:** Ring buffers power audio/networking; stacks power parsers; deques power sliding windows.
- **Code / Demo:** Circular queue + monotonic stack implementation
- **Diagram:** Inline SVG: Head/tail wrap-around in circular buffer
- **Lab / Activity:** Implement Undo/Redo stack + sliding window max deque
- **Knowledge Check & Assessment:** 4 structure-choice scenarios
- **Interview Mapping:** dsa: array vs linked list cache locality; monotonic stack
- **Glossary Terms:** Linked List, Circular Queue, Monotonic Stack
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-027: Hash Tables, Hash Functions, Collision Handling and Sets/Maps

- **Type:** `algorithm` | **Difficulty:** Intermediate | **Est. Time:** 65 min | **Prereqs:** LES-025
- **Learning Objectives:** Compare separate chaining vs open addressing (linear probing, Robin Hood). Explain load factor, rehashing, and hash-flooding DoS risks.
- **Concepts Covered:** Hash function properties, Load factor, Chaining vs probing, Rehashing, Consistent hashing teaser
- **Practical Relevance:** Hash maps drive caches, indexes, JSON objects, compilers, and deduplication sets.
- **Code / Demo:** Minimal hash table with chaining and resize
- **Diagram:** Inline SVG: Bucket array with chain vs linear probe cluster
- **Lab / Activity:** LAB-DSA-01 (browser-simulation: dsa-hashing-lab.tsx)
- **Knowledge Check & Assessment:** 3 collision/load-factor calculations
- **Interview Mapping:** dsa: hash collision strategies; security: hash DoS
- **Glossary Terms:** Hash Table, Load Factor, Separate Chaining, Open Addressing
- **Existing Repo Asset:** Browser lab `dsa-hashing-lab`

### MOD-06-02: Searching, Sorting and Linear Patterns

#### LES-028: Binary Search, Sorting Algorithms and Divide-and-Conquer

- **Type:** `algorithm` | **Difficulty:** Intermediate | **Est. Time:** 70 min | **Prereqs:** LES-026
- **Learning Objectives:** Write overflow-safe binary search including lower/upper-bound invariants. Compare Merge Sort, Quick Sort, Heap Sort, Timsort, and Counting/Radix Sort trade-offs.
- **Concepts Covered:** Binary search on answer, Stability, In-place sorting, QuickSort worst case, Timsort
- **Practical Relevance:** Real databases and runtimes rely on external merge sort and adaptive Timsort.
- **Code / Demo:** Lower-bound binary search + Merge Sort with output
- **Diagram:** Inline SVG: Partition and merge tree
- **Lab / Activity:** LAB-DSA-01 (browser-simulation: binary search pane in dsa-hashing-lab.tsx)
- **Knowledge Check & Assessment:** 4 sorting trade-off comparisons
- **Interview Mapping:** dsa: stable vs unstable sort; binary search off-by-one
- **Glossary Terms:** Binary Search, Stable Sort, Divide and Conquer
- **Existing Repo Asset:** Browser lab `dsa-hashing-lab`

#### LES-029: Two Pointers, Sliding Window, Prefix Sums and Bit Manipulation

- **Type:** `algorithm` | **Difficulty:** Intermediate | **Est. Time:** 60 min | **Prereqs:** LES-027, LES-028
- **Learning Objectives:** Turn nested O(n^2) subarray checks into O(n) sliding window or prefix-sum passes. Use bit masks for compact flags, power-of-two checks, and parity operations.
- **Concepts Covered:** Sliding window, Two pointers, Prefix sum + hash map, Bitmasks, XOR identity
- **Practical Relevance:** Bitmasks power Unix permissions and feature flags; sliding windows mirror rate limiters.
- **Code / Demo:** Variable sliding window + prefix sum subarray count
- **Diagram:** Inline SVG: Expanding/shrinking window boundaries
- **Lab / Activity:** Solve 3 pattern-recognition exercises
- **Knowledge Check & Assessment:** Match 5 problem shapes to right pattern
- **Interview Mapping:** dsa: sliding window invariants; bit manipulation
- **Glossary Terms:** Sliding Window, Prefix Sum, Bitmask
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

---

## CRS-07: Trees, Heaps, Graphs, Dynamic Programming and Strings

- **Domain:** DOM-05 (Data Structures and Algorithms)
- **Difficulty:** Advanced
- **Estimated Time:** 30 hours
- **Target Audience:** Engineers preparing for deep technical interviews and algorithmic systems work.
- **Prerequisites:** CRS-06
- **Expected Prior Knowledge:** Recursion, complexity bounds, hash tables, queues, and stacks.
- **Skills Gained:** Tree balancing, Graph algorithms, DP formulation, String indexing
- **Related Courses:** CRS-14, CRS-33
- **Next Recommended Course:** CRS-14

Cover balanced trees, heaps, tries, Union-Find, shortest paths, MSTs, backtracking, greedy proofs, DP states, and string matching.

### Measurable Learning Outcomes

1. Compare BST, AVL, Red-Black, and B-Tree balancing guarantees for memory vs disk.
2. Select BFS, DFS, Dijkstra, Bellman-Ford, topological sort, or Union-Find appropriately.
3. Formulate state definitions, transitions, memoization, and tabulation for dynamic programming.

**Final Project / Capstone:** Build an autocomplete + route-cost solver combining a Trie (prefix search) and Dijkstra shortest path with complexity proof.

### MOD-07-01: Trees, Heaps, Tries and Disjoint Sets

#### LES-030: Binary Trees, BSTs, AVL Trees and Red-Black Trees

- **Type:** `algorithm` | **Difficulty:** Intermediate | **Est. Time:** 65 min | **Prereqs:** LES-017, LES-028
- **Learning Objectives:** Implement preorder/inorder/postorder/level-order traversals. Explain how rotations prevent skewed O(n) BST degradation.
- **Concepts Covered:** BST invariant, AVL strict height balance, Red-Black color rules, Tree rotations
- **Practical Relevance:** Underpins C++ std::map, Java TreeMap, Linux CFS scheduler, and database indexes.
- **Code / Demo:** BST insert/delete + inorder validator
- **Diagram:** Inline SVG: Left/right rotation restoring balance
- **Lab / Activity:** Trace rotation after inserting sorted keys
- **Knowledge Check & Assessment:** 3 traversal + balance factor prompts
- **Interview Mapping:** dsa: AVL vs Red-Black trade-off
- **Glossary Terms:** BST, AVL Tree, Red-Black Tree, Rotation
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-031: Heaps, Priority Queues, Tries and Union-Find (Disjoint Sets)

- **Type:** `algorithm` | **Difficulty:** Intermediate | **Est. Time:** 65 min | **Prereqs:** LES-030
- **Learning Objectives:** Store a binary heap in a flat array and explain O(n) build-heap. Apply Tries for prefix lookup and Union-Find with path compression for connectivity.
- **Concepts Covered:** Min/max heap, Top-K pattern, Trie, Disjoint Set Union, Path compression
- **Practical Relevance:** Drives job schedulers, autocomplete engines, rate merge, and network clustering.
- **Code / Demo:** Array-backed min-heap + DSU with union by rank
- **Diagram:** Inline SVG: Heap tree mapped to flat array indices
- **Lab / Activity:** Build Top-K log frequency tracker + autocomplete Trie
- **Knowledge Check & Assessment:** 4 structure selection exercises
- **Interview Mapping:** dsa: Top-K heap vs quickselect; Trie memory cost
- **Glossary Terms:** Priority Queue, Trie, Union-Find
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

### MOD-07-02: Graph Algorithms and Optimization Strategies

#### LES-032: Graph Traversal (BFS, DFS), Topological Sort and Shortest Paths

- **Type:** `algorithm` | **Difficulty:** Intermediate | **Est. Time:** 70 min | **Prereqs:** LES-022, LES-031
- **Learning Objectives:** Apply BFS for unweighted shortest paths and DFS/Kahn for DAG topological ordering. Choose Dijkstra, Bellman-Ford, or Floyd-Warshall based on edge weights and graph size.
- **Concepts Covered:** BFS/DFS, Cycle detection, Kahn topological sort, Dijkstra, Bellman-Ford, Kruskal/Prim MST
- **Practical Relevance:** Powers package managers, CI task graphs, map routing, and network protocols (OSPF).
- **Code / Demo:** Kahn topological sort + Dijkstra with min-heap
- **Diagram:** Inline SVG: Relaxation steps on weighted directed graph
- **Lab / Activity:** Run cycle check on a dependency graph
- **Knowledge Check & Assessment:** 4 shortest-path edge-case questions (negative weights)
- **Interview Mapping:** dsa: Dijkstra negative edge bug; topological sort
- **Glossary Terms:** Topological Sort, Dijkstra, MST
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-033: Backtracking, Greedy Algorithms and Dynamic Programming

- **Type:** `algorithm` | **Difficulty:** Advanced | **Est. Time:** 75 min | **Prereqs:** LES-017, LES-025
- **Learning Objectives:** Verify whether a greedy choice holds locally or fails requiring DP. Translate overlapping subproblems from recursion + memoization into bottom-up DP tables.
- **Concepts Covered:** State space pruning, Greedy exchange intuition, Memoization vs tabulation, 1D/2D DP compression
- **Practical Relevance:** Powers diff tools, query optimizers, sequence alignment, and resource packing.
- **Code / Demo:** Knapsack / coin change top-down vs bottom-up
- **Diagram:** Inline SVG: Overlapping recursion DAG collapsing to DP table
- **Lab / Activity:** Solve coin change, LIS, and edit distance transitions
- **Knowledge Check & Assessment:** Identify state + transition for 3 unseen prompts
- **Interview Mapping:** dsa: DP state compression; greedy vs DP
- **Glossary Terms:** Dynamic Programming, Memoization, Greedy Algorithm
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-034: String Algorithms, Pattern Matching and Randomized Structures

- **Type:** `algorithm` | **Difficulty:** Advanced | **Est. Time:** 60 min | **Prereqs:** LES-027, LES-031
- **Learning Objectives:** Explain why naive substring matching degrades to O(n*m) and how KMP/rolling hash improve it. Describe probabilistic space savings of Bloom filters and HyperLogLog.
- **Concepts Covered:** KMP prefix table, Rabin-Karp rolling hash, Bloom filters, HyperLogLog intuition
- **Practical Relevance:** Used directly in LSM-tree reads, CDN caches, plagiarisms checks, and analytics counts.
- **Code / Demo:** Simple Bloom filter with k hash probes
- **Diagram:** Inline SVG: Bloom filter bit array set/check flow
- **Lab / Activity:** Calculate Bloom filter memory vs false-positive rate
- **Knowledge Check & Assessment:** 3 probabilistic structure questions
- **Interview Mapping:** dsa: KMP vs rolling hash; distributed-systems: Bloom filters
- **Glossary Terms:** KMP, Rolling Hash, Bloom Filter, HyperLogLog
- **Existing Repo Asset:** Planned (syllabus blueprint ready)
