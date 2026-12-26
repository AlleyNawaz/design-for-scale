export interface PublishedLessonSearchEntry {
  id: string;
  title: string;
  summary: string;
  difficulty: string;
  tags: string[];
  courseId: string;
}

/** Compact published-lesson search index. Unpublished LES-133 through LES-157 are excluded. */
export const PUBLISHED_LESSON_SEARCH_INDEX: PublishedLessonSearchEntry[] = [
  {
    "id": "LES-001",
    "title": "How CPU, RAM, Storage and Peripherals Run a Program",
    "summary": "Trace what physically happens inside a computer when you open an app, from reading bytes off an SSD into volatile RAM to executing instructions on the CPU.",
    "difficulty": "Beginner",
    "tags": [
      "cpu",
      "ram",
      "storage",
      "hardware",
      "peripherals"
    ],
    "courseId": "CRS-01"
  },
  {
    "id": "LES-002",
    "title": "Binary, Hexadecimal, Bits, Bytes and Integer Representation",
    "summary": "Learn why computers represent everything in base-2 bits, group bytes in base-16 hexadecimal, and encode negative integers with two complement without bugs.",
    "difficulty": "Beginner",
    "tags": [
      "binary",
      "hexadecimal",
      "bits",
      "bytes",
      "two-complement",
      "overflow"
    ],
    "courseId": "CRS-01"
  },
  {
    "id": "LES-003",
    "title": "Character Encoding, ASCII, Unicode, UTF-8 and File Formats",
    "summary": "Understand how computers turn bytes into letters, accented scripts, and emojis using ASCII, Unicode code points, variable-width UTF-8, and magic-byte file headers.",
    "difficulty": "Beginner",
    "tags": [
      "ascii",
      "unicode",
      "utf-8",
      "encoding",
      "endianness",
      "file-formats"
    ],
    "courseId": "CRS-01"
  },
  {
    "id": "LES-004",
    "title": "How Compilers, Interpreters and Virtual Machines Execute Code",
    "summary": "Compare ahead-of-time compilation (C, Rust, Go), bytecode virtual machines (Java, Python), and JIT engines (V8, JVM) so runtime trade-offs make practical sense.",
    "difficulty": "Beginner",
    "tags": [
      "compiler",
      "interpreter",
      "bytecode",
      "jit",
      "runtime"
    ],
    "courseId": "CRS-01"
  },
  {
    "id": "LES-005",
    "title": "Command-Line Fundamentals, Pipes, Redirection and Filesystems",
    "summary": "Navigate POSIX filesystems safely, separate stdout from stderr, redirect files, and compose small single-purpose tools with pipes to inspect logs fast.",
    "difficulty": "Beginner",
    "tags": [
      "cli",
      "shell",
      "pipes",
      "redirection",
      "filesystem",
      "posix"
    ],
    "courseId": "CRS-01"
  },
  {
    "id": "LES-006",
    "title": "Environment Variables, Configuration and Inspecting Processes",
    "summary": "Configure software cleanly across dev/staging/prod using environment variables, understand PATH lookup, interpret exit codes, and inspect running processes by PID.",
    "difficulty": "Beginner",
    "tags": [
      "env-vars",
      "path",
      "pid",
      "exit-code",
      "processes",
      "config"
    ],
    "courseId": "CRS-01"
  },
  {
    "id": "LES-007",
    "title": "Registers, ALU, Control Unit and the Fetch-Decode-Execute Cycle",
    "summary": "Step inside the CPU chip to watch the Program Counter, registers, Control Unit, and ALU execute machine instructions cycle by cycle, and compare RISC vs CISC ISAs.",
    "difficulty": "Intermediate",
    "tags": [
      "cpu",
      "alu",
      "registers",
      "isa",
      "risc",
      "cisc",
      "fetch-decode-execute"
    ],
    "courseId": "CRS-02"
  },
  {
    "id": "LES-008",
    "title": "Assembly Fundamentals, Calling Conventions and Stack Frames",
    "summary": "Read basic function prologues, argument registers, return addresses, and stack-frame teardown to understand stack traces, debugging, and recursion overflow.",
    "difficulty": "Intermediate",
    "tags": [
      "assembly",
      "stack-frame",
      "calling-convention",
      "registers"
    ],
    "courseId": "CRS-02"
  },
  {
    "id": "LES-009",
    "title": "Pipelining, Hazards and Branch Prediction",
    "summary": "Discover how modern CPUs overlap instruction stages like a factory assembly line, why hazards introduce bubbles, and why predictable branches run dramatically faster.",
    "difficulty": "Advanced",
    "tags": [
      "pipelining",
      "hazards",
      "branch-prediction",
      "ipc",
      "out-of-order"
    ],
    "courseId": "CRS-02"
  },
  {
    "id": "LES-010",
    "title": "L1/L2/L3 Cache Hierarchy, Cache Lines and False Sharing",
    "summary": "Learn how 64-byte cache lines, temporal/spatial locality, and cache coherence govern real software speed, and why two threads updating adjacent counters fight each other.",
    "difficulty": "Intermediate",
    "tags": [
      "cache",
      "cache-line",
      "locality",
      "false-sharing",
      "numa",
      "l1-l2-l3"
    ],
    "courseId": "CRS-02"
  },
  {
    "id": "LES-011",
    "title": "Interrupts, DMA, Storage Devices (NVMe/SSD/HDD) and I/O Latency",
    "summary": "Compare polling, interrupts, and DMA for fast I/O, and see why sequential writes beat random seeks across HDDs, SATA SSDs, and NVMe flash drives.",
    "difficulty": "Intermediate",
    "tags": [
      "interrupts",
      "dma",
      "nvme",
      "ssd",
      "hdd",
      "iops",
      "write-amplification"
    ],
    "courseId": "CRS-02"
  },
  {
    "id": "LES-012",
    "title": "Multicore Processors, SIMD and GPU Architecture Fundamentals",
    "summary": "Contrast latency-optimized multicore CPUs against throughput-optimized GPUs, understand SIMD vector instructions, and learn why memory bandwidth governs AI inference.",
    "difficulty": "Intermediate",
    "tags": [
      "multicore",
      "simd",
      "gpu",
      "hbm",
      "parallel-computing",
      "ai-hardware"
    ],
    "courseId": "CRS-02"
  },
  {
    "id": "LES-013",
    "title": "Variables, Types, Expressions, Operators and Conditionals",
    "summary": "Store values cleanly with explicit types, avoid IEEE 754 floating-point money bugs and coercion traps, and write clear short-circuit conditional branches.",
    "difficulty": "Beginner",
    "tags": [
      "variables",
      "types",
      "ieee-754",
      "conditionals",
      "boolean-logic"
    ],
    "courseId": "CRS-03"
  },
  {
    "id": "LES-014",
    "title": "Loops, Iteration Patterns, Functions, Scope and Closures",
    "summary": "Write off-by-one-free loops, decompose behavior into small pure functions, trace lexical scope rules, and understand how closures capture outer variables.",
    "difficulty": "Beginner",
    "tags": [
      "loops",
      "functions",
      "scope",
      "closures",
      "pure-functions"
    ],
    "courseId": "CRS-03"
  },
  {
    "id": "LES-015",
    "title": "Arrays, Strings and Immutability Across Languages",
    "summary": "Understand contiguous array storage, why strings are immutable in Python/Java/JS, and why concatenating strings inside a loop silently degrades to O(n^2) work.",
    "difficulty": "Beginner",
    "tags": [
      "arrays",
      "strings",
      "immutability",
      "string-builder",
      "complexity"
    ],
    "courseId": "CRS-03"
  },
  {
    "id": "LES-016",
    "title": "Pointers, References, Stack vs Heap and Garbage Collection Basics",
    "summary": "Trace what sits on the call stack versus the heap, understand why mutating one variable can silently mutate another (aliasing), and see how garbage collectors reclaim memory.",
    "difficulty": "Intermediate",
    "tags": [
      "pointers",
      "references",
      "stack",
      "heap",
      "aliasing",
      "garbage-collection"
    ],
    "courseId": "CRS-03"
  },
  {
    "id": "LES-017",
    "title": "Recursion, Base Cases and Converting Recursion to Iteration",
    "summary": "Design terminating recursive functions with clear base cases, trace call-stack growth visually, and convert deep recursion to an explicit heap stack safely.",
    "difficulty": "Beginner",
    "tags": [
      "recursion",
      "base-case",
      "call-stack",
      "dfs",
      "iteration"
    ],
    "courseId": "CRS-03"
  },
  {
    "id": "LES-018",
    "title": "Error Handling, Modules, File I/O, Debugging and Basic Testing",
    "summary": "Handle failures loudly instead of swallowing errors, close file handles safely, isolate code in small modules, debug systematically, and write Arrange-Act-Assert unit tests.",
    "difficulty": "Beginner",
    "tags": [
      "error-handling",
      "modules",
      "file-io",
      "debugging",
      "unit-tests"
    ],
    "courseId": "CRS-03"
  },
  {
    "id": "LES-019",
    "title": "Propositional Logic, Boolean Algebra and De Morgan Laws",
    "summary": "Simplify tangled if conditions, SQL WHERE predicates, and access rules accurately using truth tables, AND/OR/XOR logic, and De Morgan laws.",
    "difficulty": "Beginner",
    "tags": [
      "boolean-logic",
      "truth-tables",
      "de-morgan",
      "logic-gates"
    ],
    "courseId": "CRS-04"
  },
  {
    "id": "LES-020",
    "title": "Sets, Relations, Functions and Mathematical Induction",
    "summary": "Connect discrete math sets, Cartesian products, injective/bijective mappings, and induction proofs directly to SQL joins, hash uniqueness, and loop correctness.",
    "difficulty": "Intermediate",
    "tags": [
      "sets",
      "relations",
      "functions",
      "induction",
      "relational-algebra"
    ],
    "courseId": "CRS-04"
  },
  {
    "id": "LES-021",
    "title": "Combinatorics, Modular Arithmetic and Recurrence Relations",
    "summary": "Estimate keyspaces and brute-force costs with permutations/combinations, wrap indices with modulo, and solve algorithm recurrences like T(n) = 2T(n/2) + n.",
    "difficulty": "Intermediate",
    "tags": [
      "combinatorics",
      "pigeonhole",
      "modulo",
      "recurrence",
      "master-theorem"
    ],
    "courseId": "CRS-04"
  },
  {
    "id": "LES-022",
    "title": "Graphs, Trees, DAGs, Connectivity and Real Engineering Models",
    "summary": "Model networks, package managers, social follows, and microservice calls accurately as directed/undirected graphs, trees, and DAGs using adjacency lists vs matrices.",
    "difficulty": "Intermediate",
    "tags": [
      "graphs",
      "trees",
      "dag",
      "adjacency-list",
      "modeling"
    ],
    "courseId": "CRS-04"
  },
  {
    "id": "LES-023",
    "title": "Probability, Bayes Rule and the Birthday Paradox in Distributed IDs",
    "summary": "Reason accurately about conditional probability, base-rate traps via Bayes rule, and why random IDs collide much sooner than intuition expects (birthday bound).",
    "difficulty": "Intermediate",
    "tags": [
      "probability",
      "bayes",
      "birthday-paradox",
      "uuid",
      "bloom-filter"
    ],
    "courseId": "CRS-05"
  },
  {
    "id": "LES-024",
    "title": "Mean vs Percentiles, Tail Latency Amplification and Little Law",
    "summary": "Stop trusting average latency: measure p95/p99 tails, calculate parallel fan-out amplification (1 - 0.99^N), and size concurrency pools cleanly using Little Law (L = lambda * W).",
    "difficulty": "Intermediate",
    "tags": [
      "percentiles",
      "p99",
      "tail-latency",
      "littles-law",
      "queueing",
      "capacity"
    ],
    "courseId": "CRS-05"
  },
  {
    "id": "LES-025",
    "title": "Big O, Big Omega, Big Theta and Amortized Complexity",
    "summary": "Define what an algorithm is, measure how runtime and memory scale using asymptotic bounds (O, Omega, Theta), and explain why dynamic array append is O(1) amortized.",
    "difficulty": "Beginner",
    "tags": [
      "algorithm",
      "big-o",
      "big-omega",
      "big-theta",
      "complexity",
      "amortized"
    ],
    "courseId": "CRS-06"
  },
  {
    "id": "LES-026",
    "title": "Dynamic Arrays, Linked Lists, Stacks, Queues and Deques",
    "summary": "Compare contiguous dynamic arrays with pointer-linked lists on real CPU caches, and implement O(1) stacks, circular queues, and deques.",
    "difficulty": "Beginner",
    "tags": [
      "dynamic-array",
      "linked-list",
      "stack",
      "queue",
      "circular-buffer",
      "deque"
    ],
    "courseId": "CRS-06"
  },
  {
    "id": "LES-027",
    "title": "Hash Tables, Hash Functions, Collision Handling and Sets/Maps",
    "summary": "Look inside dictionaries and HashMaps: hash functions, modulo bucketing, separate chaining vs open addressing, load factor, resizing, and hash-flooding DoS defenses.",
    "difficulty": "Intermediate",
    "tags": [
      "hash-table",
      "hash-map",
      "collision",
      "chaining",
      "open-addressing",
      "rehashing"
    ],
    "courseId": "CRS-06"
  },
  {
    "id": "LES-028",
    "title": "Binary Search, Sorting Algorithms and Divide-and-Conquer",
    "summary": "Write overflow-safe binary search (including lower/upper bounds) and compare Merge Sort, Quick Sort, Heap Sort, Timsort, and Counting Sort across stability and memory.",
    "difficulty": "Intermediate",
    "tags": [
      "binary-search",
      "sorting",
      "mergesort",
      "quicksort",
      "timsort",
      "stability"
    ],
    "courseId": "CRS-06"
  },
  {
    "id": "LES-029",
    "title": "Two Pointers, Sliding Window, Prefix Sums and Bit Manipulation",
    "summary": "Convert quadratic subarray and pair loops into clean single-pass O(n) solutions using two pointers, sliding windows, prefix sums + hash maps, and bitwise masks.",
    "difficulty": "Intermediate",
    "tags": [
      "two-pointers",
      "sliding-window",
      "prefix-sum",
      "bit-manipulation",
      "bitmask"
    ],
    "courseId": "CRS-06"
  },
  {
    "id": "LES-030",
    "title": "Binary Trees, BSTs, AVL Trees and Red-Black Trees",
    "summary": "Traverse binary trees (preorder, inorder, postorder, level-order), enforce BST invariants, and see how AVL and Red-Black rotations stop skewed O(n) collapse.",
    "difficulty": "Intermediate",
    "tags": [
      "binary-tree",
      "bst",
      "avl",
      "red-black",
      "rotations",
      "traversal"
    ],
    "courseId": "CRS-07"
  },
  {
    "id": "LES-031",
    "title": "Heaps, Priority Queues, Tries and Union-Find (Disjoint Sets)",
    "summary": "Store binary heaps inside flat cache-friendly arrays, serve prefix autocomplete using Tries, and track dynamic connectivity in near-O(1) with Union-Find path compression.",
    "difficulty": "Intermediate",
    "tags": [
      "heap",
      "priority-queue",
      "trie",
      "union-find",
      "dsu",
      "top-k"
    ],
    "courseId": "CRS-07"
  },
  {
    "id": "LES-032",
    "title": "Graph Traversal (BFS, DFS), Topological Sort and Shortest Paths",
    "summary": "Choose BFS vs DFS accurately, sort DAG dependencies with Kahn topological sort, and pick Dijkstra vs Bellman-Ford cleanly based on edge weights.",
    "difficulty": "Intermediate",
    "tags": [
      "bfs",
      "dfs",
      "topological-sort",
      "dijkstra",
      "bellman-ford",
      "mst"
    ],
    "courseId": "CRS-07"
  },
  {
    "id": "LES-033",
    "title": "Backtracking, Greedy Algorithms and Dynamic Programming",
    "summary": "Learn when local greedy choices succeed vs fail, prune search spaces with backtracking, and convert exponential overlapping recursion into polynomial DP tables.",
    "difficulty": "Advanced",
    "tags": [
      "backtracking",
      "greedy",
      "dynamic-programming",
      "memoization",
      "tabulation"
    ],
    "courseId": "CRS-07"
  },
  {
    "id": "LES-034",
    "title": "String Algorithms, Pattern Matching and Randomized Structures",
    "summary": "Avoid O(n*m) backtracking in string matching with KMP/rolling hash intuition, and save gigabytes of RAM using Bloom filters and HyperLogLog probabilistic estimators.",
    "difficulty": "Advanced",
    "tags": [
      "kmp",
      "rolling-hash",
      "bloom-filter",
      "hyperloglog",
      "probabilistic"
    ],
    "courseId": "CRS-07"
  },
  {
    "id": "LES-035",
    "title": "Kernel Space, User Space, System Calls, Processes and Threads",
    "summary": "Trace privilege rings, syscall traps, isolated process address spaces, shared-memory threads, and context-switch overhead.",
    "difficulty": "Intermediate",
    "tags": [
      "kernel",
      "user-space",
      "syscall",
      "process",
      "thread",
      "context-switch"
    ],
    "courseId": "CRS-08"
  },
  {
    "id": "LES-036",
    "title": "CPU Scheduling Algorithms, Preemption and Throughput vs Latency",
    "summary": "Compute turnaround and waiting times across FCFS, SJF, Round Robin, and MLFQ, and see how real schedulers balance fairness against interactive latency.",
    "difficulty": "Intermediate",
    "tags": [
      "scheduling",
      "round-robin",
      "sjf",
      "mlfq",
      "cfs",
      "preemption"
    ],
    "courseId": "CRS-08"
  },
  {
    "id": "LES-037",
    "title": "Concurrency vs Parallelism, Race Conditions, Mutexes and Semaphores",
    "summary": "See why non-atomic `count++` loses updates, and pick mutexes, spinlocks, RW locks, semaphores, or atomic CAS correctly.",
    "difficulty": "Intermediate",
    "tags": [
      "concurrency",
      "parallelism",
      "race-condition",
      "mutex",
      "semaphore",
      "cas"
    ],
    "courseId": "CRS-08"
  },
  {
    "id": "LES-038",
    "title": "Deadlocks, Livelocks, Starvation and Lock-Ordering Prevention",
    "summary": "Verify all four Coffman conditions and eliminate deadlocks deterministically using global canonical lock ordering.",
    "difficulty": "Intermediate",
    "tags": [
      "deadlock",
      "coffman",
      "livelock",
      "starvation",
      "lock-ordering"
    ],
    "courseId": "CRS-08"
  },
  {
    "id": "LES-039",
    "title": "Signals, Inter-Process Communication (Pipes, Shared Memory, Sockets)",
    "summary": "Connect isolated processes safely with pipes, Unix sockets, shared memory, or queues, and drain servers gracefully on SIGTERM.",
    "difficulty": "Intermediate",
    "tags": [
      "ipc",
      "signals",
      "sigterm",
      "sigkill",
      "pipes",
      "shared-memory",
      "sockets"
    ],
    "courseId": "CRS-08"
  },
  {
    "id": "LES-040",
    "title": "Virtual Memory, Page Tables, TLB, Page Faults and Replacement",
    "summary": "Trace virtual-to-physical address translation via multi-level page tables and TLB, understand demand paging/copy-on-write, and diagnose thrashing and OOM kills.",
    "difficulty": "Intermediate",
    "tags": [
      "virtual-memory",
      "paging",
      "tlb",
      "page-fault",
      "copy-on-write",
      "thrashing"
    ],
    "courseId": "CRS-09"
  },
  {
    "id": "LES-041",
    "title": "File Systems, Inodes, File Descriptors, Journaling and fsync",
    "summary": "Trace directory entries -> inodes -> disk blocks, explain why deleting an open huge log does not free space immediately, and guarantee crash durability with fsync + rename.",
    "difficulty": "Intermediate",
    "tags": [
      "filesystem",
      "inode",
      "file-descriptor",
      "journaling",
      "fsync",
      "page-cache"
    ],
    "courseId": "CRS-09"
  },
  {
    "id": "LES-042",
    "title": "Linux Diagnostics: Processes, Memory, I/O and Networking Tools",
    "summary": "Map production symptoms straight to the right Linux CLI tool: load average, CPU/I/O wait, RAM/swap, open ports, and `/proc` inspection.",
    "difficulty": "Intermediate",
    "tags": [
      "linux",
      "diagnostics",
      "vmstat",
      "iostat",
      "ss",
      "lsof",
      "load-average"
    ],
    "courseId": "CRS-09"
  },
  {
    "id": "LES-043",
    "title": "Linux Namespaces, Cgroups and How Containers Actually Work",
    "summary": "Demystify Docker: containers are ordinary Linux processes isolated by namespaces (what you can see), capped by cgroups (what you can use), and layered via OverlayFS.",
    "difficulty": "Intermediate",
    "tags": [
      "containers",
      "namespaces",
      "cgroups",
      "overlayfs",
      "docker",
      "vm"
    ],
    "courseId": "CRS-09"
  },
  {
    "id": "LES-044",
    "title": "Procedural, Object-Oriented, Functional and Declarative Paradigms",
    "summary": "Compare how C, C++, Java, Python, and JavaScript compile, type-check, and manage memory, then learn to choose or combine procedural, OOP, functional, and declarative styles.",
    "difficulty": "Intermediate",
    "tags": [
      "paradigms",
      "oop",
      "functional-programming",
      "declarative",
      "runtime",
      "type-systems",
      "gc"
    ],
    "courseId": "CRS-10"
  },
  {
    "id": "LES-045",
    "title": "Encapsulation, Abstraction, Inheritance, Polymorphism and Composition",
    "summary": "Design object boundaries that enforce business invariants, compare association/aggregation/composition, distinguish entities from value objects, and favor composition over fragile inheritance trees.",
    "difficulty": "Beginner",
    "tags": [
      "oop",
      "encapsulation",
      "abstraction",
      "inheritance",
      "polymorphism",
      "composition",
      "value-objects"
    ],
    "courseId": "CRS-10"
  },
  {
    "id": "LES-046",
    "title": "SOLID Principles, Dependency Injection, Coupling and Cohesion",
    "summary": "Apply SRP, OCP, LSP, ISP, and DIP step by step on a realistic order-processing service, and learn when adding abstractions over-engineers simple code.",
    "difficulty": "Intermediate",
    "tags": [
      "solid",
      "srp",
      "ocp",
      "lsp",
      "isp",
      "dip",
      "dependency-injection",
      "coupling",
      "cohesion"
    ],
    "courseId": "CRS-10"
  },
  {
    "id": "LES-047",
    "title": "DRY, KISS, YAGNI, Clean Code Organization and Safe Refactoring",
    "summary": "Apply all core engineering design principles with trade-offs, diagnose 12 classic code smells, and perform safe behavior-preserving refactors backed by characterization tests.",
    "difficulty": "Intermediate",
    "tags": [
      "clean-code",
      "dry",
      "kiss",
      "yagni",
      "refactoring",
      "code-smells",
      "defensive-programming"
    ],
    "courseId": "CRS-10"
  },
  {
    "id": "LES-048",
    "title": "Creational Patterns: Factory, Builder, Prototype and Singleton Risks",
    "summary": "Master all five Gang of Four creational patterns (Factory Method, Abstract Factory, Builder, Prototype, Singleton), know when simple functions suffice, and understand why Singleton creates hidden global state.",
    "difficulty": "Intermediate",
    "tags": [
      "design-patterns",
      "creational",
      "factory",
      "abstract-factory",
      "builder",
      "prototype",
      "singleton"
    ],
    "courseId": "CRS-11"
  },
  {
    "id": "LES-049",
    "title": "Structural Patterns: Adapter, Decorator, Facade, Proxy and Composite",
    "summary": "Learn all seven GoF structural patterns (Adapter, Bridge, Composite, Decorator, Facade, Flyweight, Proxy) and how to compose wrappers cleanly in real APIs and UI trees.",
    "difficulty": "Intermediate",
    "tags": [
      "design-patterns",
      "structural",
      "adapter",
      "bridge",
      "composite",
      "decorator",
      "facade",
      "flyweight",
      "proxy"
    ],
    "courseId": "CRS-11"
  },
  {
    "id": "LES-050",
    "title": "Behavioral Patterns, State Machines and Common Anti-Patterns",
    "summary": "Master all 10 GoF behavioral patterns, distinguish application patterns (Repository, UoW, Spec, DTO, MVC, MVVM, CQRS, Event Sourcing) from GoF, and eliminate dangerous anti-patterns.",
    "difficulty": "Intermediate",
    "tags": [
      "design-patterns",
      "behavioral",
      "strategy",
      "observer",
      "state-machine",
      "command",
      "repository",
      "cqrs",
      "anti-patterns"
    ],
    "courseId": "CRS-11"
  },
  {
    "id": "LES-051",
    "title": "SDLC, Requirements Engineering, Agile, Scrum and Kanban",
    "summary": "Translate vague product requests into testable functional and measurable non-functional requirements, and pick Scrum vs Kanban based on work predictability.",
    "difficulty": "Beginner",
    "tags": [
      "sdlc",
      "requirements",
      "fr",
      "nfr",
      "agile",
      "scrum",
      "kanban"
    ],
    "courseId": "CRS-12"
  },
  {
    "id": "LES-052",
    "title": "Git Internals, Branching Strategies, Rebasing, PRs and Code Reviews",
    "summary": "Understand Git as a content-addressed commit DAG (blobs, trees, commits), choose merge vs rebase vs revert safely, and write small reviewable pull requests.",
    "difficulty": "Intermediate",
    "tags": [
      "git",
      "dag",
      "merge",
      "rebase",
      "revert",
      "fetch",
      "stash",
      "code-review",
      "trunk-based"
    ],
    "courseId": "CRS-12"
  },
  {
    "id": "LES-053",
    "title": "Unit, Integration, Contract and E2E Testing with TDD",
    "summary": "Balance fast unit tests, DB-backed integration tests, and lean E2E flows without brittle over-mocking or flaky test suites.",
    "difficulty": "Intermediate",
    "tags": [
      "testing",
      "unit-test",
      "integration-test",
      "e2e",
      "tdd",
      "mocking"
    ],
    "courseId": "CRS-12"
  },
  {
    "id": "LES-054",
    "title": "CI/CD Basics, Semantic Versioning, Tech Debt and Maintenance",
    "summary": "Automate lint/type/test/build gates on every PR, communicate API changes clearly via SemVer, and prioritize technical debt by actual delivery drag.",
    "difficulty": "Intermediate",
    "tags": [
      "ci-cd",
      "semver",
      "technical-debt",
      "releases",
      "maintenance"
    ],
    "courseId": "CRS-12"
  },
  {
    "id": "LES-055",
    "title": "Relational Model, Keys, Foreign Keys and Integrity Constraints",
    "summary": "Model business domains cleanly into tables with surrogate/natural keys, foreign keys, UNIQUE, CHECK, and NOT NULL constraints enforced straight inside the database.",
    "difficulty": "Beginner",
    "tags": [
      "sql",
      "relational",
      "primary-key",
      "foreign-key",
      "constraints",
      "schema"
    ],
    "courseId": "CRS-13"
  },
  {
    "id": "LES-056",
    "title": "Normalization (1NF, 2NF, 3NF, BCNF) vs Controlled Denormalization",
    "summary": "Eliminate update, insertion, and deletion anomalies using 1NF to BCNF, and know exactly when intentional denormalization (like cached order totals) pays off.",
    "difficulty": "Intermediate",
    "tags": [
      "normalization",
      "1nf",
      "2nf",
      "3nf",
      "bcnf",
      "denormalization"
    ],
    "courseId": "CRS-13"
  },
  {
    "id": "LES-057",
    "title": "SQL Joins, NULL Three-Valued Logic, Grouping and Subqueries",
    "summary": "Predict exact row counts for INNER/LEFT/CROSS joins, filter aggregates with HAVING vs WHERE, and dodge the infamous `NOT IN (NULL)` silent-empty-result bug.",
    "difficulty": "Beginner",
    "tags": [
      "sql",
      "joins",
      "null",
      "group-by",
      "having",
      "exists",
      "subquery"
    ],
    "courseId": "CRS-13"
  },
  {
    "id": "LES-058",
    "title": "CTEs, Recursive Queries and Window Functions",
    "summary": "Write crisp single-pass rankings, Top-N-per-group, running totals, and tree/org-chart traversals using CTEs and window functions.",
    "difficulty": "Intermediate",
    "tags": [
      "sql",
      "cte",
      "recursive-cte",
      "window-functions",
      "row-number",
      "rank"
    ],
    "courseId": "CRS-13"
  },
  {
    "id": "LES-059",
    "title": "How a Relational Database Executes a SQL Query and Uses Buffer Pools",
    "summary": "Trace a SQL query from parser and cost-based optimizer to physical join operators and buffer-pool pages, comparing PostgreSQL shared_buffers and MySQL InnoDB buffer pool honestly.",
    "difficulty": "Intermediate",
    "tags": [
      "postgresql",
      "mysql",
      "innodb",
      "query-planner",
      "buffer-pool",
      "explain",
      "sql-execution"
    ],
    "courseId": "CRS-14"
  },
  {
    "id": "LES-060",
    "title": "How B-Tree and B+Tree Indexes Reduce Disk Reads",
    "summary": "Learn how high-fanout B+Trees keep lookup hops shallow, master composite leftmost-prefix rules, covering/partial/expression indexes, and pick between B-Tree, Hash, GIN, GiST, and BRIN.",
    "difficulty": "Intermediate",
    "tags": [
      "btree",
      "bplus-tree",
      "indexes",
      "covering-index",
      "composite-index",
      "gin",
      "gist",
      "brin"
    ],
    "courseId": "CRS-14"
  },
  {
    "id": "LES-061",
    "title": "LSM Trees, SSTables, Memtables, Compaction and Write-Ahead Logging",
    "summary": "Understand how append-only storage engines (RocksDB, Cassandra, LevelDB) turn random writes into sequential disk flushes using WAL, Memtables, SSTables, Bloom filters, and compaction.",
    "difficulty": "Advanced",
    "tags": [
      "lsm-tree",
      "sstable",
      "memtable",
      "wal",
      "compaction",
      "bloom-filter",
      "storage-engine"
    ],
    "courseId": "CRS-14"
  },
  {
    "id": "LES-062",
    "title": "ACID Transactions, Locks, MVCC and Isolation Anomalies",
    "summary": "Master ACID, snapshot MVCC visibility (PostgreSQL xmin/xmax/VACUUM vs MySQL InnoDB undo logs/gap locks), every concurrency anomaly including write skew, deadlocks, and ARIES crash recovery.",
    "difficulty": "Advanced",
    "tags": [
      "acid",
      "mvcc",
      "isolation-levels",
      "write-skew",
      "vacuum",
      "locks",
      "deadlocks",
      "recovery"
    ],
    "courseId": "CRS-14"
  },
  {
    "id": "LES-063",
    "title": "Connection Pooling, Read Replicas, Partitioning and Sharding",
    "summary": "Scale relational databases step by step (indexes -> caching -> pooling -> vertical -> read replicas -> partitioning -> sharding) and design tested backups, PITR, RPO/RTO, and zero-downtime migrations.",
    "difficulty": "Advanced",
    "tags": [
      "connection-pooling",
      "pgbouncer",
      "read-replicas",
      "partitioning",
      "sharding",
      "backup",
      "pitr",
      "rpo-rto"
    ],
    "courseId": "CRS-14"
  },
  {
    "id": "LES-064",
    "title": "Database Security, Least Privilege, Encryption and Audit Trails",
    "summary": "Harden databases in production: parameterized queries against SQL injection, least-privilege roles, Row-Level Security (RLS), TLS + encryption at rest, PII masking, secret rotation, and tamper-evident audits.",
    "difficulty": "Intermediate",
    "tags": [
      "database-security",
      "sql-injection",
      "least-privilege",
      "rls",
      "encryption",
      "tls",
      "audit-logging"
    ],
    "courseId": "CRS-14"
  },
  {
    "id": "LES-065",
    "title": "Key-Value, Document and Wide-Column Stores (Redis, MongoDB, Cassandra)",
    "summary": "Model data correctly across key-value (Redis), document (MongoDB), and wide-column/partitioned stores (Cassandra, DynamoDB) without repeating relational anti-patterns or assuming all NoSQL shares identical consistency.",
    "difficulty": "Intermediate",
    "tags": [
      "nosql",
      "redis",
      "mongodb",
      "cassandra",
      "dynamodb",
      "key-value",
      "document",
      "wide-column"
    ],
    "courseId": "CRS-15"
  },
  {
    "id": "LES-066",
    "title": "Graph, Time-Series, Object Storage and Distributed SQL (NewSQL)",
    "summary": "Differentiate graph DBs (Neo4j), time-series downsampling, search engines (Elasticsearch/OpenSearch), columnar OLAP (ClickHouse), vector search (HNSW/IVF/pgvector), object storage, and NewSQL.",
    "difficulty": "Intermediate",
    "tags": [
      "neo4j",
      "graph-db",
      "time-series",
      "clickhouse",
      "elasticsearch",
      "vector-db",
      "hnsw",
      "newsql"
    ],
    "courseId": "CRS-15"
  },
  {
    "id": "LES-067",
    "title": "OSI Model, TCP/IP Stack, MAC Addresses, ARP and Switching",
    "summary": "Map HTTP, TLS, TCP, IP, and Ethernet cleanly onto real network layers, trace encapsulation headers, and explain how ARP finds local MAC addresses.",
    "difficulty": "Beginner",
    "tags": [
      "osi",
      "tcp-ip",
      "mac",
      "arp",
      "mtu",
      "switching"
    ],
    "courseId": "CRS-16"
  },
  {
    "id": "LES-068",
    "title": "IPv4/IPv6, CIDR Subnetting, DHCP, NAT, Routing and Firewalls",
    "summary": "Compute IPv4 CIDR subnet sizes and ranges cleanly, understand DHCP leases and NAT translation, and isolate private databases behind stateful firewalls.",
    "difficulty": "Intermediate",
    "tags": [
      "ipv4",
      "ipv6",
      "cidr",
      "subnetting",
      "dhcp",
      "nat",
      "firewall"
    ],
    "courseId": "CRS-16"
  },
  {
    "id": "LES-069",
    "title": "How DNS Resolves a Domain Name (Recursive, Authoritative, TTL)",
    "summary": "Trace a domain lookup from browser cache through recursive resolver, root, TLD, and authoritative nameservers, including A/AAAA/CNAME/MX records and TTL failover trade-offs.",
    "difficulty": "Intermediate",
    "tags": [
      "dns",
      "recursive",
      "authoritative",
      "ttl",
      "cname",
      "anycast"
    ],
    "courseId": "CRS-16"
  },
  {
    "id": "LES-070",
    "title": "TCP Connection Establishment, Reliability, Flow and Congestion Control",
    "summary": "Walk through the 3-way handshake, sequence/ACK retransmission, flow control (rwnd) vs congestion control (cwnd), head-of-line blocking, and TIME_WAIT.",
    "difficulty": "Intermediate",
    "tags": [
      "tcp",
      "handshake",
      "time-wait",
      "flow-control",
      "congestion-control",
      "hol"
    ],
    "courseId": "CRS-16"
  },
  {
    "id": "LES-071",
    "title": "UDP, QUIC Basics and Network Socket Programming",
    "summary": "Compare connectionless UDP and modern encrypted QUIC against TCP, and trace how non-blocking epoll/kqueue sockets let one server hold 100,000 idle connections.",
    "difficulty": "Intermediate",
    "tags": [
      "udp",
      "quic",
      "sockets",
      "epoll",
      "c10k",
      "non-blocking-io"
    ],
    "courseId": "CRS-16"
  },
  {
    "id": "LES-072",
    "title": "TLS 1.3 Handshake, Certificates and HTTP/1.1 vs HTTP/2 vs HTTP/3",
    "summary": "Trace TLS 1.3 1-RTT asymmetric key exchange to symmetric AEAD encryption, verify X.509 certificate chains, and compare HTTP/1.1, HTTP/2, and HTTP/3 multiplexing.",
    "difficulty": "Intermediate",
    "tags": [
      "tls",
      "https",
      "http2",
      "http3",
      "certificates",
      "sni"
    ],
    "courseId": "CRS-17"
  },
  {
    "id": "LES-073",
    "title": "Long Polling, Server-Sent Events (SSE) and WebSockets",
    "summary": "Pick the simplest real-time transport that fits: short polling, long polling, Server-Sent Events (SSE), or bidirectional WebSockets, with heartbeat and reconnect rules.",
    "difficulty": "Intermediate",
    "tags": [
      "websockets",
      "sse",
      "long-polling",
      "real-time",
      "streaming"
    ],
    "courseId": "CRS-17"
  },
  {
    "id": "LES-074",
    "title": "Proxies, Reverse Proxies, L4 vs L7 Load Balancing and Health Checks",
    "summary": "Distinguish forward vs reverse proxies, choose L4 packet routing vs L7 HTTP-aware balancing, pick Least Connections over Round Robin under skewed latency, and drain safely.",
    "difficulty": "Intermediate",
    "tags": [
      "proxy",
      "reverse-proxy",
      "load-balancer",
      "l4",
      "l7",
      "health-check"
    ],
    "courseId": "CRS-17"
  },
  {
    "id": "LES-075",
    "title": "CDNs, Edge Caching, Packet Loss and Network Troubleshooting",
    "summary": "Cut global TTFB dramatically with CDN Points of Presence and safe Cache-Control headers, protect origins with origin shields, and isolate hops with ping, mtr, and traceroute.",
    "difficulty": "Intermediate",
    "tags": [
      "cdn",
      "edge-caching",
      "cache-control",
      "etag",
      "traceroute",
      "mtr"
    ],
    "courseId": "CRS-17"
  },
  {
    "id": "LES-076",
    "title": "Browser Rendering Pipeline: DOM, CSSOM, Layout, Paint and Compositing",
    "summary": "Follow the flagship end-to-end journey of what really happens when you open a website, from URL parsing, DNS, TCP/QUIC, TLS 1.3, CDN, and backend queries to DOM, CSSOM, Layout, Paint, and GPU compositing.",
    "difficulty": "Intermediate",
    "tags": [
      "browser-rendering",
      "dom",
      "cssom",
      "layout",
      "paint",
      "compositing",
      "end-to-end-url"
    ],
    "courseId": "CRS-18"
  },
  {
    "id": "LES-077",
    "title": "JavaScript Event Loop, Microtasks, Cookies, Storage and CORS",
    "summary": "Master call stack vs microtask vs macrotask queues, compare Cookie/localStorage/sessionStorage/IndexedDB security trade-offs, and understand Same-Origin Policy and CORS accurately.",
    "difficulty": "Intermediate",
    "tags": [
      "event-loop",
      "microtasks",
      "cookies",
      "localstorage",
      "indexeddb",
      "cors",
      "sop",
      "web-workers"
    ],
    "courseId": "CRS-18"
  },
  {
    "id": "LES-078",
    "title": "CSR, SSR, SSG, Web Performance and Frontend Security Basics",
    "summary": "Choose honestly among MPA, SPA/CSR, SSR, SSG, ISR, Streaming SSR, and BFF, measure Core Web Vitals (LCP, INP, CLS), and enforce Content Security Policy (CSP) defenses.",
    "difficulty": "Intermediate",
    "tags": [
      "csr",
      "ssr",
      "ssg",
      "isr",
      "hydration",
      "core-web-vitals",
      "csp",
      "web-architecture"
    ],
    "courseId": "CRS-18"
  },
  {
    "id": "LES-079",
    "title": "Application Server Request Lifecycle, Routing, Middleware and Errors",
    "summary": "Follow a request through reverse proxy, router, middleware, auth, validation, service, repository, and response handling, compare major backend ecosystems, and implement graceful shutdown cleanly.",
    "difficulty": "Intermediate",
    "tags": [
      "backend",
      "middleware",
      "request-lifecycle",
      "frameworks",
      "graceful-shutdown",
      "health-checks"
    ],
    "courseId": "CRS-19"
  },
  {
    "id": "LES-080",
    "title": "Caching Strategies, Eviction Policies and Preventing Stampedes",
    "summary": "Combine HTTP caching (Cache-Control, ETag, 304, Vary) with backend caching (cache-aside, write-through, write-behind), TTL jitter, negative caching, and singleflight stampede prevention.",
    "difficulty": "Intermediate",
    "tags": [
      "caching",
      "http-cache",
      "etag",
      "cache-control",
      "stampede",
      "singleflight",
      "cache-aside"
    ],
    "courseId": "CRS-19"
  },
  {
    "id": "LES-081",
    "title": "Background Jobs, Cron Schedules, Presigned Uploads and Backend Testing",
    "summary": "Handle large file uploads securely (magic-byte checks, size caps, safe filenames, presigned object-storage URLs, Range downloads) and offload slow tasks to durable background jobs.",
    "difficulty": "Intermediate",
    "tags": [
      "file-uploads",
      "presigned-urls",
      "background-jobs",
      "range-requests",
      "backend-testing"
    ],
    "courseId": "CRS-19"
  },
  {
    "id": "LES-082",
    "title": "Sessions, JWTs, Refresh Token Rotation and Authorization (RBAC/ABAC)",
    "summary": "Separate Authentication from Authorization, hash passwords safely (Argon2id/scrypt), compare server sessions vs signed JWTs honestly, implement refresh-token reuse detection, and design RBAC/ABAC/ReBAC checks.",
    "difficulty": "Intermediate",
    "tags": [
      "auth",
      "sessions",
      "jwt",
      "refresh-rotation",
      "rbac",
      "abac",
      "password-hashing"
    ],
    "courseId": "CRS-19"
  },
  {
    "id": "LES-083",
    "title": "OAuth 2.0 Authorization Code + PKCE and OpenID Connect (OIDC)",
    "summary": "Master delegated authorization (OAuth 2.0) and federated login (OIDC): Authorization Code + PKCE, state/nonce CSRF guards, ID vs Access tokens, JWKS verification, Client Credentials, and Device flow.",
    "difficulty": "Advanced",
    "tags": [
      "oauth2",
      "pkce",
      "oidc",
      "jwks",
      "id-token",
      "access-token",
      "sso"
    ],
    "courseId": "CRS-19"
  },
  {
    "id": "LES-084",
    "title": "REST API Design, Versioning, Cursor Pagination and OpenAPI Specs",
    "summary": "Design stable, predictable RESTful HTTP APIs: safe vs idempotent methods, accurate status codes, RFC 9457 error shapes, keyset/cursor pagination beating OFFSET, versioning, deprecation, and OpenAPI specs.",
    "difficulty": "Intermediate",
    "tags": [
      "rest",
      "api-design",
      "cursor-pagination",
      "openapi",
      "versioning",
      "status-codes",
      "rfc9457"
    ],
    "courseId": "CRS-20"
  },
  {
    "id": "LES-085",
    "title": "GraphQL, gRPC/Protobuf and Choosing Between API Protocols",
    "summary": "Compare REST, GraphQL (DataLoader N+1 fix, query depth/cost limits), gRPC/Protobuf (unary + streaming + deadlines + wire compatibility), JSON-RPC, and SOAP honestly.",
    "difficulty": "Intermediate",
    "tags": [
      "graphql",
      "grpc",
      "protobuf",
      "dataloader",
      "n-plus-1",
      "api-protocols",
      "asyncapi"
    ],
    "courseId": "CRS-20"
  },
  {
    "id": "LES-086",
    "title": "Idempotency Keys, Rate Limiting Algorithms and Signed Webhooks",
    "summary": "Secure outgoing and incoming webhooks with HMAC-SHA256 signatures, timestamp replay windows, constant-time comparison, idempotent deduplication, and accurate rate-limiting headers.",
    "difficulty": "Intermediate",
    "tags": [
      "webhooks",
      "hmac",
      "replay-protection",
      "idempotency",
      "rate-limiting"
    ],
    "courseId": "CRS-20"
  },
  {
    "id": "LES-087",
    "title": "Fallacies of Distributed Computing, Partial Failures and Timeouts",
    "summary": "Handle unreliable networks honestly: partial failures, ambiguous timeouts, bounded retries with exponential backoff + jitter, and mandatory idempotency keys.",
    "difficulty": "Intermediate",
    "tags": [
      "distributed-systems",
      "partial-failure",
      "timeouts",
      "retries",
      "backoff",
      "jitter",
      "idempotency"
    ],
    "courseId": "CRS-21"
  },
  {
    "id": "LES-088",
    "title": "Leader-Follower, Multi-Leader and Leaderless Replication with Quorums",
    "summary": "Compare single-leader (sync/semi-sync/async), multi-leader, and Dynamo-style leaderless replication (W + R > N), replication lag anomalies, read-your-writes, failover, and split-brain.",
    "difficulty": "Advanced",
    "tags": [
      "replication",
      "leader-follower",
      "multi-leader",
      "leaderless",
      "quorum",
      "sloppy-quorum",
      "split-brain"
    ],
    "courseId": "CRS-21"
  },
  {
    "id": "LES-089",
    "title": "Consistency Models, CAP Theorem and PACELC Trade-Offs",
    "summary": "Move beyond simplistic \"pick 2 of 3\" CAP myths: distinguish linearizability, sequential, causal, and eventual consistency, and reason accurately with PACELC during normal healthy operation.",
    "difficulty": "Advanced",
    "tags": [
      "cap-theorem",
      "pacelc",
      "linearizability",
      "eventual-consistency",
      "causal-consistency"
    ],
    "courseId": "CRS-21"
  },
  {
    "id": "LES-090",
    "title": "Consistent Hashing, Partition Rebalancing and Virtual Nodes",
    "summary": "Replace naive hash(key) % N reshuffling with consistent hashing rings and virtual nodes (vnodes) so adding or losing a shard moves only ~K/N keys smoothly.",
    "difficulty": "Advanced",
    "tags": [
      "consistent-hashing",
      "virtual-nodes",
      "rebalancing",
      "partitioning",
      "hot-keys"
    ],
    "courseId": "CRS-21"
  },
  {
    "id": "LES-091",
    "title": "Physical Clock Skew, Lamport Timestamps, Vector Clocks and HLC",
    "summary": "Never trust raw wall clocks for distributed ordering: understand NTP drift/jumps, monotonic clocks, Lamport logical clocks, Vector Clocks for concurrency detection, and Hybrid Logical Clocks (HLC).",
    "difficulty": "Advanced",
    "tags": [
      "clocks",
      "ntp",
      "lamport",
      "vector-clocks",
      "hlc",
      "causal-ordering"
    ],
    "courseId": "CRS-22"
  },
  {
    "id": "LES-092",
    "title": "Consensus with Raft, Paxos Intuition, Leader Election and Split-Brain",
    "summary": "Understand how Raft (and Paxos intuition) keeps a replicated log strictly consistent across node crashes and partitions using terms, majority votes, randomized election timeouts, and log matching.",
    "difficulty": "Expert",
    "tags": [
      "raft",
      "paxos",
      "consensus",
      "leader-election",
      "split-brain",
      "quorum",
      "replicated-log"
    ],
    "courseId": "CRS-22"
  },
  {
    "id": "LES-093",
    "title": "Distributed Locks, Leases, Gossip Protocols and Service Discovery",
    "summary": "Spot why naive TTL locks fail under GC pauses, protect storage writes with monotonically increasing fencing tokens, and use gossip protocols cleanly for membership discovery.",
    "difficulty": "Advanced",
    "tags": [
      "distributed-locks",
      "fencing-tokens",
      "leases",
      "gossip",
      "service-discovery",
      "redlock"
    ],
    "courseId": "CRS-22"
  },
  {
    "id": "LES-094",
    "title": "Two-Phase Commit (2PC), Sagas, Outbox Pattern, CQRS and Event Sourcing",
    "summary": "Coordinate writes across databases and message brokers safely: compare blocking 2PC, compensating Sagas, Transactional Outbox + CDC (Debezium), CQRS, and Event Sourcing honestly.",
    "difficulty": "Expert",
    "tags": [
      "2pc",
      "saga",
      "outbox",
      "cdc",
      "cqrs",
      "event-sourcing",
      "distributed-transactions"
    ],
    "courseId": "CRS-22"
  },
  {
    "id": "LES-095",
    "title": "Backpressure, Load Shedding, Circuit Breakers and Bulkheads",
    "summary": "Stop cascading failures when databases slow down: bounded queues + backpressure, priority load shedding, Closed/Open/Half-Open circuit breakers, and connection-pool bulkheads.",
    "difficulty": "Advanced",
    "tags": [
      "backpressure",
      "load-shedding",
      "circuit-breaker",
      "bulkhead",
      "resilience",
      "overload"
    ],
    "courseId": "CRS-22"
  },
  {
    "id": "LES-096",
    "title": "Scoping Functional, Non-Functional Requirements and Constraints",
    "summary": "Separate scalability from performance, availability, and reliability; classify read-heavy, write-heavy, burst, and sustained workloads; and turn vague product briefs into stateless horizontal designs.",
    "difficulty": "Intermediate",
    "tags": [
      "scalability",
      "stateless",
      "stateful",
      "bottlenecks",
      "requirements",
      "hld"
    ],
    "courseId": "CRS-23"
  },
  {
    "id": "LES-097",
    "title": "Back-of-the-Envelope Traffic, Storage, Cache and Bandwidth Estimation",
    "summary": "Compute explicit traffic, storage, RAM cache, bandwidth, Little Law concurrency (L = lambda * W), Amdahl Law speedup, and parallel fan-out tail latency without inventing fake benchmarks.",
    "difficulty": "Intermediate",
    "tags": [
      "capacity-planning",
      "littles-law",
      "amdahls-law",
      "tail-latency",
      "percentiles",
      "estimation"
    ],
    "courseId": "CRS-23"
  },
  {
    "id": "LES-098",
    "title": "Service Boundaries, Data Flow Paths, Bottlenecks and Trade-Offs",
    "summary": "Trace the full 14-hop high-traffic request path, evolve architectures from 1 box to global edge, master Redis data structures/Cluster/Sentinel, Power-of-Two-Choices load balancing, CDN origin shields, hot keys, and XFetch probabilistic early cache refresh.",
    "difficulty": "Advanced",
    "tags": [
      "redis",
      "cdn",
      "load-balancing",
      "p2c",
      "stampede",
      "xfetch",
      "hot-keys",
      "evolution"
    ],
    "courseId": "CRS-23"
  },
  {
    "id": "LES-099",
    "title": "UML Class Diagrams, Sequence Diagrams, Interfaces and State Machines",
    "summary": "Model domain entities, object relationships, call sequences, and state transitions clearly before writing code, using Banking, Library, E-Commerce Cart, and Notification examples.",
    "difficulty": "Intermediate",
    "tags": [
      "uml",
      "class-diagram",
      "sequence-diagram",
      "state-machine",
      "interfaces",
      "lld",
      "debugging"
    ],
    "courseId": "CRS-24"
  },
  {
    "id": "LES-100",
    "title": "LLD Walkthrough: Parking Lot, Elevator Scheduler and LRU/TTL Cache",
    "summary": "Design three classic object-oriented systems cleanly: extensible Parking Lot fee/spot allocation, starvation-free Elevator scheduling, and O(1) LRU + TTL Cache.",
    "difficulty": "Intermediate",
    "tags": [
      "lld",
      "parking-lot",
      "elevator",
      "lru-cache",
      "ttl",
      "strategy",
      "data-structures"
    ],
    "courseId": "CRS-24"
  },
  {
    "id": "LES-101",
    "title": "LLD Walkthrough: Rate Limiter, Logger, Splitwise and Booking Engine",
    "summary": "Design four production-grade LLD components: injectable-clock Token Bucket Rate Limiter, async-safe Logger with sinks, Splitwise net-balance settler, and race-safe Ticket Booking Engine.",
    "difficulty": "Advanced",
    "tags": [
      "lld",
      "rate-limiter",
      "logger",
      "splitwise",
      "booking-engine",
      "token-bucket",
      "concurrency"
    ],
    "courseId": "CRS-24"
  },
  {
    "id": "LES-102",
    "title": "Cloud Service Models (IaaS, PaaS, SaaS), Regions, AZs and Compute",
    "summary": "Separate IaaS, PaaS, and SaaS shared responsibility clearly, design across Availability Zones (AZs) inside a Region, and choose honestly among VMs, containers, and serverless compute.",
    "difficulty": "Beginner",
    "tags": [
      "cloud",
      "iaas",
      "paas",
      "saas",
      "regions",
      "az",
      "serverless",
      "compute"
    ],
    "courseId": "CRS-25"
  },
  {
    "id": "LES-103",
    "title": "Cloud Networking (VPC, Subnets, IAM), Storage and Managed Databases",
    "summary": "Design isolated cloud networks with public vs private subnets, NAT gateways, security groups, least-privilege IAM roles, and match block vs file vs object storage cleanly.",
    "difficulty": "Intermediate",
    "tags": [
      "vpc",
      "subnets",
      "iam",
      "nat-gateway",
      "security-groups",
      "object-storage",
      "cloud-networking"
    ],
    "courseId": "CRS-25"
  },
  {
    "id": "LES-104",
    "title": "Auto Scaling, Cost Management (FinOps) and Multi-Region DR Strategies",
    "summary": "Tune reactive vs predictive auto scaling safely, control cloud spend (FinOps), and compare Backup/Restore, Pilot Light, Warm Standby, and Active-Active multi-region architectures honestly.",
    "difficulty": "Advanced",
    "tags": [
      "auto-scaling",
      "finops",
      "multi-region",
      "active-passive",
      "active-active",
      "dr",
      "data-residency"
    ],
    "courseId": "CRS-25"
  },
  {
    "id": "LES-105",
    "title": "Docker Images, Layers, Multi-Stage Builds and Container Networking",
    "summary": "Optimize Dockerfile layer caching, cut image size and attack surface using multi-stage non-root builds, avoid leaking secrets into immutable layers, and compare bridge, host, and overlay container networking.",
    "difficulty": "Intermediate",
    "tags": [
      "docker",
      "containers",
      "multi-stage",
      "layers",
      "networking"
    ],
    "courseId": "CRS-26"
  },
  {
    "id": "LES-106",
    "title": "Kubernetes Control Plane, Worker Nodes, Pods and Scheduling",
    "summary": "Trace how Kubernetes reconciles desired state using kube-apiserver, Raft-backed etcd, scheduler, controller-manager, kubelet, and kube-proxy, and tune CPU/memory requests vs limits across EKS, AKS, and GKE.",
    "difficulty": "Intermediate",
    "tags": [
      "kubernetes",
      "control-plane",
      "pods",
      "etcd",
      "scheduling"
    ],
    "courseId": "CRS-26"
  },
  {
    "id": "LES-107",
    "title": "Deployments, Services, Ingress, ConfigMaps, Secrets, Probes and Helm",
    "summary": "Route traffic cleanly with ClusterIP, NodePort, LoadBalancer, and Ingress; manage config vs secrets safely; prevent fleet-wide restarts by separating startup, readiness, and liveness probes; and package releases with Helm.",
    "difficulty": "Intermediate",
    "tags": [
      "kubernetes",
      "services",
      "ingress",
      "probes",
      "helm"
    ],
    "courseId": "CRS-26"
  },
  {
    "id": "LES-108",
    "title": "Infrastructure as Code (Terraform), State Locking and GitOps",
    "summary": "Manage cloud infrastructure declaratively using Terraform modules, remote encrypted state backends, state locking, drift detection, native alternatives (CloudFormation/CDK/Bicep), and pull-based GitOps loops (ArgoCD/Flux).",
    "difficulty": "Intermediate",
    "tags": [
      "terraform",
      "iac",
      "state-locking",
      "drift",
      "gitops"
    ],
    "courseId": "CRS-27"
  },
  {
    "id": "LES-109",
    "title": "Rolling, Blue-Green, Canary Deployments and Platform Engineering",
    "summary": "Match rolling, blue-green, canary, and feature-flag rollouts to blast radius and rollback speed; execute zero-downtime expand-and-contract database migrations; and design golden-path internal developer platforms (IDPs).",
    "difficulty": "Advanced",
    "tags": [
      "deployments",
      "canary",
      "blue-green",
      "migrations",
      "platform-engineering"
    ],
    "courseId": "CRS-27"
  },
  {
    "id": "LES-110",
    "title": "SLIs, SLOs, SLAs, Error Budgets and Availability Calculations",
    "summary": "Turn vague \"stay up!\" slogans into measurable SLIs, realistic SLO targets, contractual SLAs, availability-nines downtime budgets, and error-budget release policies.",
    "difficulty": "Intermediate",
    "tags": [
      "sli",
      "slo",
      "sla",
      "error-budget",
      "availability",
      "sre"
    ],
    "courseId": "CRS-28"
  },
  {
    "id": "LES-111",
    "title": "Metrics, Structured Logs, Distributed Tracing and Smart Alerting",
    "summary": "Combine metrics (RED/USE), structured JSON logs, distributed tracing (OpenTelemetry), flame graphs, CPU/heap profiling, and safe load/stress/spike/soak testing (k6/wrk/autocannon/Locust).",
    "difficulty": "Intermediate",
    "tags": [
      "observability",
      "metrics",
      "logs",
      "tracing",
      "flame-graphs",
      "profiling",
      "load-testing"
    ],
    "courseId": "CRS-28"
  },
  {
    "id": "LES-112",
    "title": "Incident Management, Root Cause Analysis and Blameless Postmortems",
    "summary": "Coordinate calm incident response (mitigate first, debug second!), separate contributing causes from single-cause blame, and track concrete preventive actions inside blameless postmortems.",
    "difficulty": "Intermediate",
    "tags": [
      "incident-management",
      "postmortem",
      "rca",
      "mttr",
      "on-call"
    ],
    "courseId": "CRS-28"
  },
  {
    "id": "LES-113",
    "title": "Disaster Recovery Drills and Chaos Engineering Experiments",
    "summary": "Verify backups, failover, timeouts, and circuit breakers BEFORE real outages strike using controlled DR drills, steady-state hypotheses, small blast-radius chaos experiments, and instant abort switches.",
    "difficulty": "Advanced",
    "tags": [
      "chaos-engineering",
      "dr-drills",
      "game-day",
      "resilience",
      "restore-testing"
    ],
    "courseId": "CRS-28"
  },
  {
    "id": "LES-114",
    "title": "CIA Triad, STRIDE Threat Modeling and Trust Boundaries",
    "summary": "Identify real security risks before writing code using Confidentiality/Integrity/Availability, explicit trust boundaries, and the STRIDE checklist.",
    "difficulty": "Intermediate",
    "tags": [
      "threat-modeling",
      "cia-triad",
      "stride",
      "trust-boundaries",
      "security"
    ],
    "courseId": "CRS-29"
  },
  {
    "id": "LES-115",
    "title": "Hashing, Salted Passwords, Encryption, Signatures and PKI",
    "summary": "Distinguish Encoding vs Hashing vs Encryption vs Digital Signatures cleanly, verify authenticated AES-256-GCM encryption, and understand Certificates, CAs, PKI, and mTLS.",
    "difficulty": "Intermediate",
    "tags": [
      "cryptography",
      "hashing",
      "encryption",
      "aes-gcm",
      "signatures",
      "pki",
      "tls"
    ],
    "courseId": "CRS-29"
  },
  {
    "id": "LES-116",
    "title": "Defending Against SQL Injection, XSS, CSRF, SSRF and Access Flaws",
    "summary": "Understand and neutralize top OWASP web risks with safe authorized examples: SQLi, XSS (context-aware output encoding + CSP), CSRF, SSRF (private IP blocklists!), command injection, path traversal, and access control flaws.",
    "difficulty": "Intermediate",
    "tags": [
      "owasp",
      "xss",
      "csrf",
      "ssrf",
      "sqli",
      "command-injection",
      "deserialization"
    ],
    "courseId": "CRS-29"
  },
  {
    "id": "LES-117",
    "title": "Secrets Management, Network Security, Zero Trust and mTLS",
    "summary": "Replace static credentials with short-lived workload identities, dynamic KMS/Secrets Manager rotation, default-deny Kubernetes NetworkPolicies, and mutual TLS (mTLS) inside zero-trust cloud architectures.",
    "difficulty": "Advanced",
    "tags": [
      "zero-trust",
      "mtls",
      "secrets",
      "network-policy",
      "workload-identity"
    ],
    "courseId": "CRS-30"
  },
  {
    "id": "LES-118",
    "title": "Container Security, Supply Chain Security (SBOM), SAST/DAST and CVEs",
    "summary": "Harden runtime containers (read-only rootfs, dropped capabilities, seccomp), secure CI supply chains with lockfiles, SBOMs, and artifact signing, combine SAST/DAST/SCA scanning, and triage CVEs by real reachability.",
    "difficulty": "Advanced",
    "tags": [
      "supply-chain",
      "sbom",
      "sast",
      "dast",
      "cve",
      "hardening"
    ],
    "courseId": "CRS-30"
  },
  {
    "id": "LES-119",
    "title": "Queues vs Pub/Sub vs Event Logs (RabbitMQ vs Kafka Internals)",
    "summary": "Compare destructive task queues (RabbitMQ), push-based pub/sub routing, and durable append-only event logs (Kafka). Understand partitions, offsets, consumer groups, ISR replication, KRaft vs ZooKeeper, and cloud messaging options.",
    "difficulty": "Intermediate",
    "tags": [
      "kafka",
      "rabbitmq",
      "message-queues",
      "pub-sub",
      "partitions",
      "kraft"
    ],
    "courseId": "CRS-31"
  },
  {
    "id": "LES-120",
    "title": "At-Most-Once, At-Least-Once, Effectively-Once, Ordering and DLQs",
    "summary": "Trace offset commit timing before vs after processing, handle duplicate deliveries with durable idempotency keys, understand exactly-once boundaries, and isolate poison messages using retry topics and Dead-Letter Queues (DLQs).",
    "difficulty": "Advanced",
    "tags": [
      "delivery-guarantees",
      "idempotency",
      "dlq",
      "poison-pill",
      "offset-commit"
    ],
    "courseId": "CRS-31"
  },
  {
    "id": "LES-121",
    "title": "Schema Evolution, Retention, Compaction and Stream Processing Intro",
    "summary": "Prevent breaking deploys across teams with backward/forward/full schema compatibility, contrast time retention vs key log compaction, and introduce event time vs processing time, tumbling/sliding/session windows, watermarks, and Kafka Streams.",
    "difficulty": "Advanced",
    "tags": [
      "schema-registry",
      "avro",
      "log-compaction",
      "kafka-streams",
      "watermarks",
      "windowing"
    ],
    "courseId": "CRS-31"
  },
  {
    "id": "LES-122",
    "title": "OLTP vs OLAP, Columnar Storage (Parquet) and Star Schema Modeling",
    "summary": "Compare row-oriented transactional stores against columnar analytical formats (Parquet/ORC) with zone-map pruning, dictionary/RLE encoding, and dimensional star schemas.",
    "difficulty": "Intermediate",
    "tags": [
      "olap",
      "oltp",
      "parquet",
      "columnar",
      "star-schema",
      "data-modeling"
    ],
    "courseId": "CRS-32"
  },
  {
    "id": "LES-123",
    "title": "ETL vs ELT, Warehouses, Data Lakes, Lakehouses and Quality Checks",
    "summary": "Contrast ETL vs ELT pipelines, raw object lakes vs warehouses vs ACID open table formats (Apache Iceberg v3, Delta Lake 4.0, Apache Hudi 1.0), idempotent partition overwrites, lineage, and data quality gates.",
    "difficulty": "Advanced",
    "tags": [
      "etl",
      "elt",
      "lakehouse",
      "iceberg",
      "delta-lake",
      "hudi",
      "data-quality"
    ],
    "courseId": "CRS-32"
  },
  {
    "id": "LES-124",
    "title": "Inverted Indexes, Tokenization, BM25 Ranking and Search Sharding",
    "summary": "Trace how text documents pass through analyzers into inverted index postings lists, how TF-IDF and BM25 rank relevance, why Elasticsearch/OpenSearch rely on immutable Apache Lucene segments, and how scatter-gather sharding scales queries.",
    "difficulty": "Advanced",
    "tags": [
      "search",
      "inverted-index",
      "tokenization",
      "bm25",
      "lucene",
      "elasticsearch",
      "opensearch",
      "scatter-gather"
    ],
    "courseId": "CRS-33"
  },
  {
    "id": "LES-125",
    "title": "Geospatial Indexing: Geohash, Quadtrees, R-Trees and H3 Grids",
    "summary": "Understand why plain SQL latitude/longitude range scans stall, how Geohash, Quadtrees, R-Trees (GiST), Google S2, and Uber H3 index 2D/spherical coordinates, and how neighbor-cell checks prevent boundary-edge misses.",
    "difficulty": "Advanced",
    "tags": [
      "geospatial",
      "geohash",
      "quadtree",
      "rtree",
      "h3",
      "s2",
      "postgis",
      "haversine"
    ],
    "courseId": "CRS-33"
  },
  {
    "id": "LES-126",
    "title": "Supervised/Unsupervised ML, Training, Evaluation and Overfitting",
    "summary": "Learn how models fit patterns by minimizing loss via gradient descent, separate train/validation/test splits without leakage, diagnose bias-variance overfitting, and pick precision, recall, or F1 over misleading accuracy.",
    "difficulty": "Beginner",
    "tags": [
      "machine-learning",
      "supervised",
      "unsupervised",
      "overfitting",
      "precision",
      "recall",
      "data-leakage"
    ],
    "courseId": "CRS-34"
  },
  {
    "id": "LES-127",
    "title": "Neural Networks, Transformers, Tokenization, Attention and Context Windows",
    "summary": "Trace how text becomes subword BPE token IDs, vector embeddings, and contextualized self-attention representations enabling autoregressive next-token prediction across bounded context windows.",
    "difficulty": "Intermediate",
    "tags": [
      "transformers",
      "attention",
      "tokenization",
      "bpe",
      "embeddings",
      "llm",
      "context-window"
    ],
    "courseId": "CRS-34"
  },
  {
    "id": "LES-128",
    "title": "GPU Serving, KV Cache, Continuous Batching, Quantization and Routing",
    "summary": "Separate compute-bound prefill (TTFT) from memory-bandwidth-bound decode (TPOT), calculate VRAM for model weights plus KV cache, and optimize serving via PagedAttention, continuous batching, quantization, and tiered model routing.",
    "difficulty": "Advanced",
    "tags": [
      "vllm",
      "kv-cache",
      "quantization",
      "ttft",
      "tpot",
      "gpu",
      "continuous-batching"
    ],
    "courseId": "CRS-35"
  },
  {
    "id": "LES-129",
    "title": "Embeddings, Vector Databases (HNSW/IVF) and Hybrid RAG Architecture",
    "summary": "Combine structure-aware chunking, mandatory tenant ACL pre-filtering, parallel BM25 + dense HNSW vector retrieval, Reciprocal Rank Fusion (RRF), and cross-encoder reranking with verifiable source citations.",
    "difficulty": "Advanced",
    "tags": [
      "rag",
      "hybrid-search",
      "rrf",
      "hnsw",
      "reranking",
      "chunking",
      "acl"
    ],
    "courseId": "CRS-35"
  },
  {
    "id": "LES-130",
    "title": "AI Agents, Tool Calling, Evaluation, Monitoring and AI Security",
    "summary": "Design bounded tool-using agent loops with strict schema validation, step/cost caps, human approval gates, execution tracing, and defenses aligned with OWASP Top 10 for LLM Applications 2026 (including LLM01 Prompt Injection and LLM03 Excessive Agency).",
    "difficulty": "Advanced",
    "tags": [
      "ai-agents",
      "tool-calling",
      "owasp-llm-2026",
      "prompt-injection",
      "guardrails",
      "evals"
    ],
    "courseId": "CRS-35"
  },
  {
    "id": "LES-131",
    "title": "Monoliths, Modular Monoliths, Microservices, SOA and Hexagonal Architecture",
    "summary": "Make architecture decisions from real team and operational constraints: compare Layered, Clean, Hexagonal, Onion, Vertical Slice, Modular Monolith, Microservices, and SOA honestly.",
    "difficulty": "Advanced",
    "tags": [
      "software-architecture",
      "clean-architecture",
      "hexagonal",
      "onion",
      "vertical-slice",
      "modular-monolith",
      "microservices",
      "soa"
    ],
    "courseId": "CRS-36"
  },
  {
    "id": "LES-132",
    "title": "Domain-Driven Design (Bounded Contexts, Aggregates, Events) and Legacy Migration",
    "summary": "Apply strategic DDD (subdomains, bounded contexts, context maps, ubiquitous language, ACL) and tactical DDD (entities, value objects, aggregates, domain events, factories) alongside safe Strangler Fig legacy migrations.",
    "difficulty": "Expert",
    "tags": [
      "ddd",
      "bounded-context",
      "aggregate",
      "domain-events",
      "ubiquitous-language",
      "acl",
      "strangler-fig"
    ],
    "courseId": "CRS-36"
  },
  {
    "id": "LES-158",
    "title": "Writing Technical Design Documents, RFCs and Architecture Decision Records",
    "summary": "Write concise, decision-focused engineering documents: READMEs, OpenAPI contracts, PR descriptions, Design Docs/RFCs, immutable ADRs, and blameless incident postmortems.",
    "difficulty": "Intermediate",
    "tags": [
      "documentation",
      "rfc",
      "design-doc",
      "adr",
      "postmortem",
      "readme",
      "api-docs",
      "communication"
    ],
    "courseId": "CRS-39"
  },
  {
    "id": "LES-159",
    "title": "Code Review Leadership, Mentorship, Estimation and Managing Technical Debt",
    "summary": "Lead high-signal code reviews that improve code and engineers alike, communicate honest estimate ranges, mentor effectively, and pay down technical debt strategically without halting product delivery.",
    "difficulty": "Advanced",
    "tags": [
      "code-review",
      "mentorship",
      "estimation",
      "tech-debt",
      "leadership"
    ],
    "courseId": "CRS-39"
  },
  {
    "id": "LES-160",
    "title": "Staff/Principal Strategy, Conflict Resolution and Behavioral Interview Prep",
    "summary": "Lead cross-team technical strategy, make disciplined build-vs-buy decisions, resolve architectural disagreements constructively using RFCs and data, and structure honest STAR behavioral stories.",
    "difficulty": "Expert",
    "tags": [
      "staff-engineering",
      "architecture-strategy",
      "conflict-resolution",
      "star",
      "behavioral"
    ],
    "courseId": "CRS-39"
  }
];
