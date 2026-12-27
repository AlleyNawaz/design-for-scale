# Step 50 Simulator Architecture

Simulation logic lives in `src/domain/hardware-engineering/`. Presentation lives in `src/components/hardware-engineering/hardware-engineering-view.tsx`. Engines are deterministic. Invalid input is rejected. Labels state that the models are educational.

Shared labels and bounds are in `model.ts`. The teaching ISA name is `dfs-cpu-v1`. Cache capacity is at most 256 bytes. Access sequences are at most 32 addresses. Coherence uses 2 to 4 cores. GPU threads are 2 to 8.

## Laboratories

### Logic

`logic.ts` evaluates AND, OR, NOT, NAND, NOR, XOR, and XNOR, truth tables, a half adder, a full adder, a 2-to-1 mux, a 2-to-4 decoder, `(A AND B) OR C`, De Morgan equality, a D flip-flop, a 2-bit counter, and a 2-bit comparator. The register changes only when the learner clocks it.

### Numbers

`numbers.ts` parses decimal, binary, hexadecimal, and octal input. `representInt` wraps two's complement values and reports overflow. The workbench also shows signed add, sign extension, an 8-bit mask, endian byte order, and IEEE 754 binary32 fields including NaN and infinity. The older Practice lab `convertInt8` still clamps. It was not rewritten.

### CPU

`cpu.ts` steps FETCH, DECODE, EXECUTE, MEMORY, and WRITEBACK for a bounded program. Registers are R0 through R3. Data memory has 16 words. Instruction slots are at most 16. Supported operations are NOP, LOADI, ADD, SUB, AND, OR, XOR, LW, SW, BEQ, JMP, and HALT. The default program is LOADI R2, 5; LOADI R3, 7; ADD R1, R2, R3; HALT. After that program, R1 holds 12. The laboratory steps that documented program. It does not accept arbitrary host machine code.

### Pipeline

`pipeline.ts` uses a five-stage IF, ID, EX, MEM, WB model. The default program has RAW dependencies and a taken branch. Learners can turn forwarding on or off and predict the branch taken or not taken. The occupancy grid shows stalls, flushes, and utilization. One instruction still occupies five stages.

### Cache

`cache.ts` maps byte addresses into direct-mapped, set-associative, or fully associative caches. Replacement can be LRU, FIFO, or a deterministic index based on access time. The laboratory reports hits, misses, rates, evictions, contents, and access history. Invalid capacity, line size, or associativity is rejected. The current laboratory models reads.

### Coherence

`coherence.ts` models one shared line on two to four cores. States are M, E, S, and I. A first read can enter Exclusive. A second core read makes copies Shared. A later write invalidates the other copy. Assumptions are listed in the laboratory.

### Hierarchy

`hierarchy.ts` estimates sequential and random access cost with labeled educational latencies for registers, L1, L2, L3, RAM, and storage. Those numbers are assumptions, not measurements from the learner machine.

### Performance

`performance.ts` calculates CPU time, CPI, IPC, speedup, Amdahl speedup, throughput, and memory bandwidth. Results show intermediate steps and are labeled calculated educational results.

### I/O

`io.ts` steps polling, interrupt-driven transfer, and DMA for 1 to 16 teaching bytes. DMA still records CPU setup and completion. The model does not talk to a disk or NIC.

### GPU

`gpu.ts` models a small warp, branch divergence, compute cost, and transfer cost. The laboratory is a simplified educational model, not a CUDA runtime or GPU benchmark.

## Safety

No laboratory executes host machine code, synthesizes HDL, or reports a measured hardware counter. Studio starters follow the same rule.
