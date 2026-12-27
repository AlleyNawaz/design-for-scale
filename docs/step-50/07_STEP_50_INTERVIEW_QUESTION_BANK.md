# Step 50 Interview Question Bank

The existing Question Bank remains the interview system. The Hardware route lists interview prompts and opens Interviews. It does not create a second assessment engine.

## Live counts

- Question Bank total: 401
- `cs-architecture`: 47
- New items: `cs-0008` through `cs-0047`, 40 questions
- New difficulty mix: 6 beginner, 16 intermediate, 13 advanced, 5 expert
- `validate:qbank`: 401 items, 0 errors, 0 warnings
- `qbank.test.ts`: schema, word minima, code, style, and duplicate gates passed

Word minima remain beginner 90, intermediate 120, advanced 150, and expert 180 across the direct, simple, and technical explanations.

## Why 250 new questions were not added

The Step 50 brief asked for at least 250 new questions only if the content model and quality controls support that count. The live quality gates reject shallow answers, filler, dash style, and near-duplicate titles and prompts. Previous professional steps added a smaller unique set for the same reason. Forty unique architecture questions were added. They cover digital logic, number representation, CPU phases, load/store design, pipelines, caches, MESI, consistency, NUMA, DMA, GPUs, FPGA and ASIC limits, CPI, Amdahl, roofline reasoning, and hardware effects on distributed tail latency.

Count inflation by template was not used.

## New questions

| ID | Difficulty | Title |
| --- | --- | --- |
| cs-0008 | beginner | Computer Architecture versus Computer Organization |
| cs-0009 | beginner | Why NAND Is a Universal Gate |
| cs-0010 | beginner | Eight-Bit Signed Overflow Wraps to the Opposite Side |
| cs-0011 | intermediate | Why IEEE 754 Cannot Store 0.1 Exactly |
| cs-0012 | intermediate | Endianness of a 32-Bit Value in Memory |
| cs-0013 | intermediate | Five Phases of ADD R1, R2, R3 |
| cs-0014 | intermediate | Why Load/Store CPUs Keep Arithmetic on Registers |
| cs-0015 | intermediate | Pipeline Throughput Is Not Single-Instruction Latency |
| cs-0016 | advanced | Read-After-Write Hazards and Forwarding |
| cs-0017 | advanced | Direct-Mapped and Set-Associative Cache Placement |
| cs-0018 | advanced | Write-Through, Write-Back, and Write Allocate |
| cs-0019 | advanced | MESI States for a Shared Cache Line |
| cs-0020 | expert | Cache Coherence versus Memory Consistency |
| cs-0021 | advanced | False Sharing on Adjacent Counters |
| cs-0022 | expert | NUMA Local Memory versus Remote Memory |
| cs-0023 | intermediate | Polling, Interrupts, and DMA for Device Transfer |
| cs-0024 | intermediate | Memory-Mapped I/O and Device Registers |
| cs-0025 | advanced | SIMD Vector Lanes versus SIMT GPU Threads |
| cs-0026 | advanced | CPU-GPU Transfer Overhead on a Small Workload |
| cs-0027 | intermediate | CPU Time from Instruction Count, CPI, and Frequency |
| cs-0028 | advanced | Amdahl Law and the Serial Fraction |
| cs-0029 | advanced | Memory Latency versus Memory Bandwidth |
| cs-0030 | intermediate | Thermal Throttling and Sustained Performance |
| cs-0031 | expert | Roofline Model and Arithmetic Intensity |
| cs-0032 | intermediate | FPGA, ASIC, and What an HDL Does Not Prove |
| cs-0033 | advanced | Setup Time and Hold Time in Clocked Logic |
| cs-0034 | intermediate | Instruction Sets, Compilers, and Binary Compatibility |
| cs-0035 | expert | How Hardware Limits Shape Distributed Tail Latency |
| cs-0036 | beginner | Von Neumann and Harvard Memory Organizations |
| cs-0037 | intermediate | Sign Extension When a Value Grows Wider |
| cs-0038 | beginner | Building a Full Adder from Half Adders |
| cs-0039 | intermediate | Why a Register Needs a Clock Edge |
| cs-0040 | intermediate | IEEE 754 NaN and Infinity Encodings |
| cs-0041 | beginner | Bit Masks for Packed Hardware Fields |
| cs-0042 | intermediate | Addressing Modes Name How an Operand Is Found |
| cs-0043 | advanced | Static and Dynamic Branch Prediction |
| cs-0044 | intermediate | LRU and FIFO Cache Replacement Choices |
| cs-0045 | advanced | Cache Thrashing When the Working Set Does Not Fit |
| cs-0046 | advanced | Hardware Threads and Simultaneous Multithreading |
| cs-0047 | expert | Memory Barriers Restore a Required Order |

Each new item includes a direct answer, simple explanation, technical explanation, example, interview-ready answer, common mistakes, edge cases, and follow-ups. Numerical items include a labeled calculation. Answers refuse invented vendor measurements.
