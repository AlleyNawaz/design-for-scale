# Step 50 Case Studies

Fourteen published hypothetical cases were added in `src/data/engineering-cases/hardware-engineering.ts`. They use evidence class `hypothetical_scenario`. They do not claim a named vendor processor, an invented benchmark, or a confidential architecture.

After Step 50, published engineering cases number 100.

| ID | Title |
| --- | --- |
| `ecs-cache-levels-hypothetical` | Hypothetical: why a teaching processor uses several cache levels |
| `ecs-memory-dominates-hypothetical` | When memory access dominates a hypothetical scan |
| `ecs-cache-locality-hw-hypothetical` | Cache locality in a hypothetical data-intensive job |
| `ecs-branch-prediction-hw-hypothetical` | Branch prediction on a hypothetical filter loop |
| `ecs-clock-not-enough-hypothetical` | Hypothetical: why clock speed is not a complete performance metric |
| `ecs-multicore-shared-memory-hypothetical` | How hypothetical cores share memory |
| `ecs-false-sharing-hw-hypothetical` | False sharing on hypothetical adjacent counters |
| `ecs-gpu-suitable-work-hypothetical` | When a hypothetical GPU helps a regular workload |
| `ecs-cpu-gpu-transfer-hypothetical` | CPU-GPU transfer as a hypothetical bottleneck |
| `ecs-dma-cpu-offload-hypothetical` | DMA reduces hypothetical CPU copy work |
| `ecs-thermal-throttle-hypothetical` | Thermal throttling on a hypothetical long job |
| `ecs-isa-os-runtime-hypothetical` | How a hypothetical ISA shapes OS and runtime design |
| `ecs-isa-compiler-compat-hypothetical` | Instruction sets and hypothetical binary compatibility |
| `ecs-hardware-distributed-hypothetical` | Hardware constraints on hypothetical distributed tail latency |

Each case links published lessons and existing or new architecture paths. Glossary terms reuse Latency, Throughput, and Caching from the central glossary. The case reader, search index, and Cases route stay the existing systems.

These cases connect hardware facts to engineering decisions. They are teaching scenarios. A production investigation still needs measurements from the target machine.
