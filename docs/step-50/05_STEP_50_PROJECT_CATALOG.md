# Step 50 Project Catalog

Project Studio is the project system. Fifteen published projects were added. After Step 50, published Studio projects number 157. Each project has a starter under `examples/studio-starters/`. Smoke tests pass. Acceptance tests fail until the learner implements `run` and `inspect`.

Studio briefs reuse one hardware template. That keeps validation consistent. The briefs are complete enough to start, and they are shorter than a hand-written unique specification for every project.

| Project | Difficulty | Hours | Starter |
| --- | --- | --- | --- |
| Build a Binary Calculator | Beginner | 14 | `hw-binary-calculator` |
| Design a Digital Logic Circuit | Beginner | 14 | `hw-logic-circuit` |
| Build a Simple ALU | Beginner | 14 | `hw-simple-alu` |
| Create an Educational CPU Emulator | Intermediate | 16 | `hw-cpu-emulator` |
| Build an Instruction Set Simulator | Intermediate | 16 | `hw-isa-simulator` |
| Create a CPU Pipeline Visualizer | Intermediate | 16 | `hw-pipeline-visualizer` |
| Build a Cache Simulator | Intermediate | 16 | `hw-cache-simulator` |
| Implement a Simplified Cache Replacement Engine | Advanced | 18 | `hw-cache-replacement` |
| Create a MESI Cache Coherence Simulator | Advanced | 18 | `hw-mesi-simulator` |
| Build a Memory Hierarchy Analyzer | Advanced | 18 | `hw-memory-hierarchy` |
| Create a CPU Performance Calculator | Beginner | 14 | `hw-perf-calculator` |
| Build an Interrupt and DMA Simulator | Intermediate | 16 | `hw-interrupt-dma` |
| Create a Simplified GPU Execution Model | Advanced | 18 | `hw-gpu-model` |
| Build a Basic Verilog ALU and Testbench | Advanced | 18 | `hw-verilog-alu` |
| Create a Hardware Performance Investigation Report | Expert | 28 | `hw-perf-report` |

Beginner hours stay at or below 24. Expert hours are at least 28. Each project has 6 phases.

Starters tell the learner that the work does not run a real CPU, GPU, or FPGA toolchain. The Verilog project is a local contract for an illustrative ALU. It does not synthesize a bitstream.
