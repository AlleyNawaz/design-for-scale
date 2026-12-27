# Step 50 Curriculum Architecture

## Decision

Step 50 adds a dedicated computer-architecture learning area. It does not republish LES-001, LES-002, LES-003, LES-004, LES-007 through LES-012, or LES-019. Those lessons stay canonical.

The new route is `hardware`, labeled Hardware on desktop navigation. The page heading is Computer architecture. Mobile navigation stays at seven slots. Learners reach the route from Learn, search, Curriculum, and desktop navigation.

## Curriculum shape

Twelve course modules live in `src/domain/hardware-engineering/learning.ts`:

1. Introduction to computer architecture
2. Digital logic and Boolean algebra
3. Number systems and data representation
4. CPU architecture and processor fundamentals
5. Assembly language and machine instructions
6. CPU pipelining and instruction-level parallelism
7. Memory hierarchy and cache architecture
8. Memory consistency and multicore systems
9. Hardware I/O and peripheral architecture
10. GPU and specialized hardware architecture
11. Computer performance engineering
12. FPGA, HDL, and hardware design fundamentals

Each module includes objectives, prerequisites, a simple explanation, a technical explanation, terms, a text diagram, an example, steps, a use case, code or a hardware description, mistakes, an exercise, a knowledge check, an interview prompt, and further reading.

`src/domain/hardware-engineering/lesson-depth.ts` adds the investigation order for each module: problem, why, mechanism, hardware, trade-offs, use, failure, and investigation.

These modules are route lessons. They are not new LessonV2 records. Published lesson count remains 135 of 160. LES-133 through LES-157 stay unpublished. CRS-37 and CRS-38 stay unpublished.

## Boundaries

- Step 45 keeps operating-system virtual memory, processes, and concurrency APIs. Step 50 explains the hardware observation problem and links to the OS route.
- Step 47 keeps compiler construction. Step 50 explains the processor view of assembly and the teaching ISA `dfs-cpu-v1`.
- Step 48 keeps algorithm complexity. Step 50 explains cache locality and memory cost.
- Step 49 keeps network protocols. Step 50 explains NIC, DMA, and device-register behavior.
- Step 38 keeps the architecture workbench. Step 50 does not add a second diagram editor.
- Step 41 keeps AI serving estimates. Step 50 explains GPU hardware limits without claiming a GPU benchmark.

## Learning paths

Eight paths were added to `src/domain/learning/catalog.ts` and mirrored on the Hardware route:

- `path-computer-architecture-beginner`
- `path-digital-logic-hardware`
- `path-cpu-processor-engineering`
- `path-memory-cache-engineering`
- `path-multicore-parallel-hardware`
- `path-hardware-performance`
- `path-fpga-hardware-design`
- `path-architecture-interview`

Path checkpoints reuse published lessons only. After Step 50, the structured path catalog contains 76 paths.

## Progress

Route evidence is stored in `dfs-hardware-engineering-v1`. Published lesson progress stays in `dfs-learning-v2`. Hardware lab evidence is not merged into dashboard mastery. Error-boundary reset also clears the hardware key.

## Practice surfaces

- Existing `cpu-architecture` lab is reused, not replaced.
- New laboratories sit on the Hardware route.
- Project Studio holds the 15 hardware projects.
- The Question Bank holds architecture interview answers.
- Cases hold 14 hypothetical hardware scenarios.
- Notes stay in the existing Knowledge Workspace.
