# Step 50 Lesson Coverage

Published LessonV2 records remain 135 of 160. Step 50 did not add LessonV2 IDs. Coverage below is the Hardware route curriculum plus the published lessons it reuses.

## Reused published lessons

| Lesson | Role in Step 50 |
| --- | --- |
| LES-001 | CPU, RAM, storage, and peripherals |
| LES-002 | Binary, hexadecimal, and integer representation |
| LES-003 | Character encoding |
| LES-004 | How source becomes executable code |
| LES-007 | Registers, ALU, and fetch-decode-execute |
| LES-008 | Assembly and calling conventions |
| LES-009 | Pipelining, hazards, and branch prediction |
| LES-010 | Cache hierarchy and false sharing |
| LES-011 | Interrupts, DMA, and storage I/O |
| LES-012 | Multicore, SIMD, and GPU fundamentals |
| LES-019 | Boolean algebra and De Morgan laws |

## Module coverage

| Module | Main coverage | Laboratory |
| --- | --- | --- |
| Introduction | Architecture versus organization, von Neumann and Harvard models, abstraction, performance, power, cost, reliability | Existing CPU cycle lab and Hardware Learn section |
| Digital logic | Gates, truth tables, De Morgan, adders, mux, decoder, flip-flops, registers, counters, clocks, finite state machines | Logic |
| Number systems | Conversions, two's complement, overflow, sign extension, IEEE 754, NaN, infinity, endianness, masks | Numbers |
| CPU architecture | ALU, control, registers, ISA, RISC and CISC, load/store, addressing, five phases, datapath | CPU |
| Assembly | Opcodes, operands, loads, stores, branches, calls, disassembly from the processor view | CPU teaching ISA |
| Pipelining | Throughput versus latency, hazards, forwarding, stalls, prediction, speculation, superscalar and SIMD at a teaching level | Pipeline |
| Cache hierarchy | Levels, lines, locality, mapping, replacement, write policy vocabulary, latency versus bandwidth, NUMA | Cache and Hierarchy |
| Multicore | Hardware threads, coherence versus consistency, false sharing, barriers | Coherence |
| Hardware I/O | Memory-mapped registers, polling, interrupts, DMA, buses | IO |
| GPU and accelerators | SIMD versus SIMT, divergence, transfer cost, FPGA and ASIC trade-offs | GPU |
| Performance | CPU time, CPI, IPC, Amdahl, thermals, roofline reasoning | Performance |
| FPGA and HDL | Verilog modules, clocked logic, testbenches, simulation versus synthesis, setup and hold | Illustrative Verilog listing on Learn |

## Quality notes

Each module is longer than a one-paragraph note and includes the required lesson sections. The investigation-order text deepens the same topics. These are still route modules, not 16-section LessonV2 records.

The cache module teaches write-through, write-back, write-allocate, and no-write-allocate. The cache laboratory currently models reads, hits, misses, replacement, and contents.

The multicore module separates coherence from consistency. The coherence laboratory models one shared line and MESI state changes. It does not model weak memory reordering.

HDL examples are illustrative. No synthesis toolchain was run.
