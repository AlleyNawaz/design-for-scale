import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const OS_LINUX_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-040', domainId: 'DOM-06', courseId: 'CRS-09', moduleId: 'MOD-09-01',
    lessonType: 'os', difficulty: 'Intermediate', estimatedMinutes: 65, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-010', 'LES-035'], relatedLessonIds: ['LES-041', 'LES-043'],
    prevLessonId: 'LES-039', nextLessonId: 'LES-041', legacyLessonId: 'processes-threads-virtual-memory',
    tags: ['virtual-memory', 'paging', 'tlb', 'page-fault', 'copy-on-write', 'thrashing'],
    title: 'Virtual Memory, Page Tables, TLB, Page Faults and Replacement',
    summary: 'Trace virtual-to-physical address translation via multi-level page tables and TLB, understand demand paging/copy-on-write, and diagnose thrashing and OOM kills.',
    outcomePreview: 'You will split a 4 KB virtual address into page number + offset and explain why fork() is fast even for large processes.',
    whyItMatters: 'Virtual memory is why two programs can both use address 0x4000 without colliding, why Linux launches Redis background snapshots via fork() quickly, and why exceeding RAM triggers catastrophic disk thrashing or OOMKilled.',
    learningObjectives: [
      'Trace virtual address -> TLB -> page table -> physical RAM frame (or page fault to disk).',
      'Compare FIFO, LRU, and Clock page replacement and explain thrashing.',
      'Explain how copy-on-write makes fork() cheap until pages are modified.',
    ],
    prerequisiteReview: [{ concept: 'CPU Caches & Isolation', recap: 'Every process gets its own isolated memory space managed by the OS.', lessonId: 'LES-035' }],
    coreExplanation: {
      intuition: 'Virtual memory is like giving every office worker their own private numbered binder (pages 1..1000). A hidden librarian (MMU + OS page table) maps each person Page 5 to a real shared warehouse shelf (physical RAM frame) so nobody ever overwrites another worker notes.',
      definition: 'Virtual memory splits address spaces into fixed pages (typically 4 KB). The CPU Memory Management Unit (MMU) translates Virtual Page Numbers (VPN) to Physical Frame Numbers (PFN) using page tables accelerated by the fast Translation Lookaside Buffer (TLB) cache.',
      keyTerms: [
        { term: 'TLB', meaning: 'Tiny fast hardware cache of recent VPN -> PFN translations (~1 ns).' },
        { term: 'Page Fault', meaning: 'Exception when a requested virtual page is not yet mapped in RAM (minor: already in memory/COW; major: read from disk).' },
        { term: 'Copy-on-Write (COW)', meaning: 'Parent and forked child share read-only physical frames until either writes, duplicating only that modified 4 KB page.' },
        { term: 'Thrashing', meaning: 'Active working set exceeds physical RAM, spending >90% time swapping pages to/from disk.' },
      ],
      mechanics: [
        'For 4 KB pages (2^12 = 4,096), lowest 12 bits are byte offset inside page; upper bits are VPN.',
        'Huge pages (2 MB) drastically shrink TLB miss overhead for massive databases and JVM heaps.',
        'On Linux with swap disabled (common in K8s), exhausting memory limit triggers the OOM Killer (SIGKILL, exit code 137).',
      ],
      internalSteps: [
        'CPU emits virtual address VA; MMU extracts VPN and 12-bit offset.',
        'Check TLB: hit returns PFN immediately (~1 ns).',
        'TLB miss walks multi-level page table in RAM (~100s ns) and fills TLB.',
        'If Present bit = 0 -> Page Fault trap -> OS loads 4 KB page from storage -> updates PTE -> retries instruction.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les040-vm', kind: 'flowchart', title: 'Virtual address translation path',
        caption: 'Fast path hits TLB in ~1 ns; cold page faults trap to disk (~100 us to ms).',
        explanation: 'Every process owns its own page table root register (CR3 on x86-64), isolating address spaces in hardware.',
        items: [
          { label: 'Virtual Addr', detail: 'VPN | 12-bit Offset', tone: 'accent' },
          { label: 'TLB Lookup', detail: 'Hit (~1 ns)', tone: 'ok' },
          { label: 'Page Table Walk', detail: 'Miss -> DRAM lookup', tone: 'warn' },
          { label: 'Physical Frame / Fault', detail: 'RAM or Disk load', tone: 'danger' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Clock/LRU page replacement fault trace (3 frames, ref [1,2,3,4,1,2])',
        scenario: 'Only 3 physical frames fit in RAM.',
        steps: [
          '1, 2, 3 load into empty frames (3 faults).',
          '4 evicts LRU page 1 -> frames [2,3,4] (fault #4).',
          '1 evicts 2 -> frames [3,4,1] (fault #5).',
          '2 evicts 3 -> frames [4,1,2] (fault #6): classic thrashing when working set (4) > RAM (3)!',
        ],
        conclusion: 'A working set even 1 page larger than RAM turns every access into a slow fault.',
      },
    ],
    codeExamples: [
      {
        title: 'LRU page-fault simulator showing working-set thrashing',
        language: 'javascript', runtimeVersion: 'Node.js 26', dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function lruFaults(refs, frames) {
  const cache = new Map();
  let faults = 0;
  for (const page of refs) {
    if (cache.has(page)) {
      cache.delete(page);
    } else {
      faults += 1;
      if (cache.size === frames) cache.delete(cache.keys().next().value);
    }
    cache.set(page, true);
  }
  return faults;
}

const seq = [1, 2, 3, 4, 1, 2, 3, 4];
console.log('3 frames (thrash!):', lruFaults(seq, 3), 'faults');
console.log('4 frames (fits!):  ', lruFaults(seq, 4), 'faults');`,
        explanation: ['JS Map preserves insertion order, making LRU eviction O(1).', 'Adding just 1 more frame slashes faults in half (8 -> 4).'],
        expectedOutput: `3 frames (thrash!): 8 faults
4 frames (fits!):   4 faults`,
        executionVerified: true,
        complexity: { time: 'O(refs)', space: 'O(frames)' },
      },
    ],
    practicalApplication: {
      summary: 'Virtual memory directly explains container crashes, Redis BGSAVE, and DB tuning.',
      realSystems: [
        { system: 'Redis RDB Snapshots (fork)', howUsed: 'Uses Copy-on-Write so snapshotting stays fast; however heavy writes during save can double RAM usage!' },
        { system: 'Kubernetes OOMKilled (Exit 137)', howUsed: 'Kernel kills container exceeding cgroup memory limit immediately.' },
      ],
    },
    tradeoffs: {
      benefits: ['Full process isolation, transparent disk extension, safe shared read-only libraries, fast COW fork.'],
      costsAndLimits: ['Page-table memory overhead and TLB miss latency on huge scattered heaps.'],
      whenToUse: ['Monitor RSS vs memory limit and page-fault rates; leave generous headroom for Redis fork COW.'],
      whenNotToUse: ['Do not rely on disk swap to hide undersized production RAM for latency-sensitive APIs.'],
      alternatives: [
        { option: '4 KB pages', strengths: 'Fine granularity, low waste', weaknesses: 'More TLB misses on GB heaps', bestFor: 'Default OS workloads' },
        { option: '2 MB Huge Pages', strengths: 'Far fewer TLB misses', weaknesses: 'Higher waste & compaction care', bestFor: 'Large DB buffer pools' },
      ],
    },
    commonMistakes: [
      { mistake: 'Reading "Virtual Memory (VSZ)" as actual RAM consumed.', whyItHappens: 'Reserving address space consumes almost zero physical DRAM until touched.', howToAvoid: 'Monitor Resident Set Size (RSS) and container cgroup working_set_bytes.' },
      { mistake: 'Running Redis at 90% RAM with BGSAVE enabled.', whyItHappens: 'Heavy writes trigger COW page copies during fork, pushing RAM past 100% -> OOM kill.', howToAvoid: 'Keep headroom proportional to write mutation rate during snapshots.' },
    ],
    quiz: [
      { id: 'q1', question: 'What hardware structure caches recent virtual-to-physical page translations?', options: ['ALU', 'TLB (Translation Lookaside Buffer)', 'HDD controller', 'Instruction decoder'], correctIndex: 1, explanation: 'The TLB caches recent virtual-to-physical translations so most lookups avoid a slower page-table walk in RAM.' },
      { id: 'q2', question: 'Why is Linux fork() nearly instant even for a 2 GB process?', options: ['The kernel copies the entire 2 GB address space before the child runs', 'Copy-on-Write shares read-only physical frames until either process modifies a page', 'The child starts with an empty page table and faults every page in from disk', 'fork only duplicates the first stack frame and leaves the rest unmapped'], correctIndex: 1, explanation: 'Only the page tables copy initially; modified 4 KB pages duplicate lazily on write.' },
    ],
    exercises: [
      {
        id: 'ex-les040-1', title: 'Split a 4 KB virtual address',
        prompt: 'For 4 KB pages (0x1000 bytes), split virtual address 0x00405A20 into its Virtual Page Number (VPN) and page offset.',
        requirements: ['Separate top hex digits (VPN) and bottom 3 hex digits (offset).'],
        hints: ['4,096 = 2^12 = 3 hex digits (12 bits).'],
        evaluationCriteria: ['Exact VPN 0x00405 and offset 0xA20.'],
        solution: '12-bit offset = bottom 3 hex digits: 0xA20 (2,592 bytes into page).\nVPN = upper digits: 0x00405.',
      },
    ],
    interviewConnection: {
      summary: 'Staple OS/systems question connecting hardware MMU to Redis, Postgres, and K8s OOM debugging.',
      qbankSubjects: ['operating-systems'],
      commonPrompts: ['Trace what happens on a page fault.', 'Explain copy-on-write and thrashing.'],
      followUps: ['Why do large databases sometimes enable huge pages?'],
    },
    furtherLearning: [{ title: 'File Systems, Inodes, File Descriptors, Journaling and fsync', reason: 'Explore how persistent files map onto disk blocks.', lessonId: 'LES-041' }],
    references: [
      { title: 'OSTEP Chapter 18-22: Paging, TLB & Replacement', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-tlbs.pdf', kind: 'book', note: 'Clear textbook walkthrough of page tables and TLBs.' },
      { title: 'Linux Kernel Docs: Memory Management', url: 'https://docs.kernel.org/admin-guide/mm/', kind: 'doc', note: 'Official docs for paging, huge pages, and OOM behavior.' },
    ],
  },
  {
    id: 'LES-041', domainId: 'DOM-06', courseId: 'CRS-09', moduleId: 'MOD-09-01',
    lessonType: 'os', difficulty: 'Intermediate', estimatedMinutes: 60, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-011', 'LES-035'], relatedLessonIds: ['LES-042', 'LES-061'],
    prevLessonId: 'LES-040', nextLessonId: 'LES-042',
    tags: ['filesystem', 'inode', 'file-descriptor', 'journaling', 'fsync', 'page-cache'],
    title: 'File Systems, Inodes, File Descriptors, Journaling and fsync',
    summary: 'Trace directory entries -> inodes -> disk blocks, explain why deleting an open huge log does not free space immediately, and guarantee crash durability with fsync + rename.',
    outcomePreview: 'You will diagnose "disk full yet du shows empty" incidents and write crash-safe atomic file updates.',
    whyItMatters: 'Web servers crash with "Too many open files" (EMFILE), disks fill with deleted unclosed logs, and naive file overwrites corrupt configs on sudden power loss. Every answer lies in inodes, FDs, page cache, and fsync.',
    learningObjectives: [
      'Trace path name -> dentry -> inode -> data blocks and compare hard links vs symbolic links.',
      'Explain why disk blocks remain allocated until both link count AND open file-descriptor count reach 0.',
      'Apply write-temp -> fsync -> atomic rename to prevent half-written files on crash.',
    ],
    prerequisiteReview: [{ concept: 'Storage & DMA', recap: 'OS caches disk blocks in RAM (page cache) before flushing asynchronously.', lessonId: 'LES-011' }],
    coreExplanation: {
      intuition: 'An inode is a book catalog card holding metadata (owner, size, permissions, block pointers): NOT the filename! Directories simply map human filenames to inode numbers. Deleting a filename while a process still reads the book keeps the pages on disk until the reader finally closes it.',
      definition: 'Unix filesystems decouple filenames (directory entries) from file identity (inodes). Processes reference open files via integer File Descriptors (FDs). Journaling writes metadata intents to a log before mutating structures, ensuring fast crash recovery.',
      keyTerms: [
        { term: 'Inode', meaning: 'Metadata structure holding permissions, timestamps, size, link count, and block pointers (no filename!).' },
        { term: 'Hard Link vs Symlink', meaning: 'Hard link adds another filename pointing to the SAME inode; symlink stores a text path pointer.' },
        { term: 'File Descriptor (FD)', meaning: 'Small integer handle (0 stdin, 1 stdout, 2 stderr, 3+ files/sockets) inside per-process FD table.' },
        { term: 'fsync()', meaning: 'Forces dirty OS page-cache bytes straight down to persistent storage before returning.' },
      ],
      mechanics: [
        'Unlinking (rm) decrements inode link_count; disk blocks free ONLY when link_count == 0 AND open_fd_count == 0.',
        'write() returns as soon as bytes land in RAM page cache: NOT durable until fsync() completes!',
        'rename() within the same filesystem atomically swaps directory pointer so readers see either old file or complete new file, never half-written bytes.',
      ],
      internalSteps: [
        'Open temp file -> write full payload.',
        'Call fsync(temp_fd) so data blocks hit persistent storage.',
        'Close temp_fd and call atomic rename(temp, target).',
        'Call fsync(parent_dir_fd) for strict directory metadata durability.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les041-fd', kind: 'flowchart', title: 'Process FD -> Open File -> Inode -> Storage Blocks',
        caption: 'Removing a filename drops the directory link, yet the FD still keeps the inode alive.',
        explanation: 'This exact indirection explains why `rm huge.log` fails to reclaim disk space until the logging service restarts or rotates.',
        items: [
          { label: 'Process FD Table', detail: 'fd=3 -> open file', tone: 'accent' },
          { label: 'Directory Entry', detail: 'app.log -> inode #842', tone: 'default' },
          { label: 'Inode #842', detail: 'links=0, fds=1 (KEPT!)', tone: 'warn' },
          { label: 'NVMe Blocks', detail: 'Freed once fds=0', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Diagnosing df = 100% full when du shows only 10 GB used',
        scenario: 'An operator deleted a 90 GB app.log with rm, yet df still reports disk 100% full.',
        steps: [
          'Running `lsof +L1` reveals nginx/node still holds fd=7 open pointing to (deleted) app.log.',
          'Because open_fd_count = 1, the kernel refuses to free those 90 GB of blocks yet.',
          'Reloading/restarting the process (or truncating live via logrotate copytruncate) drops fd=7 and immediately frees 90 GB.',
        ],
        conclusion: 'Always inspect `lsof +L1` when df and du disagree.',
      },
    ],
    codeExamples: [
      {
        title: 'Atomic crash-safe temp-file write + rename in Node.js',
        language: 'javascript', runtimeVersion: 'Node.js 26', dependencies: 'None (built-in node:fs)',
        runCommand: 'node example.mjs',
        code: `import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dfs-fs-'));
const target = path.join(dir, 'config.json');
const tmp = target + '.tmp';

const fd = fs.openSync(tmp, 'w');
fs.writeFileSync(fd, JSON.stringify({ ok: true }));
fs.fsyncSync(fd); // flush bytes to durable storage BEFORE rename
fs.closeSync(fd);
fs.renameSync(tmp, target); // atomic same-directory swap

console.log('saved:', fs.readFileSync(target, 'utf8'));
fs.rmSync(dir, { recursive: true, force: true });`,
        explanation: ['If power dies mid-write, target remains untouched with its previous complete JSON.', 'fsyncSync ensures the temp file contents are durable before pointing target at them.'],
        expectedOutput: `saved: {"ok":true}`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Filesystems, FDs, and fsync underpin databases, web servers, and safe config updates.',
      realSystems: [
        { system: 'PostgreSQL / SQLite WAL', howUsed: 'Call fsync() on the write-ahead log before confirming COMMIT to prevent data loss on power failure.' },
        { system: 'Nginx / High-Concurrency Proxies', howUsed: 'Raise ulimit -n (max open FDs) because every socket AND file consumes one file descriptor.' },
      ],
    },
    tradeoffs: {
      benefits: ['Inode separation enables hard links, live log rotation, and crash-safe atomic rename.'],
      costsAndLimits: ['Calling fsync() on every tiny write caps throughput heavily unless writes are batched (group commit).'],
      whenToUse: ['Write-temp-fsync-rename for configs, checkpoints, and critical local state.'],
      whenNotToUse: ['Do not run unbatched fsync per log line at 50k lines/sec.'],
      alternatives: [
        { option: 'Hard link', strengths: 'Shares inode, survives rename', weaknesses: 'Same filesystem only', bestFor: 'Atomic snapshots / backups' },
        { option: 'Symbolic link', strengths: 'Crosses filesystems & dirs', weaknesses: 'Breaks if target deleted', bestFor: 'Deploy current/ pointers' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using rm on an active huge log instead of rotating properly.', whyItHappens: 'Assuming disk frees immediately on rm.', howToAvoid: 'Use logrotate with reload signal (or truncate carefully).' },
      { mistake: 'Assuming fs.writeFileSync() guarantees durability across sudden power loss.', whyItHappens: 'Bytes stop in RAM page cache until fsync runs.', howToAvoid: 'Flush with fsync before renaming/acking durable commits.' },
    ],
    quiz: [
      { id: 'q1', question: 'Why might df report 100% disk full even after you delete a 50 GB log file?', options: ['unlink always waits for the next reboot before freeing blocks', 'A running process still holds an open file descriptor to the deleted inode', 'df reports free space only after a filesystem check', 'Deleting a file moves its blocks into swap until the disk is remounted'], correctIndex: 1, explanation: 'Blocks are reclaimed only when BOTH link count and open FD count drop to 0.' },
      { id: 'q2', question: 'What does fsync() guarantee?', options: ['The write is visible to other processes, which already happens after write()', 'Flushes modified file pages from RAM page cache to persistent storage', 'The file is copied to a replica before the call returns', 'Future writes skip the page cache and go only to disk'], correctIndex: 1, explanation: 'Without fsync, power loss can discard recently written RAM page-cache buffers.' },
    ],
    exercises: [
      {
        id: 'ex-les041-1', title: 'Compare hard link vs symlink deletion',
        prompt: 'File A has hard link H and symlink S pointing to A. Now delete filename A. Explain whether H and S can still read the original bytes.',
        requirements: ['Explain inode link count for both cases.'],
        hints: ['Hard link increments inode link_count to 2; symlink stores only string path "A".'],
        evaluationCriteria: ['H succeeds (link_count=1); S becomes dangling/broken.'],
        solution: 'H STILL reads the data cleanly because deleting A drops link_count from 2 to 1.\nS breaks (dangling symlink) because it only points to the deleted text path "A".',
      },
    ],
    interviewConnection: {
      summary: 'Favorite practical Linux/backend question for SRE, DB, and senior engineers.',
      qbankSubjects: ['operating-systems', 'sre'],
      commonPrompts: ['Why does df disagree with du?', 'Hard link vs symlink?', 'How do you overwrite a file atomically?'],
      followUps: ['Why do sockets count against ulimit -n (open file limit)?'],
    },
    furtherLearning: [{ title: 'Linux Diagnostics: Processes, Memory, I/O and Networking Tools', reason: 'Practice real incident commands on Linux subsystems.', lessonId: 'LES-042' }],
    references: [
      { title: 'OSTEP Chapter 40: File System Implementation', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf', kind: 'book', note: 'Clear diagramming of inodes, bitmaps, and data blocks.' },
      { title: 'Linux man-pages: fsync(2)', url: 'https://man7.org/linux/man-pages/man2/fsync.2.html', kind: 'doc', note: 'Exact kernel durability guarantees and caveats.' },
    ],
  },
  {
    id: 'LES-042', domainId: 'DOM-06', courseId: 'CRS-09', moduleId: 'MOD-09-02',
    lessonType: 'lab', difficulty: 'Intermediate', estimatedMinutes: 55, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-005', 'LES-041'], relatedLessonIds: ['LES-043', 'LES-111'],
    prevLessonId: 'LES-041', nextLessonId: 'LES-043',
    tags: ['linux', 'diagnostics', 'vmstat', 'iostat', 'ss', 'lsof', 'load-average'],
    title: 'Linux Diagnostics: Processes, Memory, I/O and Networking Tools',
    summary: 'Map production symptoms straight to the right Linux CLI tool: load average, CPU/I/O wait, RAM/swap, open ports, and `/proc` inspection.',
    outcomePreview: 'You will distinguish CPU-bound load from disk I/O-wait load within 60 seconds using standard Linux tools.',
    whyItMatters: 'During an outage, guessing costs minutes. Reading vmstat, iostat, ss, and lsof systematically pinpoints whether CPU, memory, disk, or network is saturated.',
    learningObjectives: [
      'Distinguish Linux load average driven by runnable CPU tasks vs uninterruptible disk I/O wait.',
      'Select exact tools (ps, top, vmstat, iostat, ss, lsof) for each bottleneck symptom.',
      'Read open listening TCP ports and owning PIDs safely with ss.',
    ],
    prerequisiteReview: [{ concept: 'Pipes & Processes', recap: 'Combine diagnostic output safely with CLI filters.', lessonId: 'LES-005' }],
    coreExplanation: {
      intuition: 'Checking Linux subsystems mirrors a mechanic dashboard: engine RPM (CPU), fuel tank (RAM/disk), and traffic lane (network sockets). One gauge spikes first.',
      definition: 'Linux exposes live kernel counters under virtual `/proc` and `/sys` filesystems. Tools like vmstat, iostat, free, ss, and lsof simply format those kernel counters cleanly.',
      keyTerms: [
        { term: 'Load Average (Linux)', meaning: 'Average count of runnable (R) PLUS uninterruptible disk-wait (D) tasks over 1, 5, and 15 minutes.' },
        { term: 'iowait (%wa)', meaning: 'Fraction of time CPU sits idle specifically waiting for pending disk I/O.' },
        { term: 'ss -tulpn', meaning: 'Lists listening TCP/UDP sockets with numeric ports and owning process IDs (modern netstat).' },
      ],
      mechanics: [
        'Load average 12 on a 4-core box is overloaded ONLY if caused by CPU/I/O queueing: check `%us`/`%sy` vs `%wa` in vmstat/top first!',
        'High `si`/`so` (swap in/out) in vmstat proves RAM thrashing immediately.',
        'Always pair `free -h` "available" column (not raw "free") because Linux uses idle RAM as helpful disk page cache.',
      ],
      internalSteps: [
        'Run `uptime` & `vmstat 1 5` to separate CPU vs I/O vs swap.',
        'Check `iostat -xz 1` if %wa spikes; check `free -h` if swap/si/so spikes.',
        'Check `ss -tulpn` or `lsof -i :PORT` to inspect ports and connections.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les042-triage', kind: 'comparison', title: 'Symptom-to-Linux-Tool triage cheat sheet',
        caption: 'Start broad (USE method: Utilization, Saturation, Errors), then zoom into one subsystem.',
        explanation: 'Never restart a server blindly before capturing one quick snapshot of CPU, memory, I/O, and sockets.',
        table: {
          headers: ['Symptom', 'First Tool', 'Key Metric to Read'],
          rows: [
            ['High load average', 'vmstat 1 / top', 'r (runnable) vs b (blocked I/O), %us vs %wa'],
            ['Slow DB / disk writes', 'iostat -xz 1', '%util, await (ms), avgqu-sz'],
            ['RAM exhaustion / OOM', 'free -h / dmesg', 'available MB, si/so swap, OOM killer line'],
            ['Port in use / hung TCP', 'ss -tulpn / ss -s', 'LISTEN PID, TIME-WAIT / ESTAB counts'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Diagnosing load average 16 on an 8-core server with only 8% CPU busy',
        scenario: 'Alerts fire on load average = 16, yet top shows 8% user CPU and 72% wa (iowait).',
        steps: [
          'Because Linux counts uninterruptible disk-wait (D state) threads inside load average, blocked disk I/O inflates load to 16.',
          'Running `iostat -xz 1` confirms %util = 99% and await = 180 ms on the database volume.',
          'Fixing the missing index / runaway backup immediately drops wait and restores load < 2.',
        ],
        conclusion: 'Never scale up CPU cores when `%wa` reveals a saturated disk volume.',
      },
    ],
    codeExamples: [
      {
        title: 'Inspecting sample vmstat columns with safe POSIX parsing',
        language: 'bash', runtimeVersion: 'POSIX sh (macOS / Linux)', dependencies: 'Standard awk',
        runCommand: 'sh example.sh',
        code: `printf 'r b swpd free us sy id wa\\n1 0 0 420000 12 2 86 0\\n9 6 51200 12000 18 5 2 75\\n' \\
  | awk 'NR==1 {next} {print "r="$1, "b="$2, "us="$5"%", "wa="$8"%"}'`,
        explanation: ['Row 1 is healthy (86% idle, 0% iowait).', 'Row 2 shows severe disk bottleneck (6 blocked tasks, 75% iowait) plus swap activity.'],
        expectedOutput: `r=1 b=0 us=12% wa=0%
r=9 b=6 us=18% wa=75%`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Fast Linux triage shortens MTTR dramatically during real incidents.',
      realSystems: [
        { system: 'Netflix / Brendan Gregg USE Method', howUsed: 'Checks Utilization, Saturation, and Errors on every CPU, RAM, disk, and NIC resource in 60 seconds.' },
        { system: 'Production On-Call SSH Sessions', howUsed: 'Non-destructive read-only commands capture root-cause evidence before restarting crashed pods.' },
      ],
    },
    tradeoffs: {
      benefits: ['Zero external agent needed; read-only commands safe on live production nodes.'],
      costsAndLimits: ['Raw per-node snapshots lack historical trends (pair with Prometheus/Grafana dashboards).'],
      whenToUse: ['Live incident triage and verifying container/VM resource limits.'],
      whenNotToUse: ['Avoid heavy tracing tools (`strace` on hot production processes pauses syscalls noticeably!).'],
      alternatives: [
        { option: 'ss', strengths: 'Fast netlink kernel query', weaknesses: 'Linux-specific flags', bestFor: 'Production socket counts' },
        { option: 'lsof', strengths: 'Cross-platform macOS/Linux', weaknesses: 'Slower on busy servers', bestFor: 'Finding deleted open files (+L1)' },
      ],
    },
    commonMistakes: [
      { mistake: 'Panicking because `free -h` shows very little "free" RAM.', whyItHappens: 'Linux caches disk files in unused RAM and drops cache instantly on demand.', howToAvoid: 'Read the `available` column instead of `free`.' },
      { mistake: 'Attaching `strace` blindly to a high-RPS production database.', whyItHappens: 'ptrace stops every syscall twice, crushing throughput.', howToAvoid: 'Use lightweight sampling or eBPF tools in production.' },
    ],
    quiz: [
      { id: 'q1', question: 'On Linux, why can load average be high (e.g., 16 on 4 cores) while CPU usage is only 10%?', options: ['Kernel clock broke', 'Linux includes tasks stuck in uninterruptible disk I/O wait (D state) inside load average', 'RAM compressed', 'Too many symlinks'], correctIndex: 1, explanation: 'Blocked disk/NFS I/O inflates load average even while CPU cores sit idle waiting.' },
      { id: 'q2', question: 'Which column in `free -h` best tells you how much RAM apps can actually allocate without OOM?', options: ['used', 'shared', 'available', 'buff/cache'], correctIndex: 2, explanation: '`available` accounts for reclaimable page cache, giving the realistic headroom estimate.' },
    ],
    exercises: [
      {
        id: 'ex-les042-1', title: 'Triage 2 snapshots',
        prompt: 'Snapshot A: `us=96% wa=0% si=0 so=0`. Snapshot B: `us=10% wa=4% si=9500 so=12000`. Identify the exact bottleneck and first follow-up command for each.',
        requirements: ['Name CPU vs RAM thrashing.', 'Give safe next command.'],
        hints: ['High si/so = constant swap in/out.'],
        evaluationCriteria: ['Accurate diagnosis for both snapshots.'],
        solution: 'A: CPU-bound (follow up with perf/top/profiler to inspect hot threads).\nB: Memory thrashing/swapping (follow up with `ps aux --sort=-%mem` and `dmesg | tail` for OOM history).',
      },
    ],
    interviewConnection: {
      summary: 'Classic SRE & backend production-debugging interview round.',
      qbankSubjects: ['sre', 'operating-systems'],
      commonPrompts: ['How do you debug a sudden high load average on Linux?', 'What does "free" vs "available" RAM mean?'],
      followUps: ['Why should you be cautious running strace on a busy production API?'],
    },
    furtherLearning: [{ title: 'Linux Namespaces, Cgroups and How Containers Actually Work', reason: 'Complete CRS-09 by seeing how Docker isolates processes.', lessonId: 'LES-043' }],
    references: [
      { title: 'Brendan Gregg: Linux Performance Analysis in 60s', url: 'https://netflixtechblog.com/linux-performance-analysis-in-60-000-milliseconds-accc10403c55', kind: 'guide', note: 'Industry-standard 10-command incident checklist.' },
      { title: 'Linux man-pages: ss(8)', url: 'https://man7.org/linux/man-pages/man8/ss.8.html', kind: 'doc', note: 'Official socket statistics command reference.' },
    ],
  },
  {
    id: 'LES-043', domainId: 'DOM-06', courseId: 'CRS-09', moduleId: 'MOD-09-02',
    lessonType: 'os', difficulty: 'Intermediate', estimatedMinutes: 55, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-040', 'LES-041'], relatedLessonIds: ['LES-105', 'LES-106'],
    prevLessonId: 'LES-042', nextLessonId: 'LES-051',
    tags: ['containers', 'namespaces', 'cgroups', 'overlayfs', 'docker', 'vm'],
    title: 'Linux Namespaces, Cgroups and How Containers Actually Work',
    summary: 'Demystify Docker: containers are ordinary Linux processes isolated by namespaces (what you can see), capped by cgroups (what you can use), and layered via OverlayFS.',
    outcomePreview: 'You will explain why containers start in milliseconds vs VMs and why a kernel bug has wider blast radius across containers.',
    whyItMatters: 'Knowing containers are just Linux processes removes all "magic VM" confusion when debugging root-in-container security, CPU throttling, memory limits, and shared host kernels.',
    learningObjectives: [
      'List what PID, NET, MNT, UTS, and USER namespaces isolate.',
      'Explain how cgroups v2 enforce CPU and memory caps (and trigger OOMKilled).',
      'Compare container isolation against hypervisor-backed Virtual Machines.',
    ],
    prerequisiteReview: [{ concept: 'Virtual Memory & Filesystems', recap: 'Processes share kernel syscalls and view mounted filesystems.', lessonId: 'LES-041' }],
    coreExplanation: {
      intuition: 'Virtual Machines are separate houses with independent foundations, plumbing, and roofs (separate OS kernels). Containers are apartments inside ONE building: private locked rooms (namespaces) and utility meters capping water/power (cgroups), all resting on the exact same shared building kernel.',
      definition: 'A Linux container is a normal host process wrapped with three kernel primitives: namespaces (visibility isolation), control groups / cgroups (CPU, memory, I/O resource metering), and OverlayFS (union filesystem layering read-only image layers beneath a thin writable layer).',
      keyTerms: [
        { term: 'Namespaces', meaning: 'Isolate PID trees, network interfaces/ports, mount trees, hostnames, IPC, and user IDs.' },
        { term: 'cgroups v2', meaning: 'Meter and cap CPU time, memory bytes, PIDs, and disk I/O per process group.' },
        { term: 'OverlayFS', meaning: 'Stacks immutable base image layers with one copy-on-write top writable layer.' },
      ],
      mechanics: [
        'Because containers boot zero guest kernel, startup takes milliseconds and RAM overhead is negligible compared to VMs.',
        'Containers share the host Linux kernel: running as root inside a privileged container or hitting a kernel CVE can threaten the host (use non-root USER + seccomp + minimal capabilities).',
        'Multi-tenant untrusted code execution (serverless, code playgrounds) adds microVMs like Firecracker or gVisor for stronger kernel isolation.',
      ],
      internalSteps: [
        'Container runtime unpacks layered read-only image via OverlayFS.',
        'Calls clone() with namespace flags (PID, NET, MNT, UTS, IPC).',
        'Attaches process PID to cgroup limits and drops Linux capabilities.',
        'Executes entrypoint binary as PID 1 inside its own namespace.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les043-cmp', kind: 'comparison', title: 'Containers vs Virtual Machines vs microVMs',
        caption: 'Security isolation strengthens left to right; startup overhead grows slightly.',
        explanation: 'Choose isolation strength matching whether workloads are trusted internal services or untrusted third-party code.',
        table: {
          headers: ['Trait', 'Linux Container', 'microVM (Firecracker)', 'Traditional VM'],
          rows: [
            ['Kernel', 'Shared host kernel', 'Dedicated minimal kernel', 'Dedicated full guest OS'],
            ['Startup Time', '~tens of ms', '~hundreds of ms', 'Seconds to minutes'],
            ['Isolation Strength', 'Good (shared kernel risk)', 'Strong (hardware VT-x)', 'Strong (hardware VT-x)'],
            ['Typical Use', 'Microservices / CI', 'Serverless / code sandboxes', 'Legacy OS / strict multi-tenant'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why a container hits OOMKilled even though the host node has 40 GB free RAM',
        scenario: 'Host VM has 64 GB RAM; one container has cgroup memory limit 512 MiB and allocates 520 MiB.',
        steps: [
          'Kernel cgroup memory accounting hits 512 MiB hard ceiling inside that container group.',
          'Host free RAM does not save it: kernel OOM-kills the container process immediately (exit code 137).',
        ],
        conclusion: 'cgroups strictly enforce per-container ceilings independently of host free capacity.',
      },
    ],
    codeExamples: [
      {
        title: 'Modeling container primitive separation (namespaces vs cgroups)',
        language: 'javascript', runtimeVersion: 'Node.js 26', dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const containerSpec = {
  namespaces: ['pid', 'net', 'mnt', 'uts', 'ipc'], // WHAT it can see
  cgroups: { memoryMaxMB: 512, cpuQuotaPct: 100 }, // HOW MUCH it can use
  rootfs: 'OverlayFS (read-only layers + thin RW layer)',
  runAsNonRoot: true,
};
console.log('isolation axes:', Object.keys(containerSpec).length);
console.log('memory ceiling:', containerSpec.cgroups.memoryMaxMB + ' MB');`,
        explanation: ['Thinking across visibility (namespaces), quotas (cgroups), and layers (OverlayFS) explains nearly every container behavior.'],
        expectedOutput: `isolation axes: 4
memory ceiling: 512 MB`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Every Docker, Podman, and Kubernetes cluster relies straight on these Linux primitives.',
      realSystems: [
        { system: 'Docker & containerd', howUsed: 'Orchestrate OCI image layers, OverlayFS mounts, namespaces, and cgroups v2.' },
        { system: 'AWS Lambda / Fly.io', howUsed: 'Wrap multi-tenant functions in Firecracker microVMs so untrusted tenants never share one kernel.' },
      ],
    },
    tradeoffs: {
      benefits: ['Consistent packaging, tiny startup time, dense server utilization.'],
      costsAndLimits: ['Shared host kernel widens CVE blast radius; ephemeral writable layer loses unmounted files on restart.'],
      whenToUse: ['Trusted backend services, reproducible CI builds, Kubernetes deployments.'],
      whenNotToUse: ['Never execute untrusted user code inside a plain privileged Docker container without microVM/gVisor sandboxing.'],
      alternatives: [
        { option: 'Container', strengths: 'Ultra-fast, minimal overhead', weaknesses: 'Shared host kernel', bestFor: 'Standard microservices' },
        { option: 'microVM / VM', strengths: 'Hardware kernel isolation', weaknesses: 'Slightly higher memory', bestFor: 'Untrusted code / multi-tenant' },
      ],
    },
    commonMistakes: [
      { mistake: 'Storing uploaded user files or DB data inside the container writable layer with no volume.', whyItHappens: 'Forgetting containers are ephemeral.', howToAvoid: 'Mount persistent volumes or upload directly to object storage (S3).' },
      { mistake: 'Running containers as UID 0 (root) in production unnecessarily.', whyItHappens: 'Base images default to root.', howToAvoid: 'Set non-root USER, read-only rootfs, and drop unused Linux capabilities.' },
    ],
    quiz: [
      { id: 'q1', question: 'Which Linux kernel feature caps a container CPU and memory usage?', options: ['OverlayFS', 'Namespaces', 'Control groups (cgroups)', 'DNS'], correctIndex: 2, explanation: 'Namespaces isolate visibility (PIDs, network, mounts); cgroups meter and cap hardware resources.' },
      { id: 'q2', question: 'What do all Linux containers running on one host share?', options: ['Writable layers', 'The host Linux kernel', 'App passwords', 'PID 1 binary'], correctIndex: 1, explanation: 'Containers do not boot a guest OS kernel; they execute straight on top of the shared host kernel.' },
    ],
    exercises: [
      {
        id: 'ex-les043-1', title: 'Map container primitives to 3 behaviors',
        prompt: 'Identify which primitive (Namespace, cgroup, or OverlayFS) causes: (1) container thinks its process is PID 1, (2) container gets OOMKilled at 256 MB, (3) 10 containers share one immutable Ubuntu base layer.',
        requirements: ['Match all 3 accurately.'],
        hints: ['Visibility vs resource cap vs filesystem layers.'],
        evaluationCriteria: ['All 3 exact matches.'],
        solution: '1) PID Namespace.\n2) Memory cgroup.\n3) OverlayFS union filesystem.',
      },
    ],
    interviewConnection: {
      summary: 'Top DevOps/SRE/backend question: "How do containers differ from VMs under the hood?"',
      qbankSubjects: ['cloud-devops', 'operating-systems', 'security'],
      commonPrompts: ['Explain namespaces vs cgroups.', 'Why use microVMs for untrusted code execution?'],
      followUps: ['Why does running an app as root inside a container raise risk?'],
    },
    furtherLearning: [{ title: 'SDLC, Requirements Engineering, Agile, Scrum and Kanban', reason: 'Move into CRS-12 Software Engineering Fundamentals!', lessonId: 'LES-051' }],
    references: [
      { title: 'Linux man-pages: namespaces(7)', url: 'https://man7.org/linux/man-pages/man7/namespaces.7.html', kind: 'doc', note: 'Official documentation of all Linux isolation namespaces.' },
      { title: 'Linux Kernel Docs: Control Group v2', url: 'https://docs.kernel.org/admin-guide/cgroup-v2.html', kind: 'doc', note: 'Official cgroup v2 CPU/memory enforcement semantics.' },
    ],
  },
];
