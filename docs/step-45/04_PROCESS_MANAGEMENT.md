# Process Management

## Coverage

The process module covers program versus process, lifecycle, creation, termination, states, process control information, PIDs, parent and child relationships, context switching, isolation, daemons, zombies, orphans, signals, and resource limits.

## Simulator

The Process section creates educational processes and threads. Learners can fork a child, dispatch, block, wake, send simulated `SIGSTOP` and `SIGCONT`, write a heap key, exit a child, and wait. The table shows state, threads, stacks, heap keys, and the process tree.

Each transition writes a log line. The model does not create or control host processes.

## Tests

`operating-systems.test.ts` creates a parent and child, adds a thread, dispatches the parent, writes shared memory, exits the child into a zombie state, and reaps it with wait.
