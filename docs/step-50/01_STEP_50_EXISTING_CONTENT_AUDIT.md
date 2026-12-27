# Step 50 Existing Content Audit

Audit date: 2026-12-27
Repository: `/Users/alinawaz/Developer/design-for-scale`
Branch: `main`
Inspection rule: this document records live files and live counts. Previous step reports were used as maps only.

## 1. Application architecture

Design for Scale is a local-first React 19, Vite 6, TypeScript 5.8, and Tailwind CSS v4 SPA. Learner progress lives in browser `localStorage`. There is no hosted learner API in the live product path used by the public app.

Confirmed live facts:

- `package.json` scripts include lesson, Question Bank, assessment, cases, studio, practices, collaboration, knowledge, platform, workbench, SRE, data platform, AI, cloud native, security, networking, operating systems, database, language, and algorithm validators. There is no computer-architecture or hardware validator.
- CI in `.github/workflows/ci.yml` runs those validators, then typecheck, lint, `test:examples`, `npm test`, build, and `smoke:dist`.
- `src/App.tsx` lazy-loads specialized routes for `sre`, `data`, `ai`, `cloud`, `security`, `network`, `os`, `database`, `language`, and `algorithms`. There is no `hardware` or computer-architecture route.
- Desktop navigation in `src/components/shell/platform-nav.tsx` includes Network, Database, Language, Algorithms, and OS. Hardware is absent.
- Mobile navigation still has seven slots: Home, Dash, Learn, Practice, Labs, Build, Prep.
- `PlatformRoute` in `src/components/shell/global-search-palette.tsx` has no hardware route.
- The error-boundary reset list ends at `dfs-algorithm-engineering-v1`.
- Curriculum view has open buttons through algorithm engineering and no hardware button.
- Active phase in `docs/PROJECT_STATUS.md` is still Step 49.
- `docs/step-50/` did not exist before this audit.

## 2. Curriculum already published

Published structured lessons remain 135 of 160. CRS-37 and CRS-38 stay unpublished. LES-133 through LES-157 must stay unpublished.

Live published lessons that already cover parts of Step 50:

| Lesson | Title | What it already covers |
| --- | --- | --- |
| LES-001 | How CPU, RAM, Storage and Peripherals Run a Program | CPU, RAM, storage, peripherals, high-level program launch |
| LES-002 | Binary, Hexadecimal, Bits, Bytes and Integer Representation | Binary, hex, bits, bytes, two's complement, overflow |
| LES-003 | Character Encoding, ASCII, Unicode, UTF-8 and File Formats | Character representation |
| LES-004 | How Compilers, Interpreters and Virtual Machines Execute Code | How source becomes executable code at a high level |
| LES-007 | Registers, ALU, Control Unit and the Fetch-Decode-Execute Cycle | CPU internals, ISA, RISC vs CISC, instruction cycle |
| LES-008 | Assembly Fundamentals, Calling Conventions and Stack Frames | Assembly, stack frames, calling conventions |
| LES-009 | Pipelining, Hazards and Branch Prediction | Pipeline, hazards, branch prediction, IPC, out-of-order mention |
| LES-010 | L1/L2/L3 Cache Hierarchy, Cache Lines and False Sharing | Cache levels, lines, locality, false sharing, NUMA |
| LES-011 | Interrupts, DMA, Storage Devices (NVMe/SSD/HDD) and I/O Latency | Polling, interrupts, DMA, storage latency |
| LES-012 | Multicore Processors, SIMD and GPU Architecture Fundamentals | Multicore, SIMD, GPU fundamentals |
| LES-019 | Propositional Logic, Boolean Algebra and De Morgan Laws | Boolean algebra and De Morgan laws for software predicates |

These lessons are canonical and must be reused. They are not a substitute for a complete computer-architecture course:

- LES-019 teaches Boolean algebra as software reasoning. It does not build adders, multiplexers, flip-flops, registers, counters, or finite state machines.
- LES-002 covers integer representation. It does not walk IEEE 754 bit fields, NaN, infinity, endianness, or bit masks as a workbench.
- LES-007 and LES-008 explain the instruction cycle and assembly. They do not provide a documented multi-register teaching ISA that a learner can step.
- LES-009 explains pipelining. It does not show a deterministic five-stage occupancy grid with forwarding and stalls.
- LES-010 explains caches. It does not configure capacity, line size, associativity, and replacement on an access sequence.
- LES-011 and LES-012 introduce I/O and GPUs. They do not step polling, interrupt, DMA, or warp divergence.

Step 45 already covers operating-system virtual memory, processes, and concurrency. Step 47 covers compilers and runtimes. Step 48 covers algorithm complexity. Step 49 covers networking protocols. Step 38 covers system-design simulations. Step 50 must connect to those subjects and must not rewrite them.

## 3. Existing laboratories and engines

The core lab catalog includes `cpu-architecture`, titled Number Systems and CPU Cycle Lab.

Live behavior of `src/components/labs/cpu-architecture-lab.tsx`:

- A five-instruction accumulator program: LOAD, ADD, STORE, SUB, HALT.
- Phases are FETCH, DECODE, EXECUTE.
- There is one accumulator and one memory slot.
- There is no register file, no documented multi-register ISA, no write-back stage, and no pipeline.

Live behavior of `convertInt8` in `src/domain/lab-engines.ts`:

- Values outside -128 to 127 are clamped, not wrapped.
- Overflow is reported when the truncated input differs from the clamped value.
- This is not a two's-complement wraparound engine.

No live lab currently provides:

- Combinable logic gates and truth tables
- Configurable cache capacity, line size, associativity, and replacement
- MESI state transitions
- A labeled memory-hierarchy cost model
- CPU performance calculators for CPI, IPC, and Amdahl's law
- Interrupt and DMA stepping
- A simplified GPU warp and divergence model
- HDL or FPGA synthesis. No synthesis toolchain was found in this repository.

The existing `cpu-architecture` lab must stay. Step 50 should deepen architecture practice on a new route rather than replace that lab.

## 4. Question Bank

Live Question Bank count from shard IDs: 361 unique items.

`cs-architecture` currently has 7 items:

- `cs-0001` RAM versus SSD
- `cs-0002` cache lines
- `cs-0003` two's complement
- `cs-0004` pipelining and branch prediction
- `cs-0005` NUMA
- `cs-0006` amortized dynamic-array resizing
- `cs-0007` hash-table cache locality

The subject target is 450. Core topics are CPU Pipeline, Cache Hierarchy, Number Systems, Virtual Memory Hardware, and DMA and Interrupts.

Quality controls that already apply:

- Schema validation
- Unique IDs and slugs
- Difficulty word minima: beginner 90, intermediate 120, advanced 150, expert 180 across direct, simple, and technical explanations
- Jaccard near-duplicate detection on title plus prompt
- Banned filler phrases
- Dash restrictions in the validator script
- Coding, algorithm, and SQL types require a code example

250 new high-quality unique questions would collide with the no-filler rule if they were generated by template. Previous professional steps added about 8 to 15 questions. The quality bar supports a substantial unique set, not count inflation.

## 5. Cases, Studio, paths, glossary

Live counts at audit time:

- Structured learning paths: 68
- Published Studio projects: 142, plus unpublished `stu-draft-video-pipeline`
- Published engineering cases: 86 according to the Step 49 close record. Case files currently contain 108 case IDs including drafts and unpublished records. Publication filtering is required before any new count is claimed.
- Case domains have no Computer Architecture domain. Performance engineering is an existing domain.
- Central glossary terms available for cases include Latency, Throughput, Availability, Consistency, Concurrency, Race condition, Caching, and Observability.
- Case related lessons must be published. Related path IDs must exist.
- Studio Beginner hours must be at most 24 and phases at most 9. Expert hours must be at least 28. Every published project needs at least 6 phases.
- Each published Studio project needs a starter under `examples/studio-starters/`. Smoke tests pass. Acceptance tests fail until the learner implements the contract.
- Project Studio is the only long-form project system.

Existing paths that already touch hardware:

- `path-foundations` uses CRS-01
- `path-performance` includes LES-010
- `path-memory-management` joins hardware memory lessons with virtual memory
- `path-os-fundamentals` and `path-os-interview` reuse published hardware and process lessons

There is no Computer Architecture Beginner Path, Digital Logic path, CPU path, cache path, multicore hardware path, hardware performance path, FPGA path, or architecture interview path.

## 6. Learning infrastructure to reuse

Reuse, do not duplicate:

- Published lesson reader and progress in `dfs-learning-v2`
- Question Bank browser and Interviews route
- Cases library and reader
- Project Studio and portfolio notes
- Knowledge Workspace notes and bookmarks
- Existing `cpu-architecture` lab
- Step 38 workbench for system design, not CPU internals
- Step 45 OS route for virtual memory and concurrency
- Step 47 language route for compilers
- Step 48 algorithm route for complexity
- Step 49 network route for protocols

Do not create a second notes system, assessment engine, dashboard, catalog, or architecture editor.

## 7. What is missing

Genuinely missing and needed for Step 50:

1. A dedicated computer-architecture learning route that deepens the published lessons.
2. Twelve course modules covering architecture, digital logic, number representation, CPU internals, assembly from the processor view, pipelining, caches, multicore consistency, hardware I/O, GPUs, performance math, and HDL/FPGA foundations.
3. Deterministic educational engines for logic, numbers, CPU execution, pipeline, cache, MESI, memory hierarchy, performance math, interrupt/DMA, and a simplified GPU model.
4. Interactive laboratories A through J on that route.
5. Learning paths that reuse published lesson IDs.
6. Unique Question Bank items that pass the existing quality gates.
7. Case studies that separate public facts from hypothetical teaching models.
8. Fifteen Studio projects and starters.
9. A validator and CI step.
10. Step 50 documentation and an honest completion report.

## 8. Implementation decision from this audit

- Add a lazy `hardware` route labeled Hardware. Do not overload Playground or the Step 38 workbench.
- Persist route evidence in `dfs-hardware-engineering-v1`. Do not merge it into dashboard mastery.
- Keep mobile navigation at seven slots. Reach Hardware through Learn, search, Curriculum, and desktop navigation.
- Reuse LES-001, LES-002, LES-003, LES-004, LES-007 through LES-012, and LES-019. Do not publish new LES records unless they meet the LessonV2 bar.
- Keep the existing `cpu-architecture` lab. Do not treat clamping `convertInt8` as wraparound overflow.
- Label every simulator as educational. Do not claim real CPU execution, FPGA synthesis, GPU benchmarks, or measurements from the learner machine.
- Do not duplicate Steps 38, 45, 47, 48, or 49.
- Add unique Question Bank items only. Do not invent 250 shallow questions.
- Do not push, deploy, or start Step 51.

## 9. Audit verdict

The platform already has a published hardware foundation and a small CPU lab. It does not yet have a computer-architecture learning area with digital-logic construction, a documented teaching CPU, a pipeline visualizer, a configurable cache simulator, MESI stepping, labeled memory-hierarchy costs, or performance calculators. Step 50 should add that area on the existing product architecture.
