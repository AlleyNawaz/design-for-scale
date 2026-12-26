import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const FOUNDATIONS_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-001',
    domainId: 'DOM-01',
    courseId: 'CRS-01',
    moduleId: 'MOD-01-01',
    lessonType: 'conceptual',
    difficulty: 'Beginner',
    estimatedMinutes: 45,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: [],
    relatedLessonIds: ['LES-002', 'LES-004', 'LES-007'],
    prevLessonId: null,
    nextLessonId: 'LES-002',
    legacyLessonId: 'cpu-memory-storage',
    tags: ['cpu', 'ram', 'storage', 'hardware', 'peripherals'],
    title: 'How CPU, RAM, Storage and Peripherals Run a Program',
    summary:
      'Trace what physically happens inside a computer when you open an app, from reading bytes off an SSD into volatile RAM to executing instructions on the CPU.',
    outcomePreview:
      'By the end, you will distinguish persistent storage from volatile RAM and explain why opening an app takes time while switching tabs feels instant.',
    whyItMatters:
      'Many beginner bugs and performance problems come from mixing up memory and storage. When a developer wonders why data disappeared after a restart, why an app slows down when RAM fills up, or why saving large files stalls a request, the answer lives in how the CPU, RAM, storage, and input/output devices divide work.',
    learningObjectives: [
      'Trace where a program file lives on storage versus inside RAM after launch.',
      'Explain why RAM is volatile and orders of magnitude faster than SSD or HDD storage.',
      'Identify the distinct roles of CPU, RAM, storage, and peripherals during a user action.',
    ],
    prerequisiteReview: [],
    coreExplanation: {
      intuition:
        'Imagine cooking at a kitchen desk. Your pantry (storage: SSD or HDD) holds all recipes and ingredients permanently, even when the kitchen lights turn off. Your countertop (RAM) holds only the ingredients you are using right now. You (the CPU) actually chop, mix, and decide what happens next. If the countertop runs out of room, you constantly walk back and forth to the pantry, and everything slows down.',
      definition:
        'A modern general-purpose computer executes software by storing programs and data persistently on storage drives, copying the active working parts into fast volatile Random Access Memory (RAM), and letting the Central Processing Unit (CPU) read instructions from RAM to transform data and talk to peripheral devices (keyboard, screen, network card).',
      keyTerms: [
        { term: 'CPU', meaning: 'The processor chip that fetches instructions, performs arithmetic and logic, and directs data movement.' },
        { term: 'RAM (Main Memory)', meaning: 'Fast, temporary memory holding active programs and data. Contents vanish when power is lost.' },
        { term: 'Persistent Storage (SSD/HDD)', meaning: 'Non-volatile drives that retain files, photos, databases, and operating systems without power.' },
        { term: 'Peripheral / I/O Device', meaning: 'Hardware that inputs or outputs data, such as a keyboard, monitor, speaker, or network card.' },
      ],
      mechanics: [
        'Because CPUs operate at billions of cycles per second, they cannot wait for a storage drive on every single instruction. RAM sits electrically close to the CPU and delivers bytes roughly a thousand times faster than a random NVMe SSD read, and tens of thousands of times faster than a spinning hard drive seek.',
        'When a computer shuts down, electrical charge drains from DRAM capacitors inside RAM, wiping its contents. Files survive only because the operating system wrote them to persistent flash cells (SSD) or magnetic platters (HDD).',
        'Peripherals communicate through standardized buses (such as PCIe and USB) and controllers. When you press a key, the keyboard controller sends a signal so the operating system can deliver that character to the active program sitting in RAM.',
      ],
      internalSteps: [
        'You click or run an application located inside persistent storage.',
        'The operating system asks the filesystem to locate the executable file blocks on disk.',
        'The OS allocates memory space in RAM and copies the program code and initial data from storage into RAM.',
        'The OS tells the CPU where the first instruction sits in RAM.',
        'The CPU executes instructions in a loop, updating values in RAM and sending drawing commands to the display or packets to the network card.',
        'When you click Save, the program asks the OS to write the modified data from RAM back to persistent storage.',
      ],
      formulasOrRules: [
        'Approximate latency gap (typical order of magnitude): L1 CPU cache (~1 ns) << RAM (~100 ns) << NVMe SSD (~100 us) << HDD seek (~5 to 10 ms).',
      ],
    },
    diagrams: [
      {
        id: 'diag-les001-datapath',
        kind: 'architecture',
        title: 'Program launch and runtime data path',
        caption: 'An executable starts on persistent storage, loads into RAM, and runs continuously on the CPU while talking to I/O devices.',
        explanation: 'Notice that the CPU executes instructions out of RAM (and its tiny on-chip caches), never directly off an SSD. Storage supplies durable copies on launch and accepts durable saves.',
        items: [
          { label: 'Persistent Storage (SSD / HDD)', detail: 'Holds files & OS with power off', tone: 'warn' },
          { label: 'Operating System Loader', detail: 'Reads file, allocates memory', tone: 'default' },
          { label: 'Main Memory (RAM)', detail: 'Fast volatile active workspace', tone: 'accent' },
          { label: 'CPU Cores + Caches', detail: 'Executes instructions (~ns)', tone: 'ok' },
          { label: 'Peripherals (Display / NIC)', detail: 'Shows pixels, sends network bytes', tone: 'default' },
        ],
      },
      {
        id: 'diag-les001-compare',
        kind: 'comparison',
        title: 'Storage versus memory properties',
        caption: 'Side-by-side trade-offs explaining why computers need both fast RAM and persistent storage.',
        explanation: 'No single consumer technology is simultaneously ultra-fast, cheap per gigabyte, and durable, so machines layer storage and memory together.',
        table: {
          headers: ['Layer', 'Volatile?', 'Typical Size', 'Relative Speed', 'Primary Role'],
          rows: [
            ['CPU Cache (L1-L3)', 'Yes', 'KB to tens of MB', 'Fastest (~1 to 15 ns)', 'Very hot instructions and numbers'],
            ['RAM (DRAM)', 'Yes', '8 to 128 GB', 'Fast (~100 ns)', 'Running programs and active data'],
            ['NVMe SSD', 'No', '256 GB to 8 TB', 'Slower (~100 us random)', 'OS, apps, databases, saved files'],
            ['Spinning HDD', 'No', '1 to 20 TB', 'Slowest (~5 to 10 ms seek)', 'Bulk backups and cold archives'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Opening a document editor, typing, and losing power',
        scenario: 'A student opens a note app, writes 500 words without saving, and then accidentally unplugs a desktop PC with no battery.',
        steps: [
          'Before typing, the editor binary lives on the SSD. Launching copies active code into RAM.',
          'Every keystroke arrives from the keyboard peripheral, travels through the OS, and appends characters inside the editor buffer in RAM.',
          'Because Save was never clicked (and assuming no auto-save wrote a recovery file to SSD), the new 500 words exist only as electrical charges in RAM.',
          'Power cuts off: RAM loses charge instantly. After reboot, the SSD still holds the old saved file, so the unsaved 500 words are gone.',
        ],
        conclusion: 'Durability happens only when bytes are flushed to non-volatile storage, not merely modified in program memory.',
      },
    ],
    codeExamples: [
      {
        title: 'Inspecting memory hierarchy sizes with latency intuition',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const latenciesNs = {
  l1Cache: 1,
  ram: 100,
  nvmeSsd: 100_000,
  hddSeek: 8_000_000,
};

console.log('RAM vs L1:', latenciesNs.ram / latenciesNs.l1Cache + 'x slower');
console.log('NVMe vs RAM:', latenciesNs.nvmeSsd / latenciesNs.ram + 'x slower');
console.log('HDD vs RAM:', latenciesNs.hddSeek / latenciesNs.ram + 'x slower');`,
        explanation: [
          'All numbers are converted into the same unit (nanoseconds) so ratios remain accurate.',
          'Typical values illustrate orders of magnitude rather than one exact hardware vendor model.',
          'Even fast NVMe flash is roughly 1,000x slower per random read than main memory.',
        ],
        expectedOutput: `RAM vs L1: 100x slower
NVMe vs RAM: 1000x slower
HDD vs RAM: 80000x slower`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Understanding where data lives explains everyday engineering tools and system bottlenecks.',
      realSystems: [
        { system: 'Databases (PostgreSQL / MySQL)', howUsed: 'Keep hot index and table pages cached in RAM (buffer pool) while writing committed changes durably to SSD logs.' },
        { system: 'Web Browsers', howUsed: 'Hold open tabs, DOM trees, and JavaScript objects in RAM; having too many tabs pushes inactive memory to disk swap and causes stutters.' },
      ],
    },
    tradeoffs: {
      benefits: ['Layering fast small RAM over large durable storage delivers both responsive apps and safe persistence at reasonable cost.'],
      costsAndLimits: ['Programs must explicitly save state to survive power loss.', 'Moving large files repeatedly between disk and RAM consumes I/O bandwidth and CPU time.'],
      whenToUse: ['Keep frequently read, temporary, or working-set data in RAM.', 'Keep user data, audit logs, and authoritative records on persistent storage.'],
      whenNotToUse: ['Do not rely on RAM alone for payments, messages, or records that must survive crashes or restarts.'],
      alternatives: [
        { option: 'Pure RAM state', strengths: 'Fastest access', weaknesses: 'Lost on crash or reboot', bestFor: 'Temporary caches and UI state' },
        { option: 'Disk-backed writes', strengths: 'Survives power loss', weaknesses: 'Higher write latency', bestFor: 'Orders, documents, user accounts' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Confusing free disk space with free RAM.',
        whyItHappens: 'Both are measured in gigabytes (GB), so beginners assume having 400 GB free on an SSD prevents out-of-memory crashes.',
        howToAvoid: 'Track RAM (working memory) and disk (persistent space) separately in monitoring and debugging.',
      },
      {
        mistake: 'Assuming saving a variable in code saves it permanently.',
        whyItHappens: 'Variables live in process RAM unless explicitly written to a file, database, or remote store.',
        howToAvoid: 'Always trace where durable state is persisted before acknowledging user saves.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'A desktop computer loses power suddenly. Which location retains its contents after reboot?',
        options: ['CPU registers', 'Main RAM (DRAM)', 'NVMe SSD storage', 'L1 data cache'],
        correctIndex: 2,
        explanation: 'Registers, L1 cache, and DRAM are volatile and clear without power. NVMe SSD flash storage retains data persistently.',
      },
      {
        id: 'q2',
        question: 'Why does an operating system copy a program into RAM instead of running instructions straight off a spinning hard drive?',
        options: [
          'Hard drives already execute instructions, so RAM only stores the process name',
          'RAM delivers instructions vastly faster so the CPU does not constantly stall waiting for mechanical seeks',
          'CPUs can fetch one instruction per disk rotation, which is enough for interactive programs',
          'Copying into RAM is required only so the compiler can rewrite the binary',
        ],
        correctIndex: 1,
        explanation: 'Random HDD seeks take milliseconds while RAM responds in ~100 nanoseconds, tens of thousands of times faster.',
      },
      {
        id: 'q3',
        question: 'A server has 300 GB free on its SSD, yet a program crashes with "Out of Memory". What happened?',
        options: [
          'The CPU ran out of arithmetic instructions',
          'The program exhausted allocated RAM (working memory), not persistent disk space',
          'The network cable disconnected',
          'The monitor resolution was too high',
        ],
        correctIndex: 1,
        explanation: 'Out-of-memory errors occur when active process memory exceeds available RAM/limits, independent of free disk capacity.',
      },
    ],
    exercises: [
      {
        id: 'ex-les001-1',
        title: 'Classify five everyday artifacts by memory vs storage',
        prompt: 'For each item, decide whether it primarily lives in RAM, persistent storage, or moves through both, and explain what happens if power fails immediately: (1) an unsent chat draft, (2) a downloaded PDF, (3) active browser tabs, (4) a completed bank transfer record, (5) keyboard input before the app handles it.',
        requirements: ['Classify all 5 items.', 'State power-loss outcome for each item.'],
        hints: ['Ask yourself: was an explicit write/flush completed to disk or a remote database?'],
        evaluationCriteria: ['Accurate RAM vs persistent storage distinction.', 'Correct explanation of durability vs volatility.'],
        solution: '1) Unsent draft: RAM (lost unless app auto-saves drafts locally or to server).\n2) Downloaded PDF: persistent storage (survives reboot).\n3) Active tabs: RAM (closed on power loss unless browser restores saved session URLs from disk).\n4) Completed transfer: persistent DB storage (must survive crashes).\n5) Keypress in flight: peripheral buffer/RAM (lost on sudden power cut).',
      },
    ],
    interviewConnection: {
      summary: 'Interviewers rarely ask beginners to recite hardware specs, but they constantly test whether you understand RAM vs SSD vs network gaps when discussing caching, databases, and latency.',
      qbankSubjects: ['cs-architecture'],
      commonPrompts: [
        'Explain the difference between RAM and SSD storage in terms of latency and volatility.',
        'Why does an app slow down drastically once it starts swapping memory to disk?',
      ],
      followUps: ['How does a database make RAM caching safe against power loss? (Write-Ahead Logging)'],
    },
    furtherLearning: [
      { title: 'Binary, Hexadecimal, Bits, Bytes and Integer Representation', reason: 'Learn how text, numbers, and instructions are actually stored as bits in RAM and storage.', lessonId: 'LES-002' },
      { title: 'Registers, ALU, Control Unit and the Fetch-Decode-Execute Cycle', reason: 'Zoom inside the CPU chip itself to watch one instruction execute.', lessonId: 'LES-007' },
    ],
    references: [
      { title: 'MDN: How computers work (Hardware foundations)', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards', kind: 'doc', note: 'Supplementary web-platform overview of client machines and resources.' },
      { title: 'OSTEP Chapter 2: Introduction to Operating Systems', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/intro.pdf', kind: 'book', note: 'Free textbook chapter explaining how the OS virtualizes CPU, memory, and persistence.' },
    ],
  },
  {
    id: 'LES-002',
    domainId: 'DOM-01',
    courseId: 'CRS-01',
    moduleId: 'MOD-01-01',
    lessonType: 'conceptual',
    difficulty: 'Beginner',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-001'],
    relatedLessonIds: ['LES-003', 'LES-007', 'LES-013'],
    prevLessonId: 'LES-001',
    nextLessonId: 'LES-003',
    labId: 'cpu-architecture',
    tags: ['binary', 'hexadecimal', 'bits', 'bytes', 'two-complement', 'overflow'],
    title: 'Binary, Hexadecimal, Bits, Bytes and Integer Representation',
    summary:
      'Learn why computers represent everything in base-2 bits, group bytes in base-16 hexadecimal, and encode negative integers with two complement without bugs.',
    outcomePreview:
      'You will convert values between decimal, binary, and hexadecimal confidently and explain why integer overflow wraps around.',
    whyItMatters:
      'Every number, IP address, file permission, color code, and memory pointer in software ultimately rests on binary bits grouped into bytes. Understanding binary and overflow explains real defects such as negative timestamps, broken bit flags, and the historic Year 2038 32-bit problem.',
    learningObjectives: [
      'Convert non-negative integers accurately between decimal, binary, and hexadecimal.',
      'Calculate the range of unsigned and signed integers for a given bit width.',
      'Explain how two complement represents negative numbers and why overflow occurs.',
    ],
    prerequisiteReview: [
      { concept: 'RAM and Storage', recap: 'Hardware stores data as electrical states in memory cells or persistent flash cells.', lessonId: 'LES-001' },
    ],
    coreExplanation: {
      intuition:
        'Digital circuits are simplest and most reliable when they only distinguish two voltage levels: off (0) and on (1). Counting with only two symbols works just like decimal (base 10), except each place value doubles (1, 2, 4, 8, 16, 32, 64, 128) instead of multiplying by ten.',
      definition:
        'A bit is a single binary digit (0 or 1). Eight bits form one byte (256 distinct patterns, 0 to 255). Hexadecimal (base 16: 0-9, A-F) compresses four bits into one readable character, so any byte fits neatly into two hex digits (00 to FF).',
      keyTerms: [
        { term: 'Bit', meaning: 'Smallest unit of digital information holding either 0 or 1.' },
        { term: 'Byte', meaning: 'Standard group of 8 bits, representing 2^8 = 256 possible values.' },
        { term: 'Hexadecimal', meaning: 'Base-16 notation using 0-9 and A-F; one hex digit equals exactly 4 bits.' },
        { term: 'Two Complement', meaning: 'Standard binary encoding for signed integers: invert bits and add 1 to negate.' },
      ],
      mechanics: [
        'Each unsigned bit width N holds 2^N distinct patterns, covering 0 through 2^N - 1.',
        'Signed N-bit integers using two complement split those same patterns cleanly: non-negative values take 0 to 2^(N-1) - 1, and negative values take -2^(N-1) to -1. Only one zero exists, and ordinary binary addition hardware works identically for positive and negative numbers.',
        'Because hardware registers have fixed width (like 8, 32, or 64 bits), adding 1 to the maximum value cannot grow a new bit out of thin air; the result overflows and wraps modulo 2^N (or traps/clamps depending on language rules).',
      ],
      internalSteps: [
        'To convert decimal 42 to binary: subtract largest powers of 2 -> 32 + 8 + 2 = 00101010.',
        'To convert 00101010 to hex: split into 4-bit nibbles 0010 (2) and 1010 (A) -> 0x2A.',
        'To encode -5 in 8-bit two complement: start with +5 (00000101), flip bits (11111010), add 1 -> 11111011 (0xFB).',
      ],
      formulasOrRules: [
        'Unsigned N-bit range: 0 to (2^N - 1). For 8 bits: 0 to 255.',
        'Signed N-bit two complement range: -2^(N-1) to (2^(N-1) - 1). For 8 bits: -128 to +127.',
        'Units note: 1 KiB = 1,024 bytes (base-2) vs 1 KB = 1,000 bytes (SI decimal).',
      ],
    },
    diagrams: [
      {
        id: 'diag-les002-byte',
        kind: 'memory',
        title: 'One 8-bit byte holding decimal 42 (0x2A)',
        caption: 'Place values double from right (2^0 = 1) to left (2^7 = 128). Summing the 1 bits yields 32 + 8 + 2 = 42.',
        explanation: 'The top 4 bits (0010) form hex digit 2, and the bottom 4 bits (1010) form hex digit A (10). That exact 4-to-1 grouping is why engineers read memory dumps in hex instead of long strings of 0s and 1s.',
        items: [
          { label: '128: 0', detail: 'bit 7 (sign if signed)', tone: 'default' },
          { label: '64: 0', detail: 'bit 6', tone: 'default' },
          { label: '32: 1', detail: 'bit 5 (+32)', tone: 'accent' },
          { label: '16: 0', detail: 'bit 4', tone: 'default' },
          { label: '8: 1', detail: 'bit 3 (+8)', tone: 'ok' },
          { label: '4: 0', detail: 'bit 2', tone: 'default' },
          { label: '2: 1', detail: 'bit 1 (+2)', tone: 'ok' },
          { label: '1: 0', detail: 'bit 0', tone: 'default' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Why an 8-bit signed counter turns negative after 127',
        scenario: 'A compact sensor stores temperature readings inside a signed 8-bit integer (int8).',
        steps: [
          'The current value is +127, written in binary as 01111111.',
          'Adding 1 carries across all seven lower bits, producing 10000000.',
          'In signed two complement, a leading 1 bit means negative. Inverting 10000000 gives 01111111, plus 1 equals 10000000 (128), so the value reads as -128!',
        ],
        conclusion: 'Fixed-width integers wrap silently in wraparound arithmetic unless you pick a wider type (like int32/int64) or check bounds before adding.',
      },
    ],
    codeExamples: [
      {
        title: 'Base conversion and 8-bit two complement wraparound',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const n = 42;
console.log('binary:', n.toString(2).padStart(8, '0'));
console.log('hex:', '0x' + n.toString(16).toUpperCase());

const signed = new Int8Array([127]);
signed[0] += 1;
console.log('int8 127 + 1 =', signed[0]);

const unsigned = new Uint8Array([255]);
unsigned[0] += 1;
console.log('uint8 255 + 1 =', unsigned[0]);`,
        explanation: [
          'toString(2) and toString(16) format a number in binary and hexadecimal.',
          'Int8Array and Uint8Array enforce real fixed 8-bit hardware widths in JavaScript.',
          'Adding 1 past 127 wraps signed int8 to -128; adding 1 past 255 wraps unsigned uint8 to 0.',
        ],
        expectedOutput: `binary: 00101010
hex: 0x2A
int8 127 + 1 = -128
uint8 255 + 1 = 0`,
        executionVerified: true,
        commonWrongCode: {
          code: `const mid = (low + high) / 2; // In 32-bit int languages: low + high can overflow`,
          whyItFails: 'When low and high are large positive 32-bit integers, low + high exceeds 2,147,483,647 and turns negative. Write low + Math.floor((high - low) / 2) instead.',
        },
      },
    ],
    practicalApplication: {
      summary: 'Binary and hexadecimal appear directly across daily backend, web, and systems engineering.',
      realSystems: [
        { system: 'Unix File Permissions & Bit Flags', howUsed: 'rwxr-xr-x packs read/write/execute rights into 3 octal/binary bits per group (chmod 755).' },
        { system: 'Web Colors & Memory Addresses', howUsed: 'CSS #FF8800 specifies 3 hex bytes (red 255, green 136, blue 0); debuggers display 64-bit pointers in hex.' },
      ],
    },
    tradeoffs: {
      benefits: ['Compact fixed-width integers run in one CPU instruction and save massive RAM in arrays and database columns.'],
      costsAndLimits: ['Fixed widths risk silent overflow if data grows past initial estimates (e.g., 32-bit auto-increment IDs hitting ~2.1B rows).'],
      whenToUse: ['Use 64-bit signed integers (BIGINT) for growing database IDs and Unix timestamps (ms or s).'],
      whenNotToUse: ['Never use 32-bit signed integers for global IDs, total bytes stored, or post-2038 timestamps.'],
      alternatives: [
        { option: 'BIGINT (64-bit)', strengths: 'Range up to 9.2e18, single CPU word', weaknesses: '2x size of 32-bit int', bestFor: 'Primary keys, counters, timestamps' },
        { option: 'Arbitrary-precision BigInt', strengths: 'Cannot overflow fixed width', weaknesses: 'Slower, variable heap memory', bestFor: 'Cryptography and huge exact math' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Thinking hex changes how data is stored in RAM.',
        whyItHappens: 'Engineers see 0x2A in tools and 42 in code and assume they are different formats.',
        howToAvoid: 'Remember decimal, binary, and hex are only human ways of writing the exact same bit pattern.',
      },
      {
        mistake: 'Mixing up bits (b) and bytes (B) in network bandwidth math.',
        whyItHappens: 'Internet speeds are sold in megabits per second (Mbps), while file sizes are shown in megabytes (MB).',
        howToAvoid: 'Divide Mbps by 8 to get approximate MB/s (100 Mbps is about 12.5 MB/s before protocol overhead).',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What is the hexadecimal representation of binary 1111 0101?',
        options: ['0xE5', '0xF5', '0xF3', '0xD5'],
        correctIndex: 1,
        explanation: '1111 = 15 = F, and 0101 = 5, so together they form 0xF5 (245 in decimal).',
      },
      {
        id: 'q2',
        question: 'How many distinct values can a single unsigned byte (8 bits) represent?',
        options: ['128', '255', '256', '512'],
        correctIndex: 2,
        explanation: '2^8 = 256 distinct patterns, covering unsigned values 0 through 255 inclusive.',
      },
      {
        id: 'q3',
        question: 'Roughly how many megabytes per second (MB/s) can a 400 Mbps link carry before protocol overhead?',
        options: ['50 MB/s', '400 MB/s', '3,200 MB/s', '12.5 MB/s'],
        correctIndex: 0,
        explanation: 'Because 1 byte equals 8 bits, 400 megabits/s divided by 8 equals 50 megabytes/s.',
      },
    ],
    exercises: [
      {
        id: 'ex-les002-1',
        title: 'Convert values and encode a negative byte',
        prompt: 'Convert decimal 173 to (a) 8-bit binary and (b) hexadecimal. Then encode -12 in 8-bit signed two complement.',
        requirements: ['Show intermediate powers of 2 for 173.', 'Show flip-and-add-1 steps for -12.'],
        hints: ['173 = 128 + 32 + 8 + 4 + 1.', 'Start -12 from +12 = 00001100.'],
        evaluationCriteria: ['Exact binary/hex match.', 'Correct two complement carry step.'],
        solution: '173 = 128 + 32 + 8 + 4 + 1 -> binary 10101101 -> nibbles 1010 (A) and 1101 (D) -> 0xAD.\n-12: +12 = 00001100 -> invert 11110011 -> add 1 -> 11110100 (0xF4). Check: 11110100 + 00001100 = 1 00000000 (0 in 8 bits).',
      },
    ],
    interviewConnection: {
      summary: 'Binary math shows up in capacity estimation (bytes vs bits, powers of 2), ID overflow bugs, and bitmask coding problems.',
      qbankSubjects: ['cs-architecture', 'dsa'],
      commonPrompts: ['How does two complement represent negative integers?', 'Why can 32-bit IDs run out on high-write systems?'],
      followUps: ['How do you compute binary search midpoint without integer overflow?'],
    },
    furtherLearning: [
      { title: 'Character Encoding, ASCII, Unicode, UTF-8 and File Formats', reason: 'See how those bytes represent human text across languages and emojis.', lessonId: 'LES-003' },
      { title: 'Two Pointers, Sliding Window, Prefix Sums and Bit Manipulation', reason: 'Use bitwise masks and shifts to solve compact engineering problems.', lessonId: 'LES-029' },
    ],
    references: [
      { title: 'MDN: Typed Arrays (Int8Array / Uint8Array)', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Typed_arrays', kind: 'doc', note: 'Reference for fixed-width binary buffers in JavaScript.' },
      { title: 'Wikipedia: Two complement', url: 'https://en.wikipedia.org/wiki/Two%27s_complement', kind: 'guide', note: 'Detailed mathematical reference for signed binary arithmetic.' },
    ],
  },
  {
    id: 'LES-003',
    domainId: 'DOM-01',
    courseId: 'CRS-01',
    moduleId: 'MOD-01-01',
    lessonType: 'conceptual',
    difficulty: 'Beginner',
    estimatedMinutes: 50,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-002'],
    relatedLessonIds: ['LES-015', 'LES-055'],
    prevLessonId: 'LES-002',
    nextLessonId: 'LES-004',
    tags: ['ascii', 'unicode', 'utf-8', 'encoding', 'endianness', 'file-formats'],
    title: 'Character Encoding, ASCII, Unicode, UTF-8 and File Formats',
    summary:
      'Understand how computers turn bytes into letters, accented scripts, and emojis using ASCII, Unicode code points, variable-width UTF-8, and magic-byte file headers.',
    outcomePreview:
      'You will explain why one character does not always equal one byte and diagnose garbled text (mojibake) and truncated database strings.',
    whyItMatters:
      'Software serves global users. Bugs like slicing a name mid-emoji, failing validation because byte length differs from visible length, or storing emojis in MySQL legacy utf8 (3-byte) columns break real apps every day.',
    learningObjectives: [
      'Distinguish a Unicode code point from its UTF-8 or UTF-16 byte encoding.',
      'Explain why UTF-8 stays backward-compatible with 7-bit ASCII.',
      'Recognize how binary file formats identify themselves with header magic bytes instead of file extensions alone.',
    ],
    prerequisiteReview: [
      { concept: 'Bytes and Hex', recap: 'One byte stores 8 bits written cleanly as two hex digits (0x00 to 0xFF).', lessonId: 'LES-002' },
    ],
    coreExplanation: {
      intuition:
        'A character encoding is simply a shared dictionary agreed upon by the writer and reader. If Writer A saves the number 65 meaning "A", Reader B must use the same dictionary to show "A". If Reader B picks a different dictionary for higher byte values, readable names turn into scrambled symbols (mojibake).',
      definition:
        'ASCII maps 128 basic English characters and control codes to values 0 to 127 (7 bits). Unicode assigns a unique number called a code point (written U+XXXX) to over 150,000 characters across world scripts and emojis. UTF-8 is the dominant encoding on the web, representing each code point in 1 to 4 bytes.',
      keyTerms: [
        { term: 'ASCII', meaning: 'Legacy 7-bit table mapping English letters, digits, and punctuation (0 to 127).' },
        { term: 'Unicode Code Point', meaning: 'Abstract integer ID assigned to a character, such as U+0041 for "A" or U+1F600 for a smile emoji.' },
        { term: 'UTF-8', meaning: 'Variable-width encoding (1 to 4 bytes per code point) where bytes 0-127 match ASCII identically.' },
        { term: 'Endianness', meaning: 'Byte ordering for multi-byte numbers: little-endian puts least-significant byte first (x86/ARM).' },
      ],
      mechanics: [
        'UTF-8 encodes 0..127 in 1 byte starting with bit 0 (0xxxxxxx), so every valid ASCII file is already valid UTF-8.',
        'Larger code points use leading 1 bits on the first byte to declare length (110xxxxx = 2 bytes, 1110xxxx = 3 bytes, 11110xxx = 4 bytes) and 10xxxxxx on continuation bytes so decoders can resynchronize quickly.',
        'File formats like PNG, PDF, and ZIP do not trust filenames. They begin with fixed "magic bytes" (for example, PNG starts with 89 50 4E 47) so parsers verify format immediately.',
      ],
      internalSteps: [
        'Take character "A" -> Unicode U+0041 -> fits in 7 bits -> 1 byte: 0x41.',
        'Take Euro sign "€" -> Unicode U+20AC -> encodes to 3 UTF-8 bytes: 0xE2 0x82 0xAC.',
        'Take rocket emoji "🚀" -> Unicode U+1F680 -> encodes to 4 UTF-8 bytes: 0xF0 0x9F 0x9A 0x80.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les003-utf8',
        kind: 'comparison',
        title: 'UTF-8 byte length across character types',
        caption: 'One visible character can occupy 1, 2, 3, or 4 bytes in UTF-8.',
        explanation: 'Never assume string byte size equals character count when computing API payload limits, database VARCHAR sizes, or slice offsets.',
        table: {
          headers: ['Character', 'Unicode Code Point', 'UTF-8 Bytes', 'Hex Sequence'],
          rows: [
            ['A (Latin)', 'U+0041', '1 byte', '41'],
            ['é (Accented)', 'U+00E9', '2 bytes', 'C3 A9'],
            ['€ (Euro)', 'U+20AC', '3 bytes', 'E2 82 AC'],
            ['🚀 (Emoji)', 'U+1F680', '4 bytes', 'F0 9F 9A 80'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why JavaScript reports length 2 for a single rocket emoji',
        scenario: 'A chat app rejects usernames longer than 1 character in a test, yet "🚀" has string.length === 2 in JS.',
        steps: [
          'JavaScript strings store UTF-16 code units (2 bytes each) internally.',
          'Code points above U+FFFF (like U+1F680 "🚀") require a surrogate pair of two UTF-16 units, so "🚀".length returns 2.',
          'Encoded as UTF-8 for HTTP or disk, the same emoji becomes 4 bytes.',
          'Using Array.from(str).length counts Unicode code points (1), though complex flag/skin-tone emojis need Intl.Segmenter for visual grapheme clusters.',
        ],
        conclusion: 'Always distinguish bytes (UTF-8), code units (UTF-16), code points, and visible grapheme clusters.',
      },
    ],
    codeExamples: [
      {
        title: 'Measuring UTF-8 bytes vs JS UTF-16 length vs code points',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (built-in TextEncoder)',
        runCommand: 'node example.mjs',
        code: `const enc = new TextEncoder();
for (const s of ['A', 'é', '€', '🚀']) {
  const bytes = enc.encode(s);
  const hex = Array.from(bytes, (b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
  console.log(s, '| jsLen:', s.length, '| codePts:', Array.from(s).length, '| utf8Bytes:', bytes.length, '|', hex);
}`,
        explanation: [
          'TextEncoder always emits standard UTF-8 bytes.',
          'Notice "🚀" has jsLen 2 (UTF-16 surrogate pair), codePts 1, and utf8Bytes 4.',
        ],
        expectedOutput: `A | jsLen: 1 | codePts: 1 | utf8Bytes: 1 | 41
é | jsLen: 1 | codePts: 1 | utf8Bytes: 2 | C3 A9
€ | jsLen: 1 | codePts: 1 | utf8Bytes: 3 | E2 82 AC
🚀 | jsLen: 2 | codePts: 1 | utf8Bytes: 4 | F0 9F 9A 80`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Correct encoding prevents subtle corruption across databases, APIs, and file uploads.',
      realSystems: [
        { system: 'MySQL / PostgreSQL Text Storage', howUsed: 'Use utf8mb4 (not legacy 3-byte utf8) in MySQL and UTF8 in Postgres so emojis and CJK scripts never fail insert.' },
        { system: 'Upload Security Validators', howUsed: 'Check actual file magic bytes (e.g., PNG 89 50 4E 47) rather than trusting a user-renamed .png extension.' },
      ],
    },
    tradeoffs: {
      benefits: ['UTF-8 compresses English text tightly (1 byte), supports every Unicode script, and eliminates byte-order endianness issues.'],
      costsAndLimits: ['Variable width means jumping to the Nth character is O(N) byte scanning instead of O(1) array indexing.'],
      whenToUse: ['Default to UTF-8 for HTTP APIs, JSON, databases, logs, and files.'],
      whenNotToUse: ['Do not slice UTF-8 byte arrays blindly at fixed lengths (can split a multi-byte character and corrupt output).'],
      alternatives: [
        { option: 'UTF-8', strengths: 'ASCII compatible, compact for web, no endianness', weaknesses: 'Variable char width', bestFor: 'Web, JSON, files, Linux, APIs' },
        { option: 'UTF-32', strengths: 'Fixed 4 bytes per code point', weaknesses: '4x memory for ASCII text', bestFor: 'Rare internal text processors' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Assuming file extension guarantees safe file format.',
        whyItHappens: 'Renaming malware.exe to avatar.png fools naive extension checks.',
        howToAvoid: 'Inspect leading magic bytes and safely re-encode uploaded images on the backend.',
      },
      {
        mistake: 'Measuring API request byte size with string.length.',
        whyItHappens: 'Multi-byte characters take up to 4x more bytes in UTF-8 than code-unit length suggests.',
        howToAvoid: 'Use Buffer.byteLength(str, "utf8") or TextEncoder().encode(str).length for size limits.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why does UTF-8 decode plain English ASCII files without conversion?',
        options: [
          'UTF-8 strips high bytes automatically',
          'Code points 0 to 127 share identical 1-byte bit patterns with 7-bit ASCII',
          'ASCII uses 4 bytes per character',
          'Web browsers replace ASCII with UTF-32',
        ],
        correctIndex: 1,
        explanation: 'UTF-8 was deliberately designed so bytes 0x00 through 0x7F represent the exact same ASCII characters.',
      },
      {
        id: 'q2',
        question: 'How many bytes does a rocket emoji (U+1F680) occupy in UTF-8?',
        options: ['1 byte', '2 bytes', '3 bytes', '4 bytes'],
        correctIndex: 3,
        explanation: 'Code points above U+FFFF require 4 bytes in UTF-8 encoding.',
      },
    ],
    exercises: [
      {
        id: 'ex-les003-1',
        title: 'Calculate payload byte size for mixed text',
        prompt: 'Calculate the exact UTF-8 byte count of the string "Hi €5🚀" without running code first, then verify your prediction.',
        requirements: ['Break down each character by UTF-8 byte length.', 'Sum the total bytes.'],
        hints: ['ASCII = 1 byte, Euro sign € = 3 bytes, emoji 🚀 = 4 bytes.'],
        evaluationCriteria: ['Correct per-character byte count and sum.'],
        solution: 'H(1) + i(1) + space(1) + €(3) + 5(1) + 🚀(4) = 11 UTF-8 bytes (even though visually it is 6 characters).',
      },
    ],
    interviewConnection: {
      summary: 'String encoding questions surface in backend upload handling, internationalized validation, database schema design, and debugging mojibake.',
      qbankSubjects: ['cs-architecture', 'web-backend'],
      commonPrompts: ['Why does UTF-8 dominate over UTF-16 on the web?', 'Why can truncating a UTF-8 buffer at byte 100 break text?'],
      followUps: ['How do UTF-8 vs UTF-16 differ for JavaScript string indexing?'],
    },
    furtherLearning: [
      { title: 'Arrays, Strings and Immutability Across Languages', reason: 'Apply Unicode awareness when manipulating strings in loops.', lessonId: 'LES-015' },
      { title: 'How Compilers, Interpreters and Virtual Machines Execute Code', reason: 'See how source code text becomes executable instructions.', lessonId: 'LES-004' },
    ],
    references: [
      { title: 'RFC 3629: UTF-8 transformation format', url: 'https://datatracker.ietf.org/doc/html/rfc3629', kind: 'rfc', note: 'Official internet standard defining UTF-8 byte prefixes and rules.' },
      { title: 'MDN: TextEncoder API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/TextEncoder', kind: 'doc', note: 'Standard browser and Node.js UTF-8 encoder documentation.' },
    ],
  },
  {
    id: 'LES-004',
    domainId: 'DOM-01',
    courseId: 'CRS-01',
    moduleId: 'MOD-01-02',
    lessonType: 'conceptual',
    difficulty: 'Beginner',
    estimatedMinutes: 50,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-001'],
    relatedLessonIds: ['LES-007', 'LES-013'],
    prevLessonId: 'LES-003',
    nextLessonId: 'LES-005',
    tags: ['compiler', 'interpreter', 'bytecode', 'jit', 'runtime'],
    title: 'How Compilers, Interpreters and Virtual Machines Execute Code',
    summary:
      'Compare ahead-of-time compilation (C, Rust, Go), bytecode virtual machines (Java, Python), and JIT engines (V8, JVM) so runtime trade-offs make practical sense.',
    outcomePreview:
      'You will trace source text through lexing, parsing, compilation or interpretation, and pick suitable runtimes for startup speed vs throughput.',
    whyItMatters:
      'CPUs cannot read Python, JavaScript, or TypeScript directly. Knowing how source text becomes machine instructions explains why C/Go ship small fast binaries, why Java warms up over time, and why TypeScript type errors vanish before production runs.',
    learningObjectives: [
      'Trace source code from tokens and ASTs into either native machine code or bytecode.',
      'Compare ahead-of-time (AOT) compilers, tree/bytecode interpreters, and Just-In-Time (JIT) compilers.',
      'Explain trade-offs in startup latency, peak speed, binary portability, and build time.',
    ],
    prerequisiteReview: [
      { concept: 'CPU and RAM Execution', recap: 'CPUs execute binary machine instructions fetched from RAM.', lessonId: 'LES-001' },
    ],
    coreExplanation: {
      intuition:
        'Translating source code is like translating a book. An ahead-of-time compiler translates the entire book into the target language once before printing copies. An interpreter reads one sentence at a time and speaks it live. A JIT compiler reads live at first, notices the favorite chapters you repeat constantly, and translates those hot chapters ahead of time for fast re-reading.',
      definition:
        'Execution engines parse source text into an Abstract Syntax Tree (AST), validate rules, and either emit native CPU machine instructions ahead of time (AOT), run compact intermediate bytecode inside a virtual machine (VM), or dynamically compile frequently executed ("hot") bytecode paths to native code at runtime (JIT).',
      keyTerms: [
        { term: 'Compiler (AOT)', meaning: 'Translates source code into native machine code before the user ever runs it (e.g., C, Rust, Go).' },
        { term: 'Bytecode', meaning: 'Compact, platform-neutral intermediate instructions executed by a virtual machine (e.g., JVM, CPython).' },
        { term: 'JIT (Just-In-Time)', meaning: 'Compiles hot functions to native machine code while the program is already running (e.g., V8, HotSpot JVM).' },
        { term: 'AST', meaning: 'Tree structure representing syntactic meaning of code after parsing.' },
      ],
      mechanics: [
        'Every toolchain starts with lexing (splitting text into tokens) and parsing (building an AST).',
        'AOT compilers optimize aggressively during build time and link libraries into one native executable targeted to a specific CPU/OS (e.g., arm64 Linux).',
        'Bytecode VMs (Java, CPython) translate once to portable bytecode, then run it inside a VM. Modern VMs like V8 (Node/Chrome) and HotSpot (JVM) layer JIT compilers to match near-native steady-state speed on hot loops, paying extra memory and warmup time.',
      ],
      internalSteps: [
        'Source text ("let x = 2 + 3") -> Lexer produces tokens: [let, x, =, 2, +, 3].',
        'Parser builds AST representing VariableDeclaration(x, BinaryAdd(2, 3)).',
        'AOT path: optimizer folds 2+3 into 5 and writes native CPU instructions to disk.',
        'VM/JIT path: emits bytecode -> VM interprets -> profiler spots hot loop -> JIT compiles native code in RAM.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les004-compare',
        kind: 'comparison',
        title: 'Execution pipeline trade-offs across runtimes',
        caption: 'Most real languages blend compilation and virtual machines rather than fitting a pure binary label.',
        explanation: 'Python compiles to .pyc bytecode before interpreting it; Java compiles to JVM bytecode then JIT-compiles hot paths; TypeScript transpiles away types into JS before V8 runs it.',
        table: {
          headers: ['Strategy', 'Examples', 'Startup Speed', 'Peak Speed', 'Portability'],
          rows: [
            ['AOT Native', 'C, C++, Rust, Go', 'Instant', 'Very high', 'Rebuild per OS/CPU'],
            ['Bytecode + JIT VM', 'Java (JVM), C#, JS (V8)', 'Moderate (warmup)', 'High', 'High (needs VM)'],
            ['Bytecode Interpreter', 'CPython, Ruby', 'Fast', 'Lower on CPU loops', 'High (needs interpreter)'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why Python bytecode disassembly reveals compiled work under the hood',
        scenario: 'A beginner insists Python is "purely interpreted straight from raw text."',
        steps: [
          'CPython first parses your .py file and compiles it into stack-machine bytecode (saved in __pycache__/*.pyc).',
          'You can inspect those bytecode instructions directly with the built-in dis module.',
          'The CPython VM loop then executes those bytecode opcodes one by one.',
        ],
        conclusion: 'Even "interpreted" languages compile source text into intermediate bytecode before executing it.',
      },
    ],
    codeExamples: [
      {
        title: 'Inspecting real Python bytecode using built-in dis module',
        language: 'python',
        runtimeVersion: 'Python 3.9.6',
        dependencies: 'None (standard library dis)',
        runCommand: 'python3 example.py',
        code: `import dis

def add(a, b):
    return a + b

dis.dis(add)`,
        explanation: [
          'LOAD_FAST pushes local variables a and b onto the VM evaluation stack.',
          'BINARY_ADD pops both values, adds them, and pushes the result.',
          'RETURN_VALUE returns the top-of-stack value to the caller.',
        ],
        expectedOutput: `  4           0 LOAD_FAST                0 (a)
              2 LOAD_FAST                1 (b)
              4 BINARY_ADD
              6 RETURN_VALUE`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Runtime execution models influence cloud cold starts, container size, and CPU throughput.',
      realSystems: [
        { system: 'Serverless Functions (AWS Lambda)', howUsed: 'AOT binaries (Go/Rust) avoid heavy VM warmup latency during sudden cold starts compared to large JVM services.' },
        { system: 'Long-Running Backend APIs', howUsed: 'JVM/Node JIT engines amortize warmup time over hours, delivering high throughput with strong developer productivity.' },
      ],
    },
    tradeoffs: {
      benefits: ['AOT delivers instant startup and tight memory control; VMs/JITs deliver portable safety and fast iteration.'],
      costsAndLimits: ['JIT compilers consume extra RAM for profiles and compiled machine code caches.'],
      whenToUse: ['Pick AOT native for CLI tools, systems software, and tight cold-start workloads.'],
      whenNotToUse: ['Do not rewrite a database-bound web API in C solely chasing JIT warmup unless profiling proves CPU is the bottleneck.'],
      alternatives: [
        { option: 'AOT (Go/Rust/C)', strengths: 'Small deploy, instant start', weaknesses: 'Longer compile, per-arch builds', bestFor: 'CLIs, proxies, databases' },
        { option: 'JIT VM (JVM/V8)', strengths: 'Adaptive optimization, rich ecosystem', weaknesses: 'Higher RAM & warmup', bestFor: 'Web backends, enterprise APIs' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Assuming TypeScript types check incoming API JSON at runtime.',
        whyItHappens: 'TypeScript strips all type annotations during transpilation to plain JavaScript.',
        howToAvoid: 'Use runtime validators like Zod at trust boundaries (APIs, forms, localStorage).',
      },
      {
        mistake: 'Benchmarking a JVM or V8 function on its very first run.',
        whyItHappens: 'Cold runs measure interpreter startup instead of JIT-compiled steady state.',
        howToAvoid: 'Warm up hot loops before recording throughput benchmarks.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What does a Just-In-Time (JIT) compiler optimize?',
        options: [
          'The entire program once, before any bytecode has run',
          'Frequently executed ("hot") bytecode paths compiled into native machine code at runtime',
          'Only cold startup paths, because hot loops are already interpreted quickly enough',
          'The source files on disk so later process starts skip parsing',
        ],
        correctIndex: 1,
        explanation: 'JIT engines profile running code and compile hot loops/functions into fast native CPU instructions.',
      },
      {
        id: 'q2',
        question: 'Why must you still validate external API JSON when using TypeScript?',
        options: [
          'JSON cannot contain numbers',
          'TypeScript erases static types during compilation before Node or browsers run the JS',
          'V8 disables objects by default',
          'TypeScript validates JSON automatically at runtime',
        ],
        correctIndex: 1,
        explanation: 'Static types exist strictly at compile time; untrusted runtime payloads need schema validation.',
      },
    ],
    exercises: [
      {
        id: 'ex-les004-1',
        title: 'Pick the right runtime strategy for three apps',
        prompt: 'Choose AOT native, JIT VM, or bytecode interpreter for: (1) a CLI tool run 50 times/sec in shell scripts, (2) a long-running payment API service, (3) a quick data-exploration notebook.',
        requirements: ['Justify each choice using startup time, peak speed, and developer iteration.'],
        hints: ['Consider how often each process restarts vs stays alive.'],
        evaluationCriteria: ['Logical alignment between execution model and workload lifecycle.'],
        solution: '1) CLI tool: AOT native (instant startup, single small binary, zero VM boot delay).\n2) Payment API: JIT VM (or Go/Rust AOT); warmup amortizes over days while rich libraries aid reliability.\n3) Data notebook: Bytecode interpreter calling C/native libraries (fast interactive iteration; heavy math stays in native C/CUDA).',
      },
    ],
    interviewConnection: {
      summary: 'Runtime internals come up when discussing cold starts, tail latency from JIT/GC, and TypeScript vs runtime validation.',
      qbankSubjects: ['programming-languages'],
      commonPrompts: ['Explain the difference between a compiler, interpreter, and JIT.', 'What happens to TypeScript types at runtime?'],
      followUps: ['How does garbage collection interact with long-running VM latency?'],
    },
    furtherLearning: [
      { title: 'Registers, ALU, Control Unit and the Fetch-Decode-Execute Cycle', reason: 'See what native machine code instructions look like inside the CPU.', lessonId: 'LES-007' },
      { title: 'Variables, Types, Expressions, Operators and Conditionals', reason: 'Apply static vs dynamic typing concepts directly in code.', lessonId: 'LES-013' },
    ],
    references: [
      { title: 'Python Docs: dis Disassembler', url: 'https://docs.python.org/3/library/dis.html', kind: 'doc', note: 'Official documentation for inspecting CPython bytecode opcodes.' },
      { title: 'V8 Blog: JavaScript execution & JIT', url: 'https://v8.dev/blog', kind: 'guide', note: 'Engineering notes from the V8 JavaScript engine team.' },
    ],
  },
  {
    id: 'LES-005',
    domainId: 'DOM-01',
    courseId: 'CRS-01',
    moduleId: 'MOD-01-02',
    lessonType: 'lab',
    difficulty: 'Beginner',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-001'],
    relatedLessonIds: ['LES-006', 'LES-042'],
    prevLessonId: 'LES-004',
    nextLessonId: 'LES-006',
    tags: ['cli', 'shell', 'pipes', 'redirection', 'filesystem', 'posix'],
    title: 'Command-Line Fundamentals, Pipes, Redirection and Filesystems',
    summary:
      'Navigate POSIX filesystems safely, separate stdout from stderr, redirect files, and compose small single-purpose tools with pipes to inspect logs fast.',
    outcomePreview:
      'You will chain shell filters confidently to extract errors from gigabyte log files without opening slow GUI editors.',
    whyItMatters:
      'Production servers, Docker containers, and CI runners rarely have graphical desktops. Command-line fluency turns slow manual log searching into reproducible one-line triage commands.',
    learningObjectives: [
      'Navigate absolute and relative paths reliably inside a POSIX filesystem tree.',
      'Redirect stdin, stdout (fd 1), and stderr (fd 2) cleanly without overwriting source files.',
      'Compose multi-stage pipelines using grep, sort, uniq, and head/tail to summarize logs.',
    ],
    prerequisiteReview: [
      { concept: 'Files on Storage', recap: 'Programs and logs sit persistently inside directories on disk.', lessonId: 'LES-001' },
    ],
    coreExplanation: {
      intuition:
        'A shell pipe works like a factory assembly line. Instead of writing one giant tool to do everything, each small command reads text lines from its left side, transforms or filters them, and sends the results to its right side.',
      definition:
        'Every POSIX process starts with three standard file descriptors: stdin (0) for input, stdout (1) for normal output, and stderr (2) for error diagnostics. A pipe (|) connects stdout of one process directly to stdin of the next in memory without creating a temp file.',
      keyTerms: [
        { term: 'Absolute Path', meaning: 'Location anchored at root /, such as /var/log/nginx/error.log.' },
        { term: 'Relative Path', meaning: 'Location relative to current directory (.), with .. moving up one level.' },
        { term: 'stdout / stderr', meaning: 'Separate output streams so errors remain visible even when normal output is redirected.' },
        { term: 'Pipe (|)', meaning: 'Connects stdout of command A to stdin of command B concurrently.' },
      ],
      mechanics: [
        'Use > to truncate and overwrite a file, and >> to append safely.',
        '2>&1 redirects stderr (2) to wherever stdout (1) points so logs capture both crashes and normal output.',
        'Always double-quote file paths containing spaces ("$file") to prevent word-splitting bugs.',
      ],
      internalSteps: [
        'Shell parses command tokens, expansions, quotes, and pipe operators.',
        'OS creates an in-memory pipe buffer and forks child processes.',
        'Left command writes lines to stdout; right command reads lines from stdin as soon as data arrives.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les005-pipe',
        kind: 'flowchart',
        title: 'Log triage shell pipeline',
        caption: 'Data flows left to right across tiny streaming commands.',
        explanation: 'Each stage handles one job: filter lines, extract column, sort identical entries together, count occurrences, and keep top results.',
        items: [
          { label: 'grep "500" app.log', detail: 'Keep only HTTP 500 lines', tone: 'default' },
          { label: 'awk "{print $2}"', detail: 'Extract endpoint path', tone: 'accent' },
          { label: 'sort', detail: 'Group duplicates adjacent', tone: 'default' },
          { label: 'uniq -c', detail: 'Count each path', tone: 'ok' },
          { label: 'sort -nr | head -n 5', detail: 'Show top 5 failing endpoints', tone: 'warn' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Counting top failing endpoints without editing source logs',
        scenario: 'app.log has 50,000 request lines formatted like "500 /api/orders" or "200 /api/health".',
        steps: [
          'grep "500 " narrows 50,000 lines down to only server errors.',
          'awk extracts the second field (the route path).',
          'uniq -c requires identical lines to sit next to each other, so sort runs first.',
          'sort -nr ranks highest error count first, and head -n 5 displays only the top 5.',
        ],
        conclusion: 'Composing 4 small commands solves log triage reproducibly without writing a full script.',
      },
    ],
    codeExamples: [
      {
        title: 'Safe POSIX pipeline executed on sample log text',
        language: 'bash',
        runtimeVersion: 'macOS / Linux POSIX sh',
        dependencies: 'Standard coreutils (printf, grep, awk, sort, uniq, head)',
        runCommand: 'sh example.sh',
        code: `printf '200 /health\\n500 /orders\\n500 /orders\\n500 /login\\n200 /orders\\n' \\
  | grep '^500 ' \\
  | awk '{print $2}' \\
  | sort \\
  | uniq -c \\
  | sort -nr \\
  | head -n 5`,
        explanation: [
          'printf emits deterministic sample lines (replaces reading a real file for practice).',
          '^500 anchors the match to the start of the line so status 200 with ID 500 is skipped.',
          'sort precedes uniq -c because uniq only collapses adjacent duplicates.',
        ],
        expectedOutput: `   2 /orders
   1 /login`,
        executionVerified: true,
        commonWrongCode: {
          code: `cat app.log | grep '500' > app.log`,
          whyItFails: 'The shell opens and truncates app.log with > BEFORE cat reads it, instantly erasing the entire file!',
        },
      },
    ],
    practicalApplication: {
      summary: 'Shell fluency underpins server debugging, Docker entrypoints, and CI automation.',
      realSystems: [
        { system: 'Incident Response', howUsed: 'Engineers pipe kubectl logs or nginx access logs through grep/jq/sort to isolate failing routes in seconds.' },
        { system: 'Build Scripts & CI', howUsed: 'Short POSIX steps chain tests, format checks, and artifact uploads deterministically.' },
      ],
    },
    tradeoffs: {
      benefits: ['Zero setup, streaming low-RAM processing, and universal availability on Linux/macOS servers.'],
      costsAndLimits: ['Complex nested quoting becomes fragile; switch to Python or Node when logic needs real data structures or JSON parsing.'],
      whenToUse: ['Quick log filtering, file inspection, and simple glue automation.'],
      whenNotToUse: ['Do not parse deeply nested JSON or write large business logic inside brittle bash scripts.'],
      alternatives: [
        { option: 'POSIX pipes', strengths: 'Fast, built-in, streaming', weaknesses: 'Fragile escaping on complex data', bestFor: 'Text logs and quick triage' },
        { option: 'Python / jq script', strengths: 'Structured types, safe JSON', weaknesses: 'Extra tool/script file', bestFor: 'Complex transformations' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Running uniq without sort first.',
        whyItHappens: 'uniq compares only consecutive lines.',
        howToAvoid: 'Always place sort immediately before uniq or uniq -c.',
      },
      {
        mistake: 'Redirecting output straight back into the same input file.',
        whyItHappens: 'The shell truncates the target file before the command starts reading.',
        howToAvoid: 'Write to a temp file (out.tmp) and mv it over the original only if the command succeeds.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which command sequence correctly counts non-adjacent duplicate lines?',
        options: ['uniq -c file.txt', 'sort file.txt | uniq -c', 'head file.txt | uniq -c', 'cat file.txt > file.txt'],
        correctIndex: 1,
        explanation: 'uniq only collapses adjacent matching lines, so sort must group duplicates together first.',
      },
      {
        id: 'q2',
        question: 'What does 2>&1 do at the end of a shell command?',
        options: [
          'Runs the command twice',
          'Redirects stderr (fd 2) to the same destination as stdout (fd 1)',
          'Deletes file 1 and keeps file 2',
          'Backgrounds the process',
        ],
        correctIndex: 1,
        explanation: 'File descriptor 2 is stderr and 1 is stdout; 2>&1 merges error lines into the standard output stream.',
      },
    ],
    exercises: [
      {
        id: 'ex-les005-1',
        title: 'Write a safe error-extraction command',
        prompt: 'Write a single pipeline reading access.log that extracts lines starting with "404 ", counts unique paths, and saves the result safely without destroying access.log.',
        requirements: ['Use start-of-line anchor.', 'Use sort before uniq -c.', 'Write output to a different filename.'],
        hints: ['Start with grep "^404 " access.log.'],
        evaluationCriteria: ['Safe non-truncating output path.', 'Accurate adjacent deduplication.'],
        solution: 'grep "^404 " access.log | awk "{print \\$2}" | sort | uniq -c | sort -nr > top_404.txt',
      },
    ],
    interviewConnection: {
      summary: 'SRE, DevOps, and backend interviews test CLI log triage and standard stream redirection regularly.',
      qbankSubjects: ['operating-systems', 'sre'],
      commonPrompts: [
        'How would you find the top 10 IP addresses hitting a server from a 2 GB log file?',
        'Explain the difference between stdout, stderr, and using 2>&1 in shell pipelines.',
      ],
      followUps: ['Why should you avoid redirecting stdout back to the same file you read from?'],
    },
    furtherLearning: [
      { title: 'Environment Variables, Configuration and Inspecting Processes', reason: 'Learn how running programs inherit config and exit status in the shell.', lessonId: 'LES-006' },
      { title: 'Linux Diagnostics: Processes, Memory, I/O and Networking Tools', reason: 'Expand from text pipes into vmstat, iostat, ss, and lsof.', lessonId: 'LES-042' },
    ],
    references: [
      { title: 'GNU Coreutils Manual', url: 'https://www.gnu.org/software/coreutils/manual/', kind: 'doc', note: 'Reference for sort, uniq, head, and standard stream tools.' },
      { title: 'The Linux Command Line (Free Book)', url: 'https://linuxcommand.org/tlcl.php', kind: 'book', note: 'Comprehensive beginner guide to POSIX shell fundamentals.' },
    ],
  },
  {
    id: 'LES-006',
    domainId: 'DOM-01',
    courseId: 'CRS-01',
    moduleId: 'MOD-01-02',
    lessonType: 'conceptual',
    difficulty: 'Beginner',
    estimatedMinutes: 45,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-005'],
    relatedLessonIds: ['LES-035', 'LES-039'],
    prevLessonId: 'LES-005',
    nextLessonId: 'LES-007',
    tags: ['env-vars', 'path', 'pid', 'exit-code', 'processes', 'config'],
    title: 'Environment Variables, Configuration and Inspecting Processes',
    summary:
      'Configure software cleanly across dev/staging/prod using environment variables, understand PATH lookup, interpret exit codes, and inspect running processes by PID.',
    outcomePreview:
      'You will separate code from environment configuration and diagnose "command not found", silent failures, and port-in-use conflicts.',
    whyItMatters:
      'Hardcoding database URLs or secrets inside source code breaks deployments across environments and leaks credentials in Git. Understanding environment variables, exit codes, and PIDs prepares you directly for Docker, CI/CD, and Linux operations.',
    learningObjectives: [
      'Explain how child processes inherit exported environment variables from parent shells.',
      'Explain how PATH resolves executable names without typing full paths.',
      'Use exit codes (0 vs non-zero) and PID inspection to diagnose failing or hung processes.',
    ],
    prerequisiteReview: [
      { concept: 'Shell Commands', recap: 'Commands run inside a shell session that locates files and streams output.', lessonId: 'LES-005' },
    ],
    coreExplanation: {
      intuition:
        'An environment variable is like a labeled note pinned to the front desk of a running app: the same compiled app behaves differently in your laptop kitchen (DATABASE_URL=localhost) than in production (DATABASE_URL=prod-db) without changing a single line of code.',
      definition:
        'Environment variables are key-value strings stored inside a process environment block and copied into any child process it spawns. Every running program receives a unique Process ID (PID) and reports an integer exit code (0 for success, 1 to 255 for failure) back to its parent when it finishes.',
      keyTerms: [
        { term: 'Environment Variable', meaning: 'Named runtime config string inherited by child processes (e.g., PORT, NODE_ENV).' },
        { term: 'PATH', meaning: 'Colon-separated directory list searched left-to-right when running a command name.' },
        { term: 'PID', meaning: 'Unique numeric identifier assigned by the OS kernel to a running process.' },
        { term: 'Exit Code', meaning: 'Integer returned when a program terminates: 0 means success; non-zero signals error.' },
      ],
      mechanics: [
        'Setting FOO=bar inside a shell keeps FOO local to that shell unless you export it (or prefix a single command: FOO=bar node app.js).',
        'A child process can modify its own copy of an env var, but changes never flow upward to modify the parent shell.',
        'CI runners and shell operators (&&) rely strictly on exit codes: cmd1 && cmd2 runs cmd2 only if cmd1 returned 0.',
      ],
      internalSteps: [
        'Shell reads PATH left to right looking for an executable matching the typed command name.',
        'OS clones the exported env block into the new child process.',
        'Process runs under a fresh PID, reads config keys from its env block, and exits with status 0 or non-zero.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les006-inherit',
        kind: 'flowchart',
        title: 'One-way environment inheritance from parent shell to child process',
        caption: 'Exported variables copy downward at spawn time; child changes never leak back up.',
        explanation: 'Use export (or inline prefix) to pass config into a child process. Remember that secret env vars should stay out of Git and never be echoed to public logs.',
        items: [
          { label: 'Parent Shell (PID 410)', detail: 'export PORT=8080', tone: 'default' },
          { label: 'Spawn / Copy Env Block', detail: 'One-way snapshot on launch', tone: 'accent' },
          { label: 'Child Process (PID 892)', detail: 'Reads PORT=8080; exits 0', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Why changing an env var does not update an already running server',
        scenario: 'An engineer edits .env or exports LOG_LEVEL=debug in a new terminal tab while the server PID 892 is already running.',
        steps: [
          'PID 892 received its snapshot of environment variables when it launched earlier.',
          'Exporting LOG_LEVEL=debug in another shell only changes that shell and its future children.',
          'Restarting the server spawns a new PID with the updated environment snapshot.',
        ],
        conclusion: 'Environment variables are startup configuration snapshots, not live-reloaded shared state.',
      },
    ],
    codeExamples: [
      {
        title: 'Reading an env var with safe fallback and returning exit codes',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'PORT=4000 node example.mjs',
        code: `const rawPort = process.env.PORT ?? '3000';
const port = Number(rawPort);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('Invalid PORT:', rawPort);
  process.exit(1);
}

console.log('Configured port:', port);`,
        explanation: [
          'process.env values are always strings (or undefined), so convert and validate numbers explicitly.',
          'Invalid config writes to stderr and exits non-zero (1) so CI or Docker restarts loudly instead of hanging.',
        ],
        expectedOutput: `Configured port: 4000`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Config-via-env keeps identical builds deployable safely across environments.',
      realSystems: [
        { system: 'Docker & Kubernetes', howUsed: 'Inject database URLs, feature flags, and short-lived secrets per container without rebuilding images.' },
        { system: 'CI Pipelines', howUsed: 'Halt deployments immediately whenever lint, test, or build returns a non-zero exit code.' },
      ],
    },
    tradeoffs: {
      benefits: ['Same artifact runs anywhere; simple cross-language API supported by every OS.'],
      costsAndLimits: ['Process env blocks can leak inside crash dumps or debug endpoints; prefer dedicated secret managers for sensitive production keys.'],
      whenToUse: ['Non-secret config (ports, hostnames, log levels, flags) and platform-injected runtime settings.'],
      whenNotToUse: ['Never commit .env files holding real secrets to Git; never expose env vars directly in client browser bundles.'],
      alternatives: [
        { option: 'Env vars', strengths: 'Universal, zero deps', weaknesses: 'Strings only, static snapshot', bestFor: '12-factor container config' },
        { option: 'Typed config file / Secret store', strengths: 'Nested schema, secret rotation', weaknesses: 'Extra setup', bestFor: 'Complex rules & sensitive creds' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Forgetting that env vars are always strings (e.g., Boolean("false") === true).',
        whyItHappens: 'POSIX stores environment entries as KEY=VALUE text.',
        howToAvoid: 'Compare explicitly: process.env.DEBUG === "true".',
      },
      {
        mistake: 'Checking only stdout and ignoring exit codes in automation.',
        whyItHappens: 'Some tools print helpful warnings to stdout while returning non-zero on failure.',
        howToAvoid: 'Enable fail-fast checks (set -euo pipefail in bash) and inspect $? after commands.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'In POSIX shells and CI pipelines, what does exit code 0 indicate?',
        options: ['Fatal crash', 'Success with no error', 'Permission denied', 'Process killed by user'],
        correctIndex: 1,
        explanation: 'Exit code 0 universally signals success; any value from 1 to 255 indicates an error condition.',
      },
      {
        id: 'q2',
        question: 'Why does Boolean(process.env.ENABLE_CACHE) evaluate to true when ENABLE_CACHE="false"?',
        options: [
          'JavaScript treats the string "false" as boolean false',
          'All non-empty strings are truthy in JavaScript, and env vars are always strings',
          'The OS converts the string "false" into the boolean false before Node reads it',
          'process.env drops any variable whose value is the word false',
        ],
        correctIndex: 1,
        explanation: 'The string "false" is non-empty, so Boolean("false") is true. Parse strictly via === "true".',
      },
    ],
    exercises: [
      {
        id: 'ex-les006-1',
        title: 'Diagnose a "command not found" error',
        prompt: 'You installed a tool inside /opt/tools/mycli, yet typing mycli in bash prints "command not found". Explain two ways to run it and how to fix it permanently.',
        requirements: ['Use PATH accurately.', 'Explain difference between local vs exported PATH.'],
        hints: ['Check echo $PATH and ./ or full path invocation.'],
        evaluationCriteria: ['Identifies PATH lookup.', 'Shows valid export syntax.'],
        solution: 'Run via full path /opt/tools/mycli or cd /opt/tools && ./mycli. To fix permanently, add export PATH="/opt/tools:$PATH" to your shell profile (~/.zshrc or ~/.bashrc) and open a new shell.',
      },
    ],
    interviewConnection: {
      summary: 'Frequently surfaces in cloud deployment, containerization, and production debugging conversations.',
      qbankSubjects: ['cloud-devops', 'operating-systems'],
      commonPrompts: [
        'How do you manage environment-specific config safely across dev, staging, and prod?',
        'Why does changing an exported environment variable not update an already running process?',
      ],
      followUps: ['Why should client-side frontend apps never hold secret API keys inside build-time env vars?'],
    },
    furtherLearning: [
      { title: 'Registers, ALU, Control Unit and the Fetch-Decode-Execute Cycle', reason: 'Step below the OS into CPU execution mechanics.', lessonId: 'LES-007' },
      { title: 'Kernel Space, User Space, System Calls, Processes and Threads', reason: 'Learn how the kernel isolates every PID.', lessonId: 'LES-035' },
    ],
    references: [
      { title: 'The Twelve-Factor App: III. Config', url: 'https://12factor.net/config', kind: 'guide', note: 'Classic principle explaining strict separation of code from environment config.' },
      { title: 'Node.js Docs: process.env', url: 'https://nodejs.org/api/process.html#processenv', kind: 'doc', note: 'Official runtime behavior for environment variables and exit codes.' },
    ],
  },
  {
    id: 'LES-007',
    domainId: 'DOM-02',
    courseId: 'CRS-02',
    moduleId: 'MOD-02-01',
    lessonType: 'conceptual',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-002'],
    relatedLessonIds: ['LES-008', 'LES-010', 'LES-035'],
    prevLessonId: 'LES-006',
    nextLessonId: 'LES-013',
    legacyLessonId: 'cpu-memory-storage',
    labId: 'cpu-architecture',
    tags: ['cpu', 'alu', 'registers', 'isa', 'risc', 'cisc', 'fetch-decode-execute'],
    title: 'Registers, ALU, Control Unit and the Fetch-Decode-Execute Cycle',
    summary:
      'Step inside the CPU chip to watch the Program Counter, registers, Control Unit, and ALU execute machine instructions cycle by cycle, and compare RISC vs CISC ISAs.',
    outcomePreview:
      'You will trace register state across simple load, add, and branch instructions and explain why ARM64 and x86-64 binaries are not interchangeable.',
    whyItMatters:
      'Every loop, function call, and arithmetic operation simplifies to registers moving bits through an ALU millions or billions of times per second. Knowing the instruction cycle makes stack traces, CPU-bound profiling, and ARM vs x86 cloud choices intuitive.',
    learningObjectives: [
      'Identify the exact roles of the Program Counter (PC), Instruction Register (IR), general-purpose registers, ALU, and Control Unit.',
      'Trace register and PC values step by step across a 4-instruction sequence.',
      'Compare RISC (ARM64) and CISC (x86-64) instruction-set philosophies.',
    ],
    prerequisiteReview: [
      { concept: 'Binary Numbers & Two Complement', recap: 'CPU hardware adds and compares fixed-width binary words.', lessonId: 'LES-002' },
    ],
    coreExplanation: {
      intuition:
        'Imagine a focused accountant working from a numbered checklist (instructions in RAM). A bookmark finger (Program Counter) points to the next line. The accountant copies two numbers onto scratch pads right on their desk (registers), punches them into a pocket calculator (ALU), jots the answer back on a pad, and slides the bookmark down one line (or jumps to another line if an IF check fires).',
      definition:
        'The CPU continuously repeats the Fetch-Decode-Execute cycle: it fetches the binary instruction addressed by the Program Counter (PC) into the Instruction Register (IR), decodes the opcode and operand registers via the Control Unit, performs arithmetic/logic inside the Arithmetic Logic Unit (ALU) or accesses memory, writes back results, and updates PC.',
      keyTerms: [
        { term: 'Register', meaning: 'Tiny ultra-fast storage slot built directly inside the CPU core (accessed in < 1 ns).' },
        { term: 'Program Counter (PC)', meaning: 'Special register storing the memory address of the next instruction to fetch.' },
        { term: 'ALU', meaning: 'Digital circuit that performs integer addition, subtraction, bitwise ops, and comparisons.' },
        { term: 'ISA (Instruction Set Architecture)', meaning: 'Contract defining valid binary instructions and registers (e.g., x86-64, ARM64, RISC-V).' },
      ],
      mechanics: [
        'In the Von Neumann architecture, program instructions and program data share the same RAM address space (modern CPUs split L1 instruction and data caches on-chip for speed).',
        'Conditionals (if/else) and loops work via comparison flags set by the ALU followed by a conditional jump instruction that overwrites the PC.',
        'RISC designs (ARM64, RISC-V) use simple fixed-length instructions optimized for pipelining and low power; CISC designs (x86-64) expose richer variable-length instructions and internally crack them into tiny micro-ops.',
      ],
      internalSteps: [
        'Fetch: copy instruction at address PC from L1i cache/RAM into IR; increment PC.',
        'Decode: Control Unit extracts opcode (e.g., ADD) and register IDs (R1, R2, R3).',
        'Execute: ALU computes R1 + R2 and updates condition flags (zero, negative, carry).',
        'Memory (if LOAD/STORE): read or write target address in cache/RAM.',
        'Write-back: store computed result into destination register R3.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les007-cycle',
        kind: 'flowchart',
        title: 'The Fetch-Decode-Execute cycle',
        caption: 'Every CPU core loops through these 5 stages billions of times per second.',
        explanation: 'A conditional branch changes PC inside Execute/Write-back, redirecting where the next Fetch reads.',
        items: [
          { label: '1. Fetch (PC -> IR)', detail: 'Load next instruction word', tone: 'default' },
          { label: '2. Decode (Control Unit)', detail: 'Split opcode & operands', tone: 'accent' },
          { label: '3. Execute (ALU)', detail: 'Add, compare, or compute addr', tone: 'ok' },
          { label: '4. Memory (Load/Store)', detail: 'Optional cache/RAM access', tone: 'warn' },
          { label: '5. Write-Back', detail: 'Update register & advance PC', tone: 'default' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Tracing a 4-instruction mini-program',
        scenario: 'Memory address 0x10..0x1C holds four 4-byte instructions; initial R1=10, R2=5, R3=0.',
        steps: [
          'PC=0x10: ADD R3, R1, R2 -> R3 becomes 15; PC advances to 0x14.',
          'PC=0x14: SUB R1, R1, R2 -> R1 becomes 5; PC advances to 0x18.',
          'PC=0x18: CMP R1, R2 -> ALU checks 5 - 5 = 0 -> Zero flag = 1; PC advances to 0x1C.',
          'PC=0x1C: BEQ 0x30 -> Since Zero flag is 1, PC jumps directly to 0x30 instead of 0x20.',
        ],
        conclusion: 'High-level if statements and loops compile down to simple ALU flag checks and PC jumps.',
      },
    ],
    codeExamples: [
      {
        title: 'Tiny Fetch-Decode-Execute simulator in JavaScript',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const regs = { R1: 10, R2: 5, R3: 0 };
const program = [
  ['ADD', 'R3', 'R1', 'R2'],
  ['SUB', 'R1', 'R1', 'R2'],
  ['JNZ', 'R1', 0], // Jump to index 0 while R1 != 0
];
let pc = 0;
let steps = 0;
while (pc < program.length && steps < 10) {
  const [op, a, b, c] = program[pc++];
  if (op === 'ADD') regs[a] = regs[b] + regs[c];
  else if (op === 'SUB') regs[a] = regs[b] - regs[c];
  else if (op === 'JNZ' && regs[a] !== 0) pc = b;
  steps += 1;
}
console.log({ steps, pc, regs });`,
        explanation: [
          'pc++ mimics fetching the current instruction and pointing PC to the next one.',
          'JNZ overwrites pc to create a loop back to index 0 until R1 reaches 0.',
          'Notice how R3 accumulates 15 on pass 1 and 10 on pass 2.',
        ],
        expectedOutput: `{ steps: 6, pc: 3, regs: { R1: 0, R2: 5, R3: 10 } }`,
        executionVerified: true,
        complexity: { time: 'O(instructions executed)', space: 'O(1) registers' },
      },
    ],
    practicalApplication: {
      summary: 'ISA and register models explain real cloud infrastructure and performance choices.',
      realSystems: [
        { system: 'Cloud ARM64 (AWS Graviton) vs x86-64', howUsed: 'Docker images must be compiled per ISA because binary opcodes and register encodings differ between ARM64 and x86-64.' },
        { system: 'Compilers & Loop Optimization', howUsed: 'Hot counters stay inside CPU registers instead of round-tripping through RAM on every iteration.' },
      ],
    },
    tradeoffs: {
      benefits: ['Clear ISA boundary lets hardware engineers upgrade internal silicon pipelines without breaking compiled software.'],
      costsAndLimits: ['Higher clock speed (GHz) alone no longer predicts speed due to heat limits and memory stalls.'],
      whenToUse: ['Use CPU architecture intuition when choosing multi-arch builds or diagnosing CPU-bound loops.'],
      whenNotToUse: ['Do not hand-write assembly for ordinary app logic; modern compilers beat humans on pipelining and register allocation.'],
      alternatives: [
        { option: 'RISC (ARM64 / RISC-V)', strengths: 'Simple decode, strong power efficiency', weaknesses: 'Slightly more instructions per task', bestFor: 'Mobile, laptops, cloud ARM servers' },
        { option: 'CISC (x86-64)', strengths: 'Dense instructions, legacy ecosystem', weaknesses: 'Complex decode hardware', bestFor: 'Desktop/server legacy workloads' },
      ],
    },
    commonMistakes: [
      {
        mistake: 'Assuming a 4 GHz CPU runs 4 billion lines of Python or JS per second.',
        whyItHappens: 'One high-level line compiles into dozens of machine instructions, plus memory/branch stalls and VM overhead.',
        howToAvoid: 'Think in cycles, instructions per cycle, and memory latency rather than line counts.',
      },
      {
        mistake: 'Trying to run an amd64 container binary natively on an ARM64 server.',
        whyItHappens: 'Different ISAs assign completely different meanings to the same opcode bytes.',
        howToAvoid: 'Build multi-arch images (linux/amd64,linux/arm64) or match runner and target architectures.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which CPU component stores the address of the next instruction to fetch?',
        options: ['ALU', 'Program Counter (PC)', 'Hard Drive Controller', 'L3 Cache'],
        correctIndex: 1,
        explanation: 'The Program Counter points to the next instruction address; branches overwrite PC to implement if/loops.',
      },
      {
        id: 'q2',
        question: 'Why does an x86-64 binary fail to execute natively on an ARM64 CPU?',
        options: [
          'ARM64 can run x86-64 binaries if the operating system is 64-bit',
          'They implement different Instruction Set Architectures (opcodes and register contracts)',
          'The failure happens only because ARM64 uses a different endianness by default',
          'x86-64 binaries fail because ARM64 cannot address more than 4 GB of RAM',
        ],
        correctIndex: 1,
        explanation: 'Different ISAs interpret binary machine code instructions differently.',
      },
    ],
    exercises: [
      {
        id: 'ex-les007-1',
        title: 'Trace a mini countdown loop',
        prompt: 'In the simulator above, suppose initial R1=15 and R2=5 (R3=0). Predict the exact values of steps, pc, and regs when the loop finishes.',
        requirements: ['Trace each iteration by hand before verifying with Node.'],
        hints: ['R1 starts at 15, drops to 10, then 5, then 0 (3 passes).'],
        evaluationCriteria: ['Correct final step count (9) and R3 value (10).'],
        solution: 'Pass 1: R3=20, R1=10, JNZ jumps.\nPass 2: R3=15, R1=5, JNZ jumps.\nPass 3: R3=10, R1=0, JNZ falls through.\nTotal: steps=9, pc=3, regs={ R1: 0, R2: 5, R3: 10 }.',
      },
    ],
    interviewConnection: {
      summary: 'Foundational CS interviews check whether you connect loops, conditionals, and container architecture to instructions and registers.',
      qbankSubjects: ['cs-architecture'],
      commonPrompts: ['Walk through the Fetch-Decode-Execute cycle.', 'Compare RISC vs CISC.'],
      followUps: ['How does pipelining speed up this cycle without increasing clock rate?'],
    },
    furtherLearning: [
      { title: 'Variables, Types, Expressions, Operators and Conditionals', reason: 'Move up into language-independent programming fundamentals.', lessonId: 'LES-013' },
      { title: 'Kernel Space, User Space, System Calls, Processes and Threads', reason: 'Learn how the OS saves and restores registers during context switches.', lessonId: 'LES-035' },
    ],
    references: [
      { title: 'Computer Organization and Design (Patterson & Hennessy)', url: 'https://www.elsevier.com/books-and-journals/book-companion/9780128201091', kind: 'book', note: 'Standard university textbook covering ISAs, ALU, and pipelining.' },
      { title: 'RISC-V Official Specifications', url: 'https://riscv.org/technical/specifications/', kind: 'standard', note: 'Open instruction set specification great for inspecting clean RISC encoding.' },
    ],
  },
];
