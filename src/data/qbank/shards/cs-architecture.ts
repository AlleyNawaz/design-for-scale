import type { QBankQuestion } from '@/domain/qbank-schema';

export const CS_ARCHITECTURE_QUESTIONS: QBankQuestion[] = [
  {
    id: 'cs-0001',
    slug: 'why-ram-is-faster-than-ssd',
    title: 'Why RAM Is Much Faster Than SSD Storage',
    prompt: 'Why is reading data from RAM orders of magnitude faster than reading the same data from an NVMe SSD?',
    subject: 'cs-architecture',
    topic: 'Memory Hierarchy',
    subtopic: 'RAM vs SSD',
    difficulty: 'beginner',
    questionType: 'conceptual',
    requiredKnowledge: ['CPU memory access', 'Volatile vs non-volatile storage'],
    companies: ['apple', 'intel', 'qualcomm', 'google'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'RAM connects straight to the CPU memory controller over a wide, low-latency electrical bus and stores bits as tiny capacitors or flip-flops without block translation layers. An SSD sits further away behind a PCIe bus and a storage controller that must translate logical addresses, manage flash cells, and read data in whole pages.',
      simpleExplanation: 'Think of RAM as an open workbench right next to you. You can grab any tool in one reach. An SSD is a locked storage closet across the room. Even if the closet door is fast to open, walking there, finding the right box, and pulling out the whole box takes much longer than picking something off your desk.',
      technicalExplanation: 'Dynamic RAM (DRAM) access latency is typically around 80 to 100 nanoseconds because the CPU memory controller issues row and column address signals straight to DRAM chips. An NVMe SSD stores charges in NAND flash cells, communicates across the PCIe interconnect, and runs firmware called the Flash Translation Layer (FTL). Every random read incurs controller queueing, error-correction decoding, and page transfer overhead (often 4 KB or larger), putting random read latency around 50 to 150 microseconds, roughly 500 to 1,500 times slower than DRAM.',
      stepByStep: [
        'CPU checks L1, L2, and L3 caches for the requested memory address.',
        'If missed, the memory controller sends a direct DRAM request and receives a 64-byte cache line in roughly 100 nanoseconds.',
        'If the data lives only on SSD, the OS triggers a storage request through the kernel block layer and NVMe driver.',
        'The SSD controller maps the logical block address via the FTL, reads the NAND page, verifies error-correction codes, and transfers the 4 KB page back over DMA.',
      ],
      realWorldExample: 'When a web store caches popular product pages in Redis (in RAM), requests finish in under a millisecond. If Redis misses and the database reads cold product rows from an SSD, latency rises into multiple milliseconds, limiting throughput on flash-sale traffic.',
      internalMechanics: 'RAM is byte-addressable and volatile (power loss clears contents). NAND flash is page-addressable and block-erasable, so SSDs cannot overwrite a single byte in place without copying whole blocks during garbage collection.',
      prosCons: {
        pros: [
          'RAM delivers sub-microsecond latency and high bandwidth for active working sets.',
          'SSDs keep data safe after power loss and cost far less per gigabyte.',
        ],
        cons: [
          'RAM loses all data when power turns off and costs more per gigabyte.',
          'SSDs wear out after limited program-erase cycles and have higher random-read latency.',
        ],
      },
      comparison: {
        labelA: 'DRAM (RAM)',
        labelB: 'NVMe SSD',
        rows: [
          { dimension: 'Typical random latency', optionA: '80 to 100 ns', optionB: '50 to 150 microseconds' },
          { dimension: 'Persistence', optionA: 'Volatile', optionB: 'Non-volatile' },
          { dimension: 'Access unit', optionA: '64-byte cache line', optionB: '4 KB+ flash page' },
          { dimension: 'Connection', optionA: 'CPU memory controller', optionB: 'PCIe bus + FTL controller' },
        ],
      },
      commonMistakes: [
        'Saying SSDs are just slow RAM without mentioning volatility, flash block erasure, and the FTL controller.',
        'Assuming buying a faster NVMe drive eliminates the need for caching hot database records in RAM.',
      ],
      edgeCases: [
        'When a benchmark reads cached data on repeat runs, Linux serves it from the OS page cache in RAM instead of hitting the SSD, making disk speed look falsely fast.',
      ],
      interviewReadyAnswer: 'RAM sits directly on the CPU memory controller and is byte-addressable, so random reads take around 100 nanoseconds. An NVMe SSD sits behind PCIe and a flash controller that maps logical addresses and reads whole 4 KB pages from NAND cells, taking roughly 50 to 150 microseconds. RAM is faster because of proximity, electrical simplicity, and lack of block firmware, while SSDs trade speed for persistence and lower cost per gigabyte.',
      followUps: [
        {
          question: 'If RAM is so much faster, why do computers not use only RAM?',
          answer: 'DRAM is volatile, meaning data vanishes on power loss or crash. It also costs far more per gigabyte and consumes continuous power to refresh capacitors, making it impractical for terabytes of durable storage.',
        },
        {
          question: 'What happens when a server runs out of free RAM while handling requests?',
          answer: 'The operating system either reclaims clean file-cache pages, swaps idle memory pages out to disk (causing severe latency spikes called thrashing), or triggers the out-of-memory (OOM) killer to terminate a process.',
        },
      ],
      relatedLessonIds: ['cpu-memory-storage'],
      relatedQuestionIds: ['cs-0002'],
      references: [],
    },
  },
  {
    id: 'cs-0002',
    slug: 'cpu-cache-lines-and-spatial-locality',
    title: 'CPU Cache Lines and Spatial Locality',
    prompt: 'What is a CPU cache line, and why does iterating through an array run faster than traversing a linked list?',
    subject: 'cs-architecture',
    topic: 'Cache Hierarchy',
    subtopic: 'Cache Lines',
    difficulty: 'intermediate',
    questionType: 'performance_optimization',
    language: 'typescript',
    requiredKnowledge: ['Memory addresses', 'Arrays and linked lists'],
    companies: ['google', 'apple', 'intel', 'bloomberg'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'A cache line is the fixed-size block of memory (typically 64 bytes on x86 and most ARM servers) that the CPU fetches between RAM and cache at one time. Arrays store elements side by side, so reading one element automatically loads neighbors into cache. Linked lists scatter nodes across memory, causing frequent cache misses.',
      simpleExplanation: 'Imagine buying eggs one by one from a store versus grabbing a whole carton. The CPU always fetches a 64-byte carton from RAM. In an array, the next numbers you need sit inside the carton you already picked up. In a linked list, every node forces a fresh trip back to RAM.',
      technicalExplanation: 'When an instruction reads a single 8-byte integer, the cache controller requests the aligned 64-byte line containing that address. That line holds up to eight 64-bit numbers. Sequential traversal exhibits spatial locality and allows the CPU hardware prefetcher to detect the stride and fetch upcoming lines into L1 or L2 cache before the loop asks for them. Pointer chasing in a linked list introduces a data dependency: the CPU cannot compute the next address until the current node arrives from DRAM, stalling execution pipelines.',
      realWorldExample: 'High-frequency trading engines, game physics loops, and analytics databases like DuckDB store column data in packed contiguous buffers instead of scattered heap objects so scans saturate memory bandwidth rather than stalling on L3 misses.',
      codeExample: {
        language: 'typescript',
        title: 'Contiguous Float64Array scan vs scattered object nodes',
        code: `interface Node {
  value: number;
  next: Node | null;
}

const size = 100_000;
const packed = new Float64Array(size);
for (let i = 0; i < size; i++) packed[i] = i;

let arraySum = 0;
for (let i = 0; i < packed.length; i++) {
  arraySum += packed[i]; // Sequential memory reads (8 values per 64-byte line)
}

console.log('Sum:', arraySum);`,
        expectedOutput: 'Sum: 4999950000',
        explanation: 'A Float64Array allocates one contiguous binary buffer. Eight 64-bit floats fit inside a single 64-byte cache line, so each cache fetch serves eight loop iterations.',
        complexity: 'Time: O(n), Space: O(n) with minimal pointer overhead.',
        edgeCases: ['In very large arrays exceeding L3 cache, hardware prefetching keeps throughput high as long as access stays sequential.'],
      },
      prosCons: {
        pros: [
          'Contiguous storage unlocks hardware prefetching and cuts pointer memory overhead.',
          'Fewer cache misses mean dramatically better instructions per cycle.',
        ],
        cons: [
          'Inserting or deleting in the middle of a contiguous array requires shifting elements.',
          'Growing a dynamic array occasionally allocates a larger block and copies items.',
        ],
      },
      commonMistakes: [
        'Assuming two O(n) loops always execute at the same speed in production hardware.',
        'Confusing temporal locality (reusing the same variable soon) with spatial locality (reading nearby bytes).',
      ],
      edgeCases: [
        'On multicore CPUs, two threads updating different variables that sit in the same 64-byte cache line cause false sharing, bouncing ownership between cores and slowing both threads down.',
      ],
      interviewReadyAnswer: 'A cache line is the 64-byte unit the CPU loads from RAM into cache. Because arrays store elements contiguously, fetching one element loads several neighbors and lets the hardware prefetcher stay ahead of the loop. Linked list nodes live at scattered heap addresses, so every pointer dereference risks a 100-nanosecond DRAM stall. That difference in spatial locality makes contiguous arrays much faster in practice even when both are O(n).',
      followUps: [
        {
          question: 'What is false sharing and how do you fix it?',
          answer: 'False sharing happens when two CPU cores modify independent variables placed on the same 64-byte cache line. Cache coherence protocols invalidate and bounce that line back and forth. Fix it by padding hot counters onto separate cache lines or accumulating into thread-local variables first.',
        },
        {
          question: 'Why does row-major vs column-major matrix traversal affect speed?',
          answer: 'In C, Go, or Rust row-major 2D arrays, adjacent columns sit next to each other in RAM. Looping rows in the outer loop and columns in the inner loop reads memory sequentially. Reversing the loops jumps by whole row widths and triggers cache misses on nearly every read.',
        },
      ],
      relatedLessonIds: ['cpu-memory-storage'],
      relatedQuestionIds: ['cs-0001'],
      references: [],
    },
  },
  {
    id: 'cs-0003',
    slug: 'twos-complement-integer-representation',
    title: 'How Two Complement Represents Negative Integers',
    prompt: 'Why do modern computers use two complement to store signed integers instead of a simple sign bit?',
    subject: 'cs-architecture',
    topic: 'Number Systems',
    subtopic: 'Signed Integers',
    difficulty: 'beginner',
    questionType: 'technical_explanation',
    language: 'typescript',
    requiredKnowledge: ['Binary numbers', 'Integer overflow'],
    companies: ['qualcomm', 'intel', 'apple', 'nvidia'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Two complement gives zero a single unique representation and allows the exact same CPU adder circuit to add and subtract both signed and unsigned numbers without special sign-checking hardware.',
      simpleExplanation: 'If you reserve the top bit only for a plus or minus sign, you end up with both +0 and -0, and subtraction needs extra rules. With two complement, you flip every bit of a positive number and add 1 to get its negative version. Adding 5 and -5 then works like normal addition and naturally gives 0.',
      technicalExplanation: 'In an n-bit two complement integer, the most significant bit carries negative weight (-2^(n-1)), while the remaining bits carry positive powers of two. For 8 bits, the range is -128 to +127. Negating any number x (except -128) computes (~x + 1) modulo 2^n. Because modular arithmetic wraps cleanly around 2^n, the ALU performs subtraction A - B simply by computing A + (~B + 1).',
      stepByStep: [
        'Write +5 in 8-bit binary: 00000101.',
        'Invert every bit (one complement): 11111010.',
        'Add 1 to get -5 in two complement: 11111011.',
        'Verify: 00000101 + 11111011 = 100000000; discard the carry bit leaving 00000000 (0).',
      ],
      realWorldExample: 'Network protocols, file formats, and financial ledger counters depend on fixed-width signed integers. Misunderstanding signed 32-bit limits caused classic overflow bugs when counters crossed 2,147,483,647 and wrapped into negative values.',
      codeExample: {
        language: 'typescript',
        title: 'Inspecting 8-bit two complement values',
        code: `function toInt8Binary(n: number): string {
  const byte = n & 0xff;
  return byte.toString(2).padStart(8, '0');
}

console.log(' 5:', toInt8Binary(5));
console.log('-5:', toInt8Binary(-5));
console.log('-1:', toInt8Binary(-1));
console.log('Check sum mod 256:', ((5 & 0xff) + (-5 & 0xff)) & 0xff);`,
        expectedOutput: ` 5: 00000101
-5: 11111011
-1: 11111111
Check sum mod 256: 0`,
        explanation: 'Bitwise masking with 0xff isolates the lowest 8 bits, revealing how JavaScript engines and CPUs represent negative integers internally.',
        complexity: 'Time: O(1), Space: O(1).',
        edgeCases: ['In 8-bit two complement, negating -128 overflows back to -128 because +128 cannot be represented.'],
      },
      commonMistakes: [
        'Thinking the range of an 8-bit signed integer is -127 to +127 instead of -128 to +127.',
        'Forgetting that negating the minimum signed value (INT_MIN) causes signed integer overflow in C and C++.',
      ],
      edgeCases: [
        'In C and C++, signed integer overflow is undefined behavior, allowing compilers to optimize away naive overflow checks like `if (x + 1 < x)`.',
      ],
      interviewReadyAnswer: 'Two complement assigns negative weight to the most significant bit, giving an asymmetric range like -128 to +127 for 8 bits. Computers use it because there is only one representation of zero and the exact same binary adder circuit handles both positive and negative numbers by wrapping modulo 2^n.',
      followUps: [
        {
          question: 'Why does -1 appear as all 1 bits in binary?',
          answer: 'In 8-bit two complement, adding 1 to 11111111 wraps modulo 256 to 00000000. Therefore 11111111 behaves as -1.',
        },
        {
          question: 'What is the difference between arithmetic and logical right shift?',
          answer: 'A logical right shift fills vacated high bits with 0 (used for unsigned values). An arithmetic right shift copies the sign bit so negative numbers stay negative when divided by powers of two.',
        },
      ],
      relatedLessonIds: ['cpu-memory-storage'],
      relatedQuestionIds: ['cs-0001'],
      references: [],
    },
  },
  {
    id: 'cs-0004',
    slug: 'cpu-instruction-pipelining-and-branch-prediction',
    title: 'Instruction Pipelining and Branch Prediction',
    prompt: 'How do CPU pipelining and branch prediction increase throughput, and why does a mispredicted branch hurt performance?',
    subject: 'cs-architecture',
    topic: 'CPU Pipeline',
    subtopic: 'Branch Prediction',
    difficulty: 'advanced',
    questionType: 'technical_explanation',
    requiredKnowledge: ['Instruction cycle', 'CPU stages'],
    companies: ['intel', 'nvidia', 'apple', 'qualcomm'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Pipelining overlaps the fetch, decode, execute, memory, and write-back stages of multiple instructions like an assembly line so a CPU completes roughly one instruction per cycle. Branch prediction guesses which path an `if` statement will take so the pipeline stays full; a wrong guess forces the CPU to flush partial work and restart.',
      simpleExplanation: 'Think of doing laundry with one washer and one dryer. If you wait for the first load to completely finish drying before starting the next wash, both machines sit idle half the time. Pipelining runs both at once. Branch prediction is guessing which shirt goes next before the previous wash ends; if you guess wrong, you throw away the prep work and start over.',
      technicalExplanation: 'Modern out-of-order processors have pipelines 14 to 20 stages deep. Conditional branches create control hazards because the CPU does not know the next instruction address until the condition evaluates several stages later. Hardware branch predictors maintain branch history tables (BHT) and pattern history tables to predict outcomes speculatively with 95 to 99 percent accuracy on predictable loops. On misprediction, the processor discards all speculatively executed instructions, restores architectural state, and refills the pipeline, wasting 15 to 20 cycles per miss.',
      realWorldExample: 'Iterating over a sorted array with `if (x >= 128) sum += x` runs several times faster than the exact same loop on unsorted random numbers because the branch predictor accurately predicts the unbroken streak of false values followed by true values.',
      prosCons: {
        pros: [
          'Dramatically raises instruction throughput without doubling clock frequency.',
          'Correctly predicted branches cost almost zero overhead.',
        ],
        cons: [
          'Deep pipelines pay steep flush penalties when branches behave unpredictably.',
          'Speculative execution created side-channel security vulnerabilities such as Spectre.',
        ],
      },
      commonMistakes: [
        'Assuming clock speed in GHz alone determines real CPU speed while ignoring IPC (instructions per cycle) and pipeline stalls.',
        'Claiming sorting data makes the `if` statement do less arithmetic instead of explaining branch predictability.',
      ],
      edgeCases: [
        'Branchless bit tricks or conditional move (`CMOV`) instructions avoid flush penalties on uniformly random conditions, though they can hurt when the branch is 99 percent predictable.',
      ],
      interviewReadyAnswer: 'Pipelining runs different stages of several instructions in parallel, boosting throughput close to one instruction per cycle. When the CPU encounters a branch, it uses a hardware branch predictor to keep fetching speculatively without stalling. A misprediction wastes 15 to 20 cycles flushing in-flight work and refilling the pipeline, which is why predictable branches run far faster than random ones.',
      followUps: [
        {
          question: 'What are the three classic types of pipeline hazards?',
          answer: 'Structural hazards (two stages need the same hardware unit), data hazards (an instruction depends on a result not yet written back), and control hazards (branches changing the instruction stream).',
        },
        {
          question: 'How does speculative execution relate to Spectre vulnerabilities?',
          answer: 'Even when a wrong-path speculative instruction is flushed and never commits architecturally, its memory accesses can leave traces in CPU caches that an attacker measures via timing side channels.',
        },
      ],
      relatedLessonIds: ['cpu-memory-storage'],
      relatedQuestionIds: ['cs-0002'],
      references: [],
    },
  },
  {
    id: 'cs-0005',
    slug: 'numa-architecture-and-tail-latency',
    title: 'NUMA Architecture and Cross-Socket Memory Latency',
    prompt: 'What is NUMA (Non-Uniform Memory Access) in multi-socket servers, and how can misconfigured thread placement cause unexpected tail latency?',
    subject: 'cs-architecture',
    topic: 'Memory Hierarchy',
    subtopic: 'NUMA',
    difficulty: 'expert',
    questionType: 'architecture',
    requiredKnowledge: ['Multicore CPUs', 'DRAM memory controllers'],
    companies: ['intel', 'nvidia', 'oracle', 'cloudflare'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'NUMA divides a multi-socket server into nodes where each CPU socket has fast direct access to its locally attached DRAM and slower indirect access to another socket memory over an interconnect link. If threads migrate across sockets or allocate memory on the wrong node, memory latency increases and interconnect saturation raises p99 latency.',
      simpleExplanation: 'Imagine two chefs sharing a big kitchen, each standing next to their own fridge. Grabbing food from their own fridge is quick. Reaching across the kitchen to the other chef fridge takes longer and blocks the aisle when both reach across at once.',
      technicalExplanation: 'On a dual-socket server, each socket contains cores, caches, and an integrated memory controller attached to half the physical DIMMs. Local memory access traverses only the local controller (roughly 80 ns). Remote access crosses the inter-socket fabric (such as UPI on Intel or Infinity Fabric on AMD), adding 40 to 80 percent extra latency and reducing peak sustained bandwidth. Linux uses a first-touch allocation policy by default: a memory page is allocated on the NUMA node of the thread that writes to it first. If one initialization thread touches a huge database buffer pool before worker threads start on another socket, half your fleet pays remote-access penalties permanently.',
      realWorldExample: 'High-throughput database engines (PostgreSQL, ScyllaDB) and packet-processing systems pin worker threads to specific CPU cores and partition memory pools per NUMA node (`numactl`) to keep memory reads local and preserve predictable p99 latency.',
      prosCons: {
        pros: [
          'Allows servers to scale beyond single-socket memory channel and DIMM capacity limits.',
          'Delivers high aggregate memory bandwidth when threads stay node-local.',
        ],
        cons: [
          'Complicates memory placement and thread scheduling.',
          'Bad first-touch initialization quietly halves effective bandwidth under load.',
        ],
      },
      commonMistakes: [
        'Assuming all 512 GB of RAM in a dual-socket server has equal latency from every CPU core.',
        'Pre-allocating and zeroing giant shared caches on a single startup thread without interleaving or per-node sharding.',
      ],
      edgeCases: [
        'When one NUMA node exhausts local free pages while the other still has plenty, Linux kernel zone reclamation can stall or trigger early OOM behavior unless configured cleanly.',
      ],
      interviewReadyAnswer: 'In multi-socket servers, each CPU socket owns local RAM and reaches other sockets over an interconnect. Local DRAM is fast; remote DRAM costs extra latency and contends on the interconnect. If a startup thread allocates buffers on node 0 while worker threads run on node 1, throughput drops and p99 latency climbs. Databases avoid this by pinning threads per node, partitioning memory pools, or using `numactl` interleaving.',
      followUps: [
        {
          question: 'When is `numactl --interleave=all` better than strict local pinning?',
          answer: 'For legacy monolithic processes whose threads freely read one huge shared memory pool (like a single unsharded database buffer cache), interleaving spreads pages evenly across sockets so one node does not exhaust memory and stall early.',
        },
        {
          question: 'How does share-nothing architecture (like ScyllaDB) exploit NUMA?',
          answer: 'Each CPU core owns its own shard of data, memory allocator, and network queue without sharing mutable state across sockets, virtually eliminating remote memory traffic and cross-socket lock contention.',
        },
      ],
      relatedLessonIds: ['cpu-memory-storage'],
      relatedQuestionIds: ['cs-0002', 'cs-0004'],
      references: [],
    },
  },
  {
    id: 'cs-0006',
    slug: 'amortized-time-dynamic-array-resizing',
    title: 'Amortized O(1) Analysis of Dynamic Array Appends',
    prompt: 'Why is appending to a dynamic array (`ArrayList`, `std::vector`, JS `Array`) considered O(1) amortized even though resizing copies all N elements in O(N)?',
    subject: 'cs-architecture',
    topic: 'Complexity & Memory',
    subtopic: 'Amortized Analysis',
    difficulty: 'beginner',
    questionType: 'mathematical',
    requiredKnowledge: ['Big O', 'Geometric series', 'Memory allocation'],
    companies: ['google', 'apple', 'nvidia', 'microsoft'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Geometric growth (doubling capacity 1 -> 2 -> 4 -> 8 -> ... -> N) means expensive O(N) copies happen exponentially rarely. Summing total copied elements over N appends gives `1 + 2 + 4 + ... + N < 2N`, so dividing total work across N appends yields strictly O(1) amortized work per push.',
      simpleExplanation: 'Moving into a twice-as-big apartment only once every couple years averages out to almost zero moving time per day. Moving one single extra box every week costs far more overall.',
      technicalExplanation: 'Compare doubling vs fixed `+K` expansion: growing linearly by `+10` triggers `N/10` full copies, summing to `O(N^2)` total work (`O(N)` amortized per append!). Note the real-time latency nuance too: O(1) *amortized* still produces an occasional O(N) pause spike on the single push that triggers allocation and memcpy, which matters in ultra-low-latency audio or HFT loops unless capacity is pre-reserved upfront (`reserve(N)`).',
      realWorldExample: 'Calling `vec.reserve(count)` in Rust/C++ or pre-sizing slices in Go removes tail copy spikes during hot ingestion.',
      commonMistakes: [
        'Confusing O(1) amortized with O(1) strict worst-case latency on every single call.',
        'Growing capacity linearly (`+100`) and accidentally paying quadratic O(N^2) copy time.',
      ],
      edgeCases: [
        'Shrinking immediately at 50% full causes O(N) thrashing on push/pop boundary alternation; wait until 25% full to halve capacity.',
      ],
      interviewReadyAnswer: 'Doubling capacity makes copies sum to `< 2N` across N pushes (`1+2+4+...+N`), giving O(1) amortized cost. Linear `+K` growth degrades to O(N^2). Pre-reserve capacity when worst-case single-push latency spikes matter.',
      followUps: [
        { question: 'Why shrink at 25% occupancy instead of 50%?', answer: 'Hysteresis prevents immediate double/halve thrashing on alternating push/pop sequences right at the boundary.' },
        { question: 'What growth factor do many runtimes pick besides 2x?', answer: 'Factors around 1.5x reclaim freed prior chunks more effectively while keeping amortized O(1) pushes.' },
      ],
      relatedLessonIds: ['cpu-memory-storage'],
      relatedQuestionIds: ['cs-0007'],
      references: [],
    },
  },
  {
    id: 'cs-0007',
    slug: 'hash-table-collision-resizing-cache-locality',
    title: 'How Hash Tables Stay O(1) & When They Degrade to O(N)',
    prompt: 'Walk through hash table internals: load factor, chaining vs open addressing, cache locality, resizing, and worst-case O(N) collision attacks.',
    subject: 'cs-architecture',
    topic: 'Memory & Data Structures',
    subtopic: 'Hash Tables',
    difficulty: 'intermediate',
    questionType: 'conceptual',
    requiredKnowledge: ['CPU caches', 'Hashing', 'Load factor'],
    companies: ['google', 'meta', 'apple', 'cloudflare'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Hash tables map keys through a hash function into array buckets, resizing geometrically whenever load factor (`size / buckets`) crosses a threshold (~0.7-0.75) to keep expected lookups O(1). Separate chaining links collisions per bucket; open addressing (linear/quadratic/Robin Hood probing) packs entries contiguously for superior CPU cache locality. Poor hashes or adversarial collision inputs degrade lookups to O(N) unless randomized hashing (SipHash) or treeified buckets defend against it.',
      simpleExplanation: 'Think of coat hooks numbered 0-99. A good ticket rule spreads coats evenly so grabbing yours takes one step. A terrible rule hangs every winter coat on hook #3, turning pickup into digging through a giant pile.',
      technicalExplanation: 'Modern engines favor cache-friendly flat probing tables (SwissTable/Abseil, Go maps, Python dicts) storing compact metadata control bytes checked via SIMD to minimize L1/L2 cache misses compared to pointer-chasing linked lists in separate chaining. Under malicious HTTP query-parameter flood attacks (HashDoS), predictable hashes let attackers force every key into one bucket pegging CPU at 100%; languages mitigate this using randomized per-process seeded hashes (SipHash in Rust/Python/Ruby) or Java HashMap treeifying long chains (>8) into balanced Red-Black trees (O(log N) worst case).',
      realWorldExample: 'Go randomizes map iteration order and hash seeds per process specifically to eliminate reliance on accidental bucket order and blunt collision attacks.',
      commonMistakes: [
        'Mutating an object field used in `hashCode()` after inserting it into a map/set, losing the key forever.',
        'Claiming hash tables guarantee O(1) strictly in the worst case without collision defenses.',
      ],
      edgeCases: [
        'Tombstone accumulation in open addressing slows failed lookups until compaction/rehash clears deleted slots.',
      ],
      interviewReadyAnswer: 'Load-factor-triggered geometric resizing preserves O(1) average lookup. Open addressing beats chaining on CPU cache locality; randomized hash seeds (SipHash) or bucket treeification guard against O(N) adversarial collision attacks.',
      followUps: [
        { question: 'Why must equal objects produce identical hash codes?', answer: 'Lookup probes the bucket for `hash(key)` first; differing hashes send equal keys to completely different buckets.' },
        { question: 'What is a tombstone in open addressing?', answer: 'A marker preserving probe chains on delete so searches for keys placed further down do not stop prematurely.' },
      ],
      relatedLessonIds: ['cpu-memory-storage'],
      relatedQuestionIds: ['cs-0006'],
      references: [],
    },
  },
];
