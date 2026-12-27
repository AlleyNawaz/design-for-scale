/** Investigation-order explanations for the twelve hardware course modules. */

export interface HardwareLessonDepth {
  problem: string;
  why: string;
  mechanism: string;
  hardware: string;
  tradeoffs: string;
  used: string;
  failure: string;
  investigate: string;
}

export const HARDWARE_LESSON_DEPTH: Record<string, HardwareLessonDepth> = {
  intro: {
    problem:
      'Software talks about variables, functions, and files. Hardware only stores bits and follows a small set of instructions. Without an architecture contract, a program written for one machine would have no stable meaning on another machine.',
    why:
      'A processor cannot execute source text. Compilers, runtimes, and the operating system translate that text into instructions and memory operations. The architecture is the stable contract those tools rely on. Organization is the internal design that makes the contract fast, cheap, or power efficient.',
    mechanism:
      'A von Neumann machine keeps instructions and data in one memory, so the CPU fetches both through the same path. A Harvard teaching model keeps instruction memory and data memory separate, which lets a simulator show both stores at once. The CPU fetches an instruction, decodes it, executes it, and writes a result. Input and output devices sit beyond memory and storage.',
    hardware:
      'The main blocks are the CPU, main memory, persistent storage, and peripherals. The CPU contains a control path and a datapath. Memory holds the working program. Storage keeps data after power is removed. Abstraction layers hide device registers and cache sizes behind a smaller software interface.',
    tradeoffs:
      'A larger cache can raise hit rate and cost. A higher clock can raise throughput and heat. Extra reliability features can add latency. Performance, power, cost, and reliability rarely improve together.',
    used:
      'Every ordinary application uses this stack. Opening a document copies bytes from storage into RAM, the CPU fetches editor instructions, and the display device later shows the result.',
    failure:
      'Teams sometimes treat a cache size or clock speed as part of the architecture contract. Software that depends on an undocumented organization detail can run correctly and still miss a performance target.',
    investigate:
      'Name the ISA contract first. Then name the organization facts, such as cache or pipeline, that can change speed. Trace one instruction from memory to a register write before blaming the language.',
  },
  logic: {
    problem:
      'A computer must decide, combine, and remember bits. High-level conditions such as a greater-than check eventually become gate networks and stored state.',
    why:
      'Wires carry two stable values. A gate turns input bits into an output bit. Memory needs a clock because a combinational circuit has no past. Without sequential elements, a processor could not keep a register value from one cycle to the next.',
    mechanism:
      'AND is 1 only when both inputs are 1. OR is 1 when either input is 1. NOT flips a bit. NAND and NOR are universal. XOR is 1 when inputs differ. De Morgan laws rewrite NOT of AND as OR of NOTs. A half adder uses XOR for sum and AND for carry. A full adder also accepts a carry in. A multiplexer selects one input. A decoder activates one output line. A flip-flop stores one bit on a clock edge. A register is a group of flip-flops. A counter steps through states. A finite state machine chooses the next state from the current state and inputs.',
    hardware:
      'Combinational logic depends only on current inputs. Sequential logic also depends on stored state. An ALU is a large combinational block. The register file around it is clocked storage.',
    tradeoffs:
      'More gates can shorten a path and raise area or power. A faster clock needs the combinational path to finish before the next edge, which is the setup-time constraint taught later with HDL.',
    used:
      'Adders, address decoders, and control units are built from these blocks. The digital logic laboratory evaluates gates, a small circuit, a multiplexer, and a clocked register.',
    failure:
      'Treating XOR as OR, or treating a flip-flop as if it changed continuously, produces the wrong truth table and the wrong clocked behavior.',
    investigate:
      'Write the truth table first. Then build the circuit from named gates. For a register, ask whether the output changed only on the clock edge.',
  },
  numbers: {
    problem:
      'Hardware stores a fixed number of bits. Decimal values, negative numbers, and fractions must be encoded into those bits. The same bits can mean different values under different encodings.',
    why:
      'A finite register cannot hold every integer. Signed encodings use two\'s complement so one adder can handle positive and negative values. Binary floating point uses a sign, exponent, and fraction, so many decimal fractions round.',
    mechanism:
      'Decimal, binary, octal, and hexadecimal are writings of the same integer. Unsigned n-bit values live in 0 through 2^n - 1. Signed n-bit two\'s complement values live in -2^(n-1) through 2^(n-1) - 1. Overflow wraps modulo 2^n. Underflow of an unsigned subtract wraps as well. Sign extension copies the sign bit into new high bits. Fixed-point keeps a binary point in a chosen place. IEEE 754 binary32 uses 1 sign bit, 8 exponent bits, and 23 fraction bits. An all-ones exponent with a nonzero fraction is NaN. An all-ones exponent with a zero fraction is infinity. Endianness is the byte order of a multi-byte value. Bit masks select fields.',
    hardware:
      'Integer ALUs usually wrap. Floating-point units round. Memory stores multi-byte values in a chosen endian order. The older Practice lab convertInt8 clamps. The hardware workbench wraps and reports overflow.',
    tradeoffs:
      'A wider integer reduces overflow and uses more bits. Floating point gains range and loses exactness. An exact decimal type is safer for money and slower or less common in hardware.',
    used:
      'Packet lengths, file offsets, sensor samples, and prices all depend on the encoding. A wrapped signed counter can turn a timeout into a negative duration.',
    failure:
      'Comparing 0.1 + 0.2 with 0.3 as if both were exact decimals fails. Reading a little-endian dump as big-endian swaps bytes and invents a new value.',
    investigate:
      'Write the width and whether the value is signed. Convert the bits. Check overflow separately from the displayed decimal. For a float, inspect sign, exponent, and fraction.',
  },
  cpu: {
    problem:
      'A program is a list of instructions. The processor must fetch the next instruction, decide what it means, compute a result, and update architectural state.',
    why:
      'Registers are few and fast. Main memory is larger and slower. A load/store design keeps arithmetic on registers and uses explicit loads and stores for memory. Control signals choose which of those paths is active.',
    mechanism:
      'The ALU computes arithmetic and logic. The control unit decodes the opcode. General-purpose registers hold working values. The program counter names the next instruction. The instruction register holds the current instruction. A stack pointer and status flags are special-purpose state. Instruction formats pack an opcode and operands. Addressing modes name how an operand is found. The five teaching phases are fetch, decode, execute, memory, and write-back.',
    hardware:
      'dfs-cpu-v1 is a documented teaching ISA with registers R0 through R3 and 16 data words. For ADD R1, R2, R3, fetch loads the instruction, decode selects the add path, execute adds R2 and R3, memory does nothing, and write-back stores the sum in R1. ARM and x86 differ in encoding. This course does not execute either real ISA.',
    tradeoffs:
      'RISC designs favor simple instructions and load/store access. CISC designs can encode more work in one instruction and need more complex decode. A richer addressing mode can shrink code and complicate the datapath.',
    used:
      'Debuggers, profilers, and crash dumps show architectural registers after write-back. Performance work still needs organization facts such as caches.',
    failure:
      'Assuming the ALU reads main memory on every arithmetic instruction hides the load/store rule. Treating the teaching ISA as real machine code overclaims the simulator.',
    investigate:
      'Step one phase at a time. Record PC, IR, registers, ALU output, and memory. Name the control decision that selected the ALU, memory, or branch path.',
  },
  assembly: {
    problem:
      'High-level names such as left and right disappear after compilation. The processor sees opcodes, registers, immediates, and addresses.',
    why:
      'Machine instructions are the binary encoding. Assembly is a readable form of those instructions. A compiler produces them. Step 47 covers compiler construction. This module stays on the processor view.',
    mechanism:
      'Arithmetic instructions write a destination register. Logical instructions combine bits. Compare and branch instructions change the program counter. A load reads memory. A store writes memory. A call saves a return address and jumps. Calling conventions decide which registers hold arguments and which values the stack must preserve. Disassembly turns encodings back into mnemonics.',
    hardware:
      'The hardware route uses dfs-cpu-v1 and a deterministic simulator. BEQ R2, R3, 2 changes PC only when the registers are equal. SW R1, 0 writes R1 into data memory word 0. The simulator does not execute host machine code.',
    tradeoffs:
      'More registers can reduce memory traffic and complicate the ISA. A stack-heavy calling convention is uniform and can add memory operations.',
    used:
      'Engineers read disassembly when a crash dump shows a faulting PC, or when a performance sample lands in a tight loop.',
    failure:
      'Reading assembly as if variable names still existed hides the register assignment. Claiming a browser simulator executed an x86 binary overclaims the tool.',
    investigate:
      'Map each source value to a register or memory word. Write the loads, the arithmetic instruction, and any store. Update PC after the instruction commits.',
  },
  pipeline: {
    problem:
      'A single-cycle processor waits for the slowest instruction before starting the next. Throughput stays low even when many stages of hardware sit idle.',
    why:
      'Instruction work naturally splits into fetch, decode, execute, memory, and write-back. Overlapping those stages raises the number of instructions finished per unit time. One instruction still walks every stage.',
    mechanism:
      'Throughput is completed instructions per unit time. Latency is the time for one instruction. A structural hazard happens when two stages need the same hardware. A data hazard happens when an instruction needs a result that is not ready. A control hazard happens at a branch. Forwarding sends a result early. A stall inserts a bubble. Static prediction uses a fixed rule. Dynamic prediction uses history. Speculative execution follows a predicted path and must squash wrong-path work. Out-of-order execution, register renaming, and reorder buffers raise instruction-level parallelism. A superscalar core can issue more than one instruction per cycle. SIMD applies one instruction to many data lanes.',
    hardware:
      'The pipeline laboratory uses a five-stage occupancy model. ADD R1, R2, R3 followed by ADD R4, R1, R5 is a read-after-write hazard on R1. Without forwarding the consumer waits. With forwarding an ALU result can feed the next execute stage. A mispredicted branch flushes younger fetches.',
    tradeoffs:
      'A deeper pipeline can raise clock frequency and raise branch penalty. Forwarding reduces stalls and adds bypass paths. Speculation helps when prediction is right and wastes work when it is wrong.',
    used:
      'Tight loops, unpredictable filters, and dependent arithmetic all change pipeline utilization.',
    failure:
      'Saying pipelining makes one ADD finish faster than the stage count confuses latency with throughput. Ignoring a data hazard because the program text looks sequential misses the stall.',
    investigate:
      'Draw the occupancy grid. Mark the producer and consumer. Count stall cycles with forwarding off and on. Then inspect the branch prediction and any flush.',
  },
  cache: {
    problem:
      'Registers are fast and tiny. DRAM is large and slower. Storage is larger and much slower. A processor that waited on DRAM for every access would spend most of its time idle.',
    why:
      'SRAM is faster than DRAM and more expensive per bit, so caches use SRAM. Programs reuse recent addresses and nearby addresses. That locality makes a small fast memory useful.',
    mechanism:
      'A cache line is the block moved on a miss. Hit rate is hits divided by accesses. Temporal locality reuses a recent address. Spatial locality uses nearby addresses. Direct-mapped placement uses one line. Fully associative placement can use any line. Set-associative placement uses a set of ways. Replacement can be LRU, FIFO, or a deterministic random choice in the teaching model. Write-through updates memory on every write. Write-back marks a line dirty. Write-allocate brings a line in on a write miss. Thrashing happens when a working set keeps evicting itself. Latency is the wait for one access. Bandwidth is bytes moved per unit time.',
    hardware:
      'L1 is small and close to the core. L2 and L3 hold a larger working set. Main memory uses DRAM. The cache laboratory configures capacity, line size, associativity, and replacement, then shows hits, misses, contents, and evictions. The hierarchy laboratory uses labeled educational latencies.',
    tradeoffs:
      'A larger cache can raise hit rate, latency, area, and power. Higher associativity can reduce conflict misses and complicate lookup. Write-back reduces memory traffic and needs dirty-bit handling.',
    used:
      'Sequential scans often use a fetched line. Random pointer chasing often pays a miss for each distant address. NUMA places some memory closer to one socket than another.',
    failure:
      'A larger cache is not automatically faster for every pattern. Latency and bandwidth are different limits. A bandwidth-bound scan can still have low per-access latency if the bus is busy.',
    investigate:
      'Split the address into tag, set index, and offset. Search the set. On a miss, name the victim. Compare sequential and random sequences. Separate a hit-rate change from a bandwidth limit.',
  },
  multicore: {
    problem:
      'Several cores share memory and keep private caches. Without a protocol, one core can read a stale copy after another core writes. Without a consistency model, operations on different addresses can appear in different orders.',
    why:
      'Private caches make local hits cheap. Shared DRAM is the common backing store. Coherence keeps copies of one location in agreement. Consistency decides which orders of reads and writes are allowed across locations.',
    mechanism:
      'A core is an independent execution engine. A hardware thread can share a core, as in simultaneous multithreading. MESI names Modified, Exclusive, Shared, and Invalid. A read miss may place a line in Exclusive or Shared. A write needs ownership and invalidates other copies. False sharing happens when two cores write different variables on one line. Memory barriers and atomic operations restore an order the program needs. Sequential consistency is the strongest common teaching model. Weaker models allow more reordering and need explicit synchronization.',
    hardware:
      'The coherence laboratory uses two to four cores and one shared line. Core 0 read of A can enter Exclusive. Core 1 read of A makes both copies Shared. Core 0 write then invalidates Core 1. Step 45 covers operating-system locks. This module stays on the hardware observation problem.',
    tradeoffs:
      'More cores raise parallel throughput and coherence traffic. Stronger consistency is easier to reason about and can limit hardware reordering.',
    used:
      'Counters, work queues, and lock-free flags all depend on atomics and barriers. Adjacent hot counters can false-share.',
    failure:
      'Using coherence and consistency as synonyms hides two different contracts. Assuming a write is instantly visible to every core ignores the protocol and the memory model.',
    investigate:
      'Name the address. Record each core cache state. Separate a stale copy of one location from a surprising order across two locations. Then name the atomic or barrier that restores the needed order.',
  },
  io: {
    problem:
      'Devices are slower than the CPU. The system must start a transfer, move bytes, and notice completion without wasting the processor on every wait.',
    why:
      'Polling asks repeatedly. An interrupt notifies. DMA moves bytes with less CPU copying. Device registers report ready, error, or data. A bus and controller sit between the device and memory.',
    mechanism:
      'Memory-mapped I/O places device registers in the address space. Port-mapped I/O uses a separate instruction space. An interrupt controller signals the CPU. Hardware interrupt handling is the device-to-CPU notification. Step 45 covers the operating-system handler path. Bus arbitration chooses which master may drive the interconnect. PCI Express is a common peripheral interconnect. Storage controllers and network interface cards use DMA for bulk transfer.',
    hardware:
      'The I/O laboratory steps polling, interrupt, and DMA for a bounded teaching transfer. A NIC can DMA a received frame into RAM and then interrupt the CPU. The CPU still programs the transfer and handles completion. Step 49 covers packet protocols, not device DMA.',
    tradeoffs:
      'Polling is simple and burns CPU. Interrupts save waiting time and add handler overhead. DMA frees the CPU during the copy and still needs setup, mapping, and completion.',
    used:
      'Disk reads, packet receive, and audio playback all move bytes between a device and memory.',
    failure:
      'Saying DMA removes every CPU involvement is false. Treating a protocol lesson as a substitute for device transfer mechanics hides the copy path.',
    investigate:
      'Name the device register. Count CPU busy ticks for the same transfer in each mode. Separate device wait, copy cost, and completion handling.',
  },
  gpu: {
    problem:
      'Some workloads are wide and regular, such as applying one operation to many array elements. A latency-oriented CPU finishes one complex thread quickly and may leave that width unused.',
    why:
      'A GPU spends more silicon on many similar execution units and high memory bandwidth. It helps when threads follow the same control flow and reuse a wide memory path. It does not automatically win on branchy serial work.',
    mechanism:
      'SIMD applies one instruction to several CPU data lanes. SIMT lets many GPU threads run one instruction stream while each thread keeps its own registers. A warp or wavefront is a teaching name for a group that issues together. Divergence serializes different branch paths. GPU memory has its own hierarchy. Unified memory is a programming convenience, not a free transfer. Moving data between CPU and GPU memory has a cost. TPUs and NPUs specialize tensor operations. An FPGA implements a reconfigurable circuit. An ASIC is fixed silicon.',
    hardware:
      'The GPU laboratory runs a small thread group, records divergence, and labels transfer cost as an educational assumption. Step 41 covers AI serving estimates. This module stays on hardware fundamentals.',
    tradeoffs:
      'Specialization can raise performance per watt and reduce flexibility. A small kernel can spend more time on transfer than on compute.',
    used:
      'Matrix multiply and image filters can use a GPU well. A request parser with many branches often stays on the CPU.',
    failure:
      'Assuming a GPU is faster for every program ignores divergence and transfer. Ignoring host-device copies makes a short kernel look cheaper than the end-to-end path.',
    investigate:
      'Decide whether the work is regular and wide. Count transfer cost separately from compute cost. Check whether threads diverge. Compare that teaching cost with a CPU path.',
  },
  performance: {
    problem:
      'Clock frequency is visible and incomplete. A program can be limited by CPI, cache misses, branch misses, memory bandwidth, I/O, or heat even when the advertised clock looks high.',
    why:
      'CPU time equals instruction count times CPI divided by clock frequency. If CPI rises, a higher clock does not give a proportional speedup. Amdahl\'s law says the serial fraction limits parallel speedup.',
    mechanism:
      'IPC is the reciprocal of CPI when both describe the same run. Throughput is completed work per unit time. Latency is the wait for one unit of work. A benchmark needs a named workload and a real measurement. Parallel efficiency compares achieved speedup with the ideal. The roofline model compares arithmetic intensity with peak compute and peak bandwidth. Performance per watt matters when power or thermals cap the clock. Thermal throttling lowers sustained frequency.',
    hardware:
      'The performance calculator shows intermediate formula steps and labels the result as calculated, not measured. Example: 1,000,000 instructions, CPI 2, and 1 GHz give 0.002 seconds. Doubling frequency halves that formula only if CPI stays the same.',
    tradeoffs:
      'Raising frequency can raise power and heat. Adding cores helps only the parallel fraction. Optimizing a compute kernel does little when the kernel is bandwidth bound.',
    used:
      'Capacity reviews, compiler comparisons, and thermal design all need more than one performance number.',
    failure:
      'Using clock frequency as the only metric hides CPI. Reporting a formula result as a measured benchmark invents evidence.',
    investigate:
      'Write the formula. Substitute the given values. Show intermediate cycles. Name the bottleneck class: CPU, cache, memory, branch, or I/O. Keep measurements separate from calculations.',
  },
  hdl: {
    problem:
      'Software describes steps in time. Hardware describes concurrent gates and clocked storage. A sequential program is the wrong mental model for a circuit.',
    why:
      'An HDL names structure and clocked behavior. Simulation checks that behavior against a testbench. Synthesis maps the design onto gates or FPGA resources only when a toolchain actually runs.',
    mechanism:
      'A Verilog module has ports. Wires carry combinational values. A register stores a value on a clock edge. Combinational logic can use continuous assignment. Sequential logic uses a clocked process. A testbench is not synthesized. An FPGA contains lookup tables, flip-flops, and routing. Setup time is the stable window before a clock edge. Hold time is the stable window after the edge. Verification checks the design against a specification.',
    hardware:
      'This repository has no verified synthesis toolchain. HDL examples here are illustrative only. An FPGA is reconfigurable and usually slower than a custom ASIC. An ASIC costs more to design and cannot be rewired after fabrication.',
    tradeoffs:
      'An FPGA is faster to change and usually less efficient than an ASIC. A higher clock needs a shorter combinational path or a deeper pipeline.',
    used:
      'Custom packet filters, device controllers, and teaching ALUs are common HDL exercises.',
    failure:
      'Writing HDL as ordinary sequential software produces the wrong circuit. Claiming synthesis or FPGA deployment without a verified toolchain run invents a result.',
    investigate:
      'Separate combinational assignments from clocked assignments. Check one known testbench vector. Ask whether any synthesis or timing report actually exists before claiming a bitstream.',
  },
};
