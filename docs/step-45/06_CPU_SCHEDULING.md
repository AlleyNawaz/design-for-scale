# CPU Scheduling

## Engine

`scheduleWorkload` accepts integer arrival and burst values. Waiting time is turnaround minus burst. Turnaround is finish minus arrival. Response time is first start minus arrival. A lower priority number means higher priority.

Supported algorithms:

- FCFS
- non-preemptive SJF
- SRTF, which preempts only when a ready process has strictly less remaining time
- Round Robin
- non-preemptive priority
- multilevel queue: interactive Round Robin with quantum 2 before batch FCFS, with batch work preempted when an interactive process arrives

Round Robin rule: processes that arrive during a quantum join the queue before the preempted process is appended.

## Verified workload

Jobs: P1 arrival 0 burst 4, P2 arrival 1 burst 3, P3 arrival 2 burst 1.

- FCFS waiting: 0, 3, 5. Average waiting 2.67. Average turnaround 5.33. Average response 2.67.
- SJF: P3 starts at 4. Average waiting 2.
- SRTF: P3 starts at 2. Average waiting 1.67.
- Round Robin quantum 2: slices P1 0-2, P2 2-4, P3 4-5, P1 5-7, P2 7-8. Waiting 3, 4, 2. Average waiting 3. P2 response 1.
- Priority: P2 starts at 4 because P1 runs to completion first.

Invalid empty workloads, zero bursts, and a zero quantum are rejected.

## Laboratory

Learners can add a process, set arrival, burst, priority, and queue, choose an algorithm, inspect the Gantt chart and metric table, compare average waiting across algorithms, and check a waiting-time guess.

## Linux note

The module mentions CFS virtual runtime and later EEVDF documentation. The laboratory is a teaching model, not the Linux scheduler. Multilevel feedback queues are explained in the module. The laboratory implements a two-level queue, not a full feedback scheduler.
