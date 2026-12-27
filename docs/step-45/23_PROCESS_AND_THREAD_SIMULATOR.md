# Process and Thread Simulator

## What it does

- Create a process or a child process.
- Add a thread.
- Dispatch, block, and wake.
- Send simulated `SIGSTOP` and `SIGCONT`.
- Write a heap key shared by threads of that process.
- Exit a child into a zombie state and reap it with wait.
- Show states, stacks, heap keys, and the process tree.

## Labels

The section states that the model does not inspect or control the host operating system. Transitions are deterministic.

## Limits

Resource limits, daemon supervision, and a full signal table are taught in the module. The simulator implements a bounded teaching subset. Journey tests create a process and read its ready state.
