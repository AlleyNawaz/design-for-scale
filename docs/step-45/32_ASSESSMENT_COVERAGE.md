# Assessment Coverage

## Question Bank

After Step 45 the bank contains 314 items. Operating-systems items are 22: `os-0001` through `os-0022`.

New items:

- `os-0011` FCFS waiting and turnaround
- `os-0012` Round Robin response time
- `os-0013` virtual address translation
- `os-0014` FIFO, LRU, and optimal replacement
- `os-0015` library call versus system call
- `os-0016` pipes versus shared memory
- `os-0017` containers versus virtual machines
- `os-0018` high CPU investigation
- `os-0019` memory pressure and leaks
- `os-0020` wait-for graph deadlock
- `os-0021` open and unlink
- `os-0022` context-switch cost

Each item has a correct explanation. `validate:qbank` reported 314 items and 0 errors. The depth test rejected two new items until their explanations met the word minimums. Those explanations were lengthened. Counts were not inflated with duplicates.

## Other assessment

Module assessment prompts, diagnostic multiple-choice exercises, case questions, and Studio acceptance tests also assess the material. The existing assessment engine was reused.

## Limits

Not every topic in the Step 45 prompt has a separate bank item. Virtualization and some Linux directory details are assessed on the route and in cases rather than as extra bank questions. The bank keeps the existing explanation schema. Diagnostic exercises are the multiple-choice laboratory checks.
