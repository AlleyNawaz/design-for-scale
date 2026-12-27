export const HARDWARE_REFERENCES_VERIFIED_ON = '2026-12-27';

export const HARDWARE_JOURNEY = [
  'Name the hardware layer that owns the question',
  'Trace bits, instructions, or memory accesses on a small example',
  'Separate a teaching model from a real processor or benchmark',
  'Connect the hardware fact to software performance',
] as const;

export const HARDWARE_LESSON_LINKS = [
  { id: 'LES-001', title: 'CPU, RAM, storage, and peripherals' },
  { id: 'LES-002', title: 'Binary, hexadecimal, and integer representation' },
  { id: 'LES-003', title: 'Character encoding' },
  { id: 'LES-004', title: 'Compilers, interpreters, and virtual machines' },
  { id: 'LES-007', title: 'Registers, ALU, and fetch-decode-execute' },
  { id: 'LES-008', title: 'Assembly and calling conventions' },
  { id: 'LES-009', title: 'Pipelining, hazards, and branch prediction' },
  { id: 'LES-010', title: 'Cache hierarchy and false sharing' },
  { id: 'LES-011', title: 'Interrupts, DMA, and storage I/O' },
  { id: 'LES-012', title: 'Multicore, SIMD, and GPU fundamentals' },
  { id: 'LES-019', title: 'Boolean algebra and De Morgan laws' },
] as const;

export interface HardwareCourseModule {
  id: string;
  title: string;
  objectives: string[];
  prerequisites: string[];
  simple: string;
  technical: string;
  terms: Array<{ term: string; meaning: string }>;
  diagram: string[];
  example: string;
  steps: string[];
  useCase: string;
  code: string;
  mistakes: string[];
  exercise: string;
  assessment: string;
  interview: string;
  reading: string;
}

export const HARDWARE_COURSE_MODULES: HardwareCourseModule[] = [
  {
    id: 'intro',
    title: 'Introduction to computer architecture',
    objectives: [
      'Separate architecture, the programmer-visible contract, from organization, the internal implementation.',
      'Trace how an application reaches the processor and memory through abstraction layers.',
    ],
    prerequisites: ['LES-001', 'LES-004'],
    simple:
      'A computer is a machine that stores instructions and data, then follows those instructions. Architecture is the contract software can rely on: registers, instruction meanings, and memory addresses. Organization is how a particular chip implements that contract with caches, pipelines, and buses.',
    technical:
      'Computer architecture, in the teaching sense used here, is the interface between hardware and software. Computer organization is the internal structure that realizes the interface. A von Neumann machine stores instructions and data in one memory. A Harvard teaching model separates instruction memory from data memory, which is useful when a simulator wants to show both stores at once. The main blocks are the CPU, main memory, persistent storage, and input or output devices. An instruction cycle fetches an instruction, decodes it, executes it, and writes results. Source code becomes machine instructions through a compiler or interpreter. LES-004 already covers that software path. This module stays on the hardware side of the boundary. Hardware abstraction lets an operating system hide device details. Each layer trades performance, power, cost, and reliability. A faster clock can raise heat. A larger cache can raise cost and hit rate together.',
    terms: [
      { term: 'Instruction set architecture', meaning: 'The programmer-visible instructions, registers, and memory model.' },
      { term: 'Microarchitecture', meaning: 'The internal organization that implements an ISA, such as pipelines and caches.' },
      { term: 'Von Neumann architecture', meaning: 'A design that stores instructions and data in the same memory.' },
    ],
    diagram: ['Source code', 'Compiler or runtime', 'Machine instructions', 'CPU and memory', 'Devices'],
    example:
      'Opening a text editor copies the program from storage into RAM. The CPU then fetches editor instructions and reads document bytes from memory. LES-001 already walks that launch path.',
    steps: [
      'Name the ISA contract the program uses.',
      'Name the organization features, such as cache or pipeline, that affect speed.',
      'Trace one instruction from memory to a register write.',
      'Name one trade-off among speed, power, cost, and reliability.',
    ],
    useCase: 'A performance review that blames the programming language first often misses a memory or I/O bottleneck.',
    code: 'application -> runtime -> ISA instructions -> CPU datapath -> memory hierarchy',
    mistakes: [
      'Treating architecture and organization as the same word.',
      'Assuming every faster clock raises application speed by the same ratio.',
    ],
    exercise: 'For a phone and a server, name one architecture fact they can share and one organization fact that can differ.',
    assessment: 'What can software rely on from an ISA that a cache size does not guarantee?',
    interview: 'Explain architecture versus organization, then trace one instruction from memory to a result.',
    reading: 'LES-001, LES-004, and the CPU laboratory.',
  },
  {
    id: 'logic',
    title: 'Digital logic and Boolean algebra',
    objectives: [
      'Evaluate AND, OR, NOT, NAND, NOR, XOR, and XNOR from a truth table.',
      'Combine gates into an adder, multiplexer, or small sequential circuit.',
    ],
    prerequisites: ['LES-019'],
    simple:
      'Digital hardware uses two stable values, 0 and 1. A logic gate takes those bits and produces a new bit. Larger circuits are built by wiring gates together. A clock lets a circuit remember a value from one tick to the next.',
    technical:
      'Boolean algebra gives the rules for those bits. AND is 1 only when both inputs are 1. OR is 1 when either input is 1. NOT flips a bit. NAND and NOR are universal: any Boolean function can be built from either one. XOR is 1 when the inputs differ. XNOR is 1 when they match. De Morgan laws say that NOT of A AND B equals NOT A OR NOT B. LES-019 already applies those laws to software predicates. This module uses the same laws to build hardware. Combinational logic depends only on current inputs. Sequential logic also depends on stored state. A multiplexer selects one input. A decoder turns a binary code into one active line. A half adder produces sum and carry. A full adder also accepts a carry in. A flip-flop stores one bit on a clock edge. A register is a group of flip-flops. A counter steps through states. A finite state machine chooses the next state from the current state and inputs.',
    terms: [
      { term: 'Truth table', meaning: 'A list of every input combination and the output it produces.' },
      { term: 'Combinational logic', meaning: 'A circuit whose output depends only on current inputs.' },
      { term: 'Flip-flop', meaning: 'A clocked element that stores one bit of state.' },
    ],
    diagram: ['Inputs', 'Gates', 'Combinational result', 'Clocked storage', 'Next state'],
    example: 'A half adder for 1 and 1 produces sum 0 and carry 1, which is the binary result 10.',
    steps: [
      'Write the truth table for each gate.',
      'Build the sum with XOR and the carry with AND.',
      'Feed the carry into the next full adder.',
      'Store the result in a register on the clock edge.',
    ],
    useCase: 'An ALU is a large combinational block. The register file around it is sequential storage.',
    code: 'sum = A XOR B XOR Cin; carry = majority(A, B, Cin)',
    mistakes: [
      'Treating XOR as OR.',
      'Forgetting that a flip-flop changes on a clock edge, not continuously.',
    ],
    exercise: 'Build a truth table for (A AND B) OR C and mark every row where the output is 1.',
    assessment: 'Why can NAND alone implement NOT, AND, and OR?',
    interview: 'Show a full adder from half adders, then explain why a register needs a clock.',
    reading: 'LES-019 and the digital logic laboratory.',
  },
  {
    id: 'numbers',
    title: 'Number systems and data representation',
    objectives: [
      'Convert among decimal, binary, and hexadecimal, including negative two\'s complement values.',
      'Explain overflow, floating-point rounding, NaN, infinity, and endianness.',
    ],
    prerequisites: ['LES-002', 'LES-003'],
    simple:
      'Computers store bits. Decimal, binary, and hexadecimal are different writings of the same value. Signed integers often use two\'s complement so one adder can handle positive and negative numbers. Floating-point numbers trade exactness for range.',
    technical:
      'LES-002 already covers binary, hex, bits, bytes, and two\'s complement. This module adds a wraparound workbench. An n-bit unsigned value lives in 0 through 2^n - 1. An n-bit signed two\'s complement value lives in -2^(n-1) through 2^(n-1) - 1. Adding past that range wraps modulo 2^n. Sign extension copies the sign bit into new high bits. Fixed-point keeps a binary point in a chosen place. IEEE 754 binary32 stores a sign bit, an 8-bit exponent, and a 23-bit fraction. Many decimal fractions, including 0.1, are not exact binary fractions, so the stored value rounds. All-ones exponent with a nonzero fraction is NaN. All-ones exponent with a zero fraction is infinity. Endianness is the byte order of a multi-byte value in memory. Bit masks select fields. LES-003 covers character encodings. The older Practice lab convertInt8 clamps out-of-range values. The hardware workbench wraps them and reports overflow.',
    terms: [
      { term: 'Two\'s complement', meaning: 'A signed encoding where the high bit has negative weight.' },
      { term: 'IEEE 754', meaning: 'The common floating-point standard for binary32 and binary64 values.' },
      { term: 'Endianness', meaning: 'The order in which the bytes of a multi-byte value sit in memory.' },
    ],
    diagram: ['Decimal value', 'Bit pattern', 'Signed or unsigned reading', 'Overflow or rounding note'],
    example: 'In 8-bit two\'s complement, 127 + 1 wraps to -128. The bits become 10000000.',
    steps: [
      'Write the value in binary with the chosen width.',
      'Decide whether the high bit is a sign bit.',
      'Check whether the mathematical result fits the range.',
      'If the value is floating-point, inspect sign, exponent, and fraction.',
    ],
    useCase: 'A 32-bit counter that wraps can turn a timeout into a sudden negative duration if the software treats the bits as signed.',
    code: 'int8 127 + 1 -> bits 10000000 -> signed -128',
    mistakes: [
      'Clamping a wrapped register and calling that two\'s complement.',
      'Comparing 0.1 + 0.2 with 0.3 as if both were exact decimals.',
    ],
    exercise: 'Convert -5 to 8-bit two\'s complement, then show the little-endian bytes of 0x12345678.',
    assessment: 'Why does 0.1 + 0.2 sometimes fail to equal 0.3 in binary floating point?',
    interview: 'Explain wraparound, then explain one floating-point rounding case and one endianness case.',
    reading: 'LES-002, LES-003, and the number representation workbench.',
  },
  {
    id: 'cpu',
    title: 'CPU architecture and processor fundamentals',
    objectives: [
      'Name the ALU, control unit, register file, program counter, and status flags.',
      'Trace fetch, decode, execute, memory, and write-back for ADD R1, R2, R3.',
    ],
    prerequisites: ['LES-007'],
    simple:
      'The CPU follows instructions. Registers hold the values it is using now. The ALU computes. The control unit decides which wires and registers change. The program counter names the next instruction.',
    technical:
      'LES-007 already introduces the fetch-decode-execute cycle, RISC, and CISC. This module uses the documented teaching ISA dfs-cpu-v1. Registers R0 through R3 hold the working values. The program counter indexes instruction memory. The instruction register holds the current instruction. Data memory has 16 words. A load/store design keeps arithmetic on registers and uses LW and SW for memory. Addressing in this teaching ISA is a direct word address. The five phases are fetch, decode, execute, memory, and write-back. For ADD R1, R2, R3, fetch loads the instruction, decode selects the ALU add path, execute adds R2 and R3, memory does nothing, and write-back stores the sum in R1. ARM and x86 differ in encoding and register sets. This course does not claim to execute either real ISA. Special-purpose registers include the program counter, stack pointer, and flags. A real stack pointer is part of the calling convention taught in LES-008.',
    terms: [
      { term: 'ALU', meaning: 'The arithmetic and logic unit that adds, subtracts, and computes Boolean results.' },
      { term: 'Program counter', meaning: 'The register that holds the address of the next instruction.' },
      { term: 'Datapath', meaning: 'The registers, ALU, and buses that move and transform data.' },
    ],
    diagram: ['PC', 'Instruction memory', 'Decode and control', 'Register file and ALU', 'Data memory', 'Write-back'],
    example: 'Start with R2=5 and R3=7. After ADD R1, R2, R3, R1 holds 12 and the other registers stay unchanged.',
    steps: [
      'Fetch the instruction at PC into IR.',
      'Decode ADD and read R2 and R3.',
      'Execute the ALU add.',
      'Skip data memory, then write R1 and increment PC.',
    ],
    useCase: 'A debugger that prints registers is showing architectural state after write-back, not the hidden pipeline latches.',
    code: 'LOADI R2, 5; LOADI R3, 7; ADD R1, R2, R3; HALT',
    mistakes: [
      'Assuming the ALU reads main memory on every arithmetic instruction.',
      'Treating the teaching ISA as ARM or x86 machine code.',
    ],
    exercise: 'Step the default program one phase at a time and record R1, R2, R3, and PC after write-back of ADD.',
    assessment: 'Which phase writes the ADD result into the destination register?',
    interview: 'Walk through ADD R1, R2, R3 and name the registers and control decisions at each phase.',
    reading: 'LES-007 and the CPU instruction laboratory.',
  },
  {
    id: 'assembly',
    title: 'Assembly language and machine instructions',
    objectives: [
      'Read a small assembly sequence from the processor point of view.',
      'Relate loads, stores, branches, and calls to registers and memory without rebuilding a compiler.',
    ],
    prerequisites: ['LES-007', 'LES-008', 'LES-004'],
    simple:
      'Assembly is a readable form of machine instructions. Each instruction names an operation and its operands. The processor does not see a C variable name. It sees registers, addresses, and opcodes.',
    technical:
      'LES-004 explains how source becomes executable code. LES-008 explains calling conventions and stack frames. This module stays on the processor view. An opcode selects the operation. Operands name registers, immediates, or addresses. Arithmetic and logic instructions write a destination register. Compare and branch instructions change the program counter. A function call saves a return address and jumps. A load reads memory. A store writes memory. Disassembly turns bytes back into mnemonics. The hardware route uses dfs-cpu-v1, a restricted educational ISA with a deterministic simulator. It does not execute host machine code. A branch such as BEQ R2, R3, 2 changes PC only when the two registers are equal. A store such as SW R1, 0 writes R1 into data memory word 0.',
    terms: [
      { term: 'Opcode', meaning: 'The field that names the operation.' },
      { term: 'Immediate', meaning: 'A constant value encoded in the instruction.' },
      { term: 'Disassembly', meaning: 'A readable listing recovered from machine instruction encodings.' },
    ],
    diagram: ['C-like statement', 'Assembly mnemonics', 'Opcode and operands', 'Register or memory effect'],
    example: 'The C-like statement a = b + c can become LOAD values into registers, ADD, then STORE the result.',
    steps: [
      'Map each variable to a register or memory word.',
      'Write the arithmetic instruction.',
      'Write any load or store the statement needs.',
      'Update PC after the instruction commits.',
    ],
    useCase: 'A crash dump that shows a faulting PC is more useful when the engineer can read the nearby load and store instructions.',
    code: 'LW R1, 0; LW R2, 1; ADD R3, R1, R2; SW R3, 2',
    mistakes: [
      'Reading assembly as if it still had source-level variable names.',
      'Claiming a browser simulator executed a real x86 binary.',
    ],
    exercise: 'Translate sum = left + right into dfs-cpu-v1 loads, an add, and a store.',
    assessment: 'What does a store instruction change that an add instruction does not?',
    interview: 'Read a four-instruction sequence and state the register and memory changes.',
    reading: 'LES-008 and the CPU laboratory. Compiler internals stay on the language route.',
  },
  {
    id: 'pipeline',
    title: 'CPU pipelining and instruction-level parallelism',
    objectives: [
      'Show why a pipeline raises throughput without making one instruction finish in one stage.',
      'Identify data, control, and structural hazards, and explain forwarding and branch prediction.',
    ],
    prerequisites: ['LES-009'],
    simple:
      'A pipeline is an assembly line. One instruction is fetched while another is decoded and another is executed. The factory finishes more instructions per unit time. Each instruction still walks every stage.',
    technical:
      'LES-009 already explains hazards and branch prediction. This module adds a deterministic occupancy view. A single-cycle design finishes one instruction before the next starts. A multi-cycle design reuses hardware across steps. A five-stage pipeline uses IF, ID, EX, MEM, and WB. Throughput is instructions finished per unit time. Latency is the time for one instruction. Speedup appears only while the pipeline stays full. A structural hazard happens when two stages need the same hardware. A data hazard happens when an instruction needs a result that is not ready. A control hazard happens at a branch. Forwarding sends a result from EX or MEM to a later instruction. A stall inserts a bubble. Static prediction uses a fixed rule. Dynamic prediction uses history. Speculative execution follows a predicted path and must squash wrong-path work. Out-of-order execution and register renaming raise instruction-level parallelism. A superscalar core can issue more than one instruction per cycle. SIMD applies one instruction to many data lanes.',
    terms: [
      { term: 'Hazard', meaning: 'A condition that prevents the next instruction from proceeding in the planned cycle.' },
      { term: 'Forwarding', meaning: 'Sending a result to a later instruction before write-back.' },
      { term: 'Branch prediction', meaning: 'Guessing the next PC so fetch can continue.' },
    ],
    diagram: ['IF', 'ID', 'EX', 'MEM', 'WB', 'Next instruction enters IF'],
    example: 'ADD R1, R2, R3 followed by ADD R4, R1, R5 is a read-after-write hazard on R1.',
    steps: [
      'Place the first instruction in IF.',
      'Advance every in-flight instruction one stage.',
      'If a consumer needs a value that is not ready, stall or forward.',
      'If a branch resolves differently from the prediction, flush younger fetches.',
    ],
    useCase: 'A tight loop with an unpredictable branch can spend more time refilling the pipeline than doing useful work.',
    code: 'I1 ADD R1, R2, R3; I2 ADD R4, R1, R5',
    mistakes: [
      'Saying pipelining makes one ADD finish faster than the stage count.',
      'Ignoring a data hazard because the program text looks sequential.',
    ],
    exercise: 'Step the default pipeline with forwarding off, then on, and count stall cycles.',
    assessment: 'Why does a five-stage pipeline not make one instruction complete in one cycle?',
    interview: 'Define throughput versus latency, then explain one data hazard and one mispredicted branch.',
    reading: 'LES-009 and the pipeline laboratory.',
  },
  {
    id: 'cache',
    title: 'Memory hierarchy and cache architecture',
    objectives: [
      'Explain why registers, caches, RAM, and storage form a hierarchy.',
      'Compute hits and misses for direct-mapped, set-associative, and fully associative teaching caches.',
    ],
    prerequisites: ['LES-010'],
    simple:
      'Fast memory is small and expensive. Large memory is slower. A cache keeps recently used blocks close to the CPU. A hit is cheap. A miss pays the next level.',
    technical:
      'LES-010 already covers L1, L2, L3, cache lines, locality, false sharing, and NUMA. This module adds a configurable simulator. SRAM is faster and larger per bit than DRAM, so caches use SRAM and main memory uses DRAM. A cache line is the block moved on a miss. Hit rate is hits divided by accesses. Temporal locality reuses a recent address. Spatial locality uses nearby addresses. A direct-mapped cache places each block in one line. A fully associative cache can place a block in any line. A set-associative cache uses a set of ways. Replacement can be LRU, FIFO, or a deterministic random choice in the teaching model. Write-through updates memory on every write. Write-back marks a line dirty and writes later. Write-allocate brings a line in on a write miss. Thrashing happens when a working set keeps evicting itself. Latency is the wait for one access. Bandwidth is how many bytes move per unit time. Sequential access often uses a fetched line and a prefetcher. Random access often pays a miss for each distant address. The hierarchy laboratory uses labeled educational latencies, not measurements from this machine.',
    terms: [
      { term: 'Cache line', meaning: 'The fixed-size block transferred between cache and the next level.' },
      { term: 'Associativity', meaning: 'How many places in a set can hold a given block.' },
      { term: 'Write-back', meaning: 'A policy that writes a dirty line to memory when the line is evicted.' },
    ],
    diagram: ['CPU', 'L1', 'L2', 'L3', 'RAM', 'Storage'],
    example: 'A 64-byte line can serve eight 8-byte values. A sequential scan uses those neighbors. A pointer chase may not.',
    steps: [
      'Split the address into tag, set index, and offset.',
      'Search the selected set.',
      'On a miss, choose a victim and record an eviction if the victim was valid.',
      'Update hit and miss counts.',
    ],
    useCase: 'A column scan that walks memory in storage order can be limited by bandwidth. A random lookup can be limited by latency.',
    code: 'set = (address / lineSize) % setCount; tag = (address / lineSize) / setCount',
    mistakes: [
      'Treating a larger cache as automatically faster for every access pattern.',
      'Confusing latency with bandwidth.',
    ],
    exercise: 'Run the default address sequence on a 2-way cache, then change associativity to 1 and compare misses.',
    assessment: 'Why can two programs with the same Big O cost run at different speeds?',
    interview: 'Explain a cache line, one miss type, and why sequential access can beat random access.',
    reading: 'LES-010, the cache laboratory, and the memory hierarchy laboratory.',
  },
  {
    id: 'multicore',
    title: 'Memory consistency and multicore systems',
    objectives: [
      'Distinguish cache coherence from memory consistency.',
      'Step MESI states and explain why unsynchronized cores can observe different orders.',
    ],
    prerequisites: ['LES-010', 'LES-012'],
    simple:
      'A multicore chip has several CPUs that share memory. Each core may keep a private cache. Coherence keeps those copies of one address in agreement. Consistency decides which orders of reads and writes are allowed across addresses.',
    technical:
      'A core is an independent execution engine. A hardware thread is a context that can share a core, as in simultaneous multithreading. Private L1 caches need a coherence protocol. MESI names Modified, Exclusive, Shared, and Invalid. A read miss may place a line in Exclusive or Shared. A write needs ownership and invalidates other copies. False sharing happens when two cores write different variables on one line, so the line bounces. Cache-line contention is the performance cost of that bouncing. Memory consistency is a different contract: it says when a write by one core becomes visible to another core, and in what order. A race at the hardware level is two unsynchronized accesses, at least one a write, to the same location. Atomics and memory barriers restore an order the program needs. Step 45 covers operating-system locks and threads. This module stays on the hardware observation problem.',
    terms: [
      { term: 'Cache coherence', meaning: 'Agreement about the copies of one memory location.' },
      { term: 'Memory consistency', meaning: 'The allowed orders of memory operations across locations and cores.' },
      { term: 'MESI', meaning: 'A coherence protocol with Modified, Exclusive, Shared, and Invalid states.' },
    ],
    diagram: ['Core 0 cache', 'Interconnect', 'Core 1 cache', 'Shared memory'],
    example: 'Core 0 reads address A into Exclusive. Core 1 reads A. Both copies become Shared. Core 0 then writes A and Core 1 is invalidated.',
    steps: [
      'Start every core in Invalid.',
      'Apply a read or write on one core.',
      'Send the teaching bus message.',
      'Record the new MESI state of every core.',
    ],
    useCase: 'Two threads incrementing adjacent counters can slow down because the counters share a cache line.',
    code: 'Core0 read A -> E; Core1 read A -> S/S; Core0 write A -> M and Core1 I',
    mistakes: [
      'Using coherence and consistency as synonyms.',
      'Assuming a write is instantly visible to every core without a protocol or barrier.',
    ],
    exercise: 'Step the default MESI sequence and name the bus message on the write.',
    assessment: 'What does MESI keep consistent that a memory barrier is not trying to solve alone?',
    interview: 'Separate coherence from consistency, then walk one MESI invalidation.',
    reading: 'LES-010, LES-012, and the coherence laboratory. OS locks stay on the OS route.',
  },
  {
    id: 'io',
    title: 'Hardware I/O and peripheral architecture',
    objectives: [
      'Compare polling, interrupts, and DMA for moving device data.',
      'Explain memory-mapped I/O and why a bus and controller sit between a device and RAM.',
    ],
    prerequisites: ['LES-011'],
    simple:
      'Devices are slower than the CPU. The system needs a way to start a transfer, move the bytes, and notice completion. Polling asks repeatedly. An interrupt notifies. DMA moves bytes with less CPU copying.',
    technical:
      'LES-011 already compares polling, interrupts, DMA, and storage latency. This module adds a stepper. Memory-mapped I/O places device registers in the address space. Port-mapped I/O uses a separate instruction space. A device register can report ready, error, or a data byte. An interrupt controller signals the CPU, which saves enough state to run a handler. Hardware interrupt handling is the device-to-CPU notification. Step 45 covers the operating-system handler path. A bus carries address, data, and control. Arbitration chooses which master may drive the bus. PCI Express is a common peripheral interconnect. A storage controller and a network interface card both use DMA for bulk transfer. Reading a disk block or receiving a packet should not require the CPU to copy every byte in a tight loop. The teaching simulator moves a bounded number of bytes and labels the model as educational. It does not talk to a real disk or NIC. Step 49 covers packet protocols, not device DMA.',
    terms: [
      { term: 'Memory-mapped I/O', meaning: 'Device registers accessed with ordinary load and store addresses.' },
      { term: 'DMA', meaning: 'Direct memory access that moves data between a device and memory.' },
      { term: 'Interrupt', meaning: 'A hardware signal that asks the CPU to handle a device event.' },
    ],
    diagram: ['CPU', 'Device registers', 'DMA controller', 'Memory', 'Completion interrupt'],
    example: 'A NIC can DMA a received frame into RAM and then interrupt the CPU. The CPU does not poll every byte.',
    steps: [
      'Choose polling, interrupt, or DMA.',
      'Start the device.',
      'Move or wait for each teaching byte.',
      'Record how many ticks the CPU stayed busy.',
    ],
    useCase: 'A storage read that copies every byte with the CPU can waste cycles that DMA would free for other work.',
    code: 'CPU writes DMA address and length; DMA copies; device raises completion interrupt',
    mistakes: [
      'Saying DMA removes every CPU involvement. Setup and completion still need the CPU.',
      'Treating a packet protocol lesson as a substitute for device transfer mechanics.',
    ],
    exercise: 'Run the same 4-byte transfer in polling, interrupt, and DMA mode and compare CPU busy ticks.',
    assessment: 'Which mode still requires the CPU to copy every byte?',
    interview: 'Compare polling, interrupts, and DMA, and name one remaining CPU duty under DMA.',
    reading: 'LES-011 and the interrupt and DMA laboratory.',
  },
  {
    id: 'gpu',
    title: 'GPU and specialized hardware architecture',
    objectives: [
      'Contrast a latency-oriented CPU with a throughput-oriented GPU.',
      'Explain SIMT, warp divergence, and CPU-GPU transfer cost.',
    ],
    prerequisites: ['LES-012'],
    simple:
      'A CPU is built to finish one complex thread quickly. A GPU is built to run many similar threads together. A GPU helps when the work is wide and regular. It does not automatically win on branchy serial work.',
    technical:
      'LES-012 already contrasts multicore CPUs, SIMD, and GPUs. Step 41 covers AI serving estimates. This module stays on hardware fundamentals. SIMD applies one instruction to several data lanes in a CPU vector unit. SIMT lets many GPU threads run one instruction stream while each thread keeps its own registers. A warp or wavefront is a teaching name for a group of threads that issue together. If threads in a group take different branches, the hardware serializes those paths. That is divergence. GPU memory has its own hierarchy and often high bandwidth. Unified memory is a programming convenience, not a free transfer. Moving data between CPU memory and GPU memory has a cost. A small kernel can spend more time on transfer than on compute. A TPU or NPU is a specialized accelerator for certain tensor operations. An FPGA implements a circuit that can be reconfigured. An ASIC is fixed silicon for one function. Specialization can raise performance per watt and reduce flexibility.',
    terms: [
      { term: 'SIMT', meaning: 'Single instruction, multiple threads, the GPU execution style taught here.' },
      { term: 'Warp divergence', meaning: 'Threads in one group take different control-flow paths and run serially.' },
      { term: 'FPGA', meaning: 'A chip whose logic can be configured after manufacture.' },
    ],
    diagram: ['CPU threads', 'Transfer', 'GPU warps', 'Device memory', 'Result transfer'],
    example: 'Eight threads adding arrays can share one instruction stream. A branch that splits the warp into two paths costs extra cycles.',
    steps: [
      'Decide whether the work is regular and wide.',
      'Count transfer cost separately from compute cost.',
      'Check whether threads diverge.',
      'Compare that teaching cost with a CPU path.',
    ],
    useCase: 'A matrix multiply can use a GPU well. A request parser with many branches often stays on the CPU.',
    code: 'if threadId < split: path A else path B',
    mistakes: [
      'Assuming a GPU is faster for every program.',
      'Ignoring transfer overhead on a small workload.',
    ],
    exercise: 'Run the GPU laboratory with no divergence, then with a split warp, and compare teaching cycles.',
    assessment: 'Why can a transfer-heavy GPU job lose to a CPU job?',
    interview: 'Contrast SIMD and SIMT, explain divergence, and name one specialized accelerator trade-off.',
    reading: 'LES-012 and the GPU laboratory. AI serving stays on the AI route.',
  },
  {
    id: 'performance',
    title: 'Computer performance engineering',
    objectives: [
      'Calculate CPU time from instruction count, CPI, and clock frequency.',
      'Apply Amdahl\'s law and separate CPU, cache, memory, and thermal limits.',
    ],
    prerequisites: ['LES-009', 'LES-010'],
    simple:
      'Performance is not one number. Clock frequency is how many cycles happen per second. CPI is how many cycles an instruction needs on average. Memory waits, branch misses, and heat can dominate even when the clock looks high.',
    technical:
      'CPU time equals instruction count times CPI divided by clock frequency. IPC is the reciprocal of CPI when both describe the same run. Throughput is completed work per unit time. Latency is the wait for one unit of work. A benchmark needs a named workload and a real measurement. This course does not invent those measurements. Amdahl\'s law says the serial fraction limits speedup. Parallel efficiency compares achieved speedup with the ideal. A program can be CPU bound, cache bound, memory-bandwidth bound, or I/O bound. Branch mispredicts add CPI. Raising frequency can raise power and heat. Thermal throttling lowers sustained clocks. Performance per watt matters in phones and dense servers. The roofline model compares arithmetic intensity with peak compute and peak bandwidth. If a kernel does little work per byte, bandwidth is the ceiling. Calculators on this route show intermediate formula steps and label the result as calculated, not measured.',
    terms: [
      { term: 'CPI', meaning: 'Average clock cycles per instruction.' },
      { term: 'Amdahl\'s law', meaning: 'A speedup limit set by the fraction of work that cannot be improved.' },
      { term: 'Roofline', meaning: 'A model that compares compute peak and bandwidth peak against arithmetic intensity.' },
    ],
    diagram: ['Instruction count', 'CPI', 'Clock frequency', 'CPU time', 'Bottleneck class'],
    example: '1,000,000 instructions, CPI 2, and 1 GHz give 0.002 seconds. Doubling frequency halves that formula only if CPI stays the same.',
    steps: [
      'Write the formula.',
      'Substitute the given values.',
      'Show the intermediate cycles or fractions.',
      'Name one reason a real run could differ.',
    ],
    useCase: 'A service that is waiting on DRAM will not double in speed when the CPU clock doubles.',
    code: 'CPU time = IC * CPI / frequency',
    mistakes: [
      'Using clock frequency as the only performance metric.',
      'Reporting a formula result as a measured benchmark.',
    ],
    exercise: 'Compute CPU time for IC=2e6, CPI=1.5, frequency=2e9, then compute Amdahl speedup for 20 percent serial work and 8-way parallel speedup.',
    assessment: 'Why does a higher clock fail to give a proportional speedup when CPI rises?',
    interview: 'Write the CPU time formula, then explain Amdahl\'s law and one memory bottleneck.',
    reading: 'LES-009, LES-010, and the performance calculator.',
  },
  {
    id: 'hdl',
    title: 'FPGA, HDL, and hardware design fundamentals',
    objectives: [
      'Read a small Verilog module with ports, wires, and a clocked register.',
      'Separate simulation, synthesis, and FPGA resources, and refuse to claim a bitstream that was not built.',
    ],
    prerequisites: ['LES-019', 'LES-007'],
    simple:
      'An HDL describes hardware, not a sequential software program. A module has ports. Wires carry combinational values. A register stores a value on a clock edge. A testbench drives inputs and checks outputs in simulation.',
    technical:
      'Verilog and VHDL are hardware description languages. A module names inputs and outputs. Combinational logic can use continuous assignment. Sequential logic uses a clocked process. A testbench is not synthesized. Simulation checks behavior in a tool. Synthesis maps the design onto gates or FPGA resources if a toolchain is present. This repository has no verified synthesis toolchain, so examples here are illustrative only. An FPGA contains lookup tables, flip-flops, and routing. Timing constraints include setup time, the data-stable window before a clock edge, and hold time, the window after the edge. Verification checks the design against a specification. An FPGA is reconfigurable and usually slower than a custom ASIC. An ASIC costs more to design and cannot be rewired after fabrication. Hardware design still uses the same Boolean and register ideas as the earlier modules.',
    terms: [
      { term: 'HDL', meaning: 'A language that describes hardware structure and clocked behavior.' },
      { term: 'Synthesis', meaning: 'Translation of HDL into a hardware netlist, which this course does not run.' },
      { term: 'LUT', meaning: 'A lookup table that implements a small Boolean function on an FPGA.' },
    ],
    diagram: ['HDL module', 'Simulation testbench', 'Synthesis if a toolchain exists', 'LUT, flip-flop, and routing'],
    example: 'A 1-bit register copies D to Q on the rising clock. A testbench can toggle D and observe Q after the edge.',
    steps: [
      'Declare ports.',
      'Write combinational logic separately from clocked logic.',
      'Write a testbench that checks one known vector.',
      'State that no FPGA bitstream was produced in this course.',
    ],
    useCase: 'A team that needs a custom packet filter may choose an FPGA for flexibility or an ASIC for volume and power.',
    code: 'module adder(input a, input b, output sum); assign sum = a ^ b; endmodule',
    mistakes: [
      'Writing HDL as if it were ordinary sequential software.',
      'Claiming synthesis or FPGA deployment without a verified toolchain run.',
    ],
    exercise: 'Write a combinational 1-bit full adder in Verilog-style text and a testbench vector for 1 + 1 + 0.',
    assessment: 'What is the difference between simulation and synthesis?',
    interview: 'Explain a clocked register, setup time, and why an FPGA is not an ASIC.',
    reading: 'Digital logic module and the Studio Verilog project. No synthesis is claimed.',
  },
];

export const HARDWARE_PATHS = [
  {
    id: 'path-computer-architecture-beginner',
    title: 'Computer Architecture Beginner Path',
    lessonIds: ['LES-001', 'LES-002', 'LES-007'],
  },
  {
    id: 'path-digital-logic-hardware',
    title: 'Digital Logic and Hardware Foundations',
    lessonIds: ['LES-019', 'LES-002'],
  },
  {
    id: 'path-cpu-processor-engineering',
    title: 'CPU and Processor Engineering',
    lessonIds: ['LES-007', 'LES-008', 'LES-009'],
  },
  {
    id: 'path-memory-cache-engineering',
    title: 'Memory and Cache Engineering',
    lessonIds: ['LES-010', 'LES-002'],
  },
  {
    id: 'path-multicore-parallel-hardware',
    title: 'Multicore and Parallel Hardware',
    lessonIds: ['LES-010', 'LES-012'],
  },
  {
    id: 'path-hardware-performance',
    title: 'Hardware Performance Engineering',
    lessonIds: ['LES-009', 'LES-010', 'LES-011'],
  },
  {
    id: 'path-fpga-hardware-design',
    title: 'FPGA and Hardware Design Foundations',
    lessonIds: ['LES-019', 'LES-007'],
  },
  {
    id: 'path-architecture-interview',
    title: 'Computer Architecture Interview Preparation',
    lessonIds: ['LES-007', 'LES-009', 'LES-010', 'LES-012'],
  },
] as const;

export const HARDWARE_INTERVIEW_PROMPTS = [
  'Walk through ADD R1, R2, R3 on a five-phase teaching CPU.',
  'Why does a pipeline raise throughput without shortening one instruction to one stage?',
  'How do cache lines and associativity change the miss count of a small address sequence?',
  'What is the difference between cache coherence and memory consistency?',
  'When does DMA still need the CPU?',
  'Why can a GPU lose to a CPU on a small or divergent workload?',
] as const;

export const HARDWARE_REFERENCES = [
  'Published lessons LES-001, LES-002, LES-003, LES-004, LES-007 through LES-012, and LES-019 remain the canonical reading.',
  'IEEE 754 is the public floating-point standard used for the binary32 inspector.',
  'MESI names used here are the common textbook states, not a vendor interconnect specification.',
  'Latency numbers in the hierarchy laboratory are labeled educational assumptions.',
] as const;
