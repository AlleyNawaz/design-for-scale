# CPU Scheduling Laboratory

## Controls

Learners can add a process with id, arrival, burst, priority, and queue, reset the default workload, choose FCFS, SJF, SRTF, Round Robin, priority, or multilevel queue, set a Round Robin quantum, inspect the Gantt chart and metric table, compare average waiting, and submit a waiting-time guess.

## Default display

The default algorithm is FCFS on the verified three-job workload, so the page shows average waiting 2.67.

## Verification

`operating-systems.test.ts` checks the metric tables and rejects invalid input. The older `os-scheduling` lab and `scheduleProcesses` were left unchanged.
