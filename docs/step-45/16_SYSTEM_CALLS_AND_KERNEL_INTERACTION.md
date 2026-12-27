# System Calls and Kernel Interaction

## Coverage

The system-call module explains the user-to-kernel transition, arguments, return values, error codes, privilege boundaries, overhead, and tracing. It distinguishes a library function from a system call and names `open`, `read`, `write`, `close`, `fork`, `exec`, `wait`, `mmap`, `socket`, `connect`, and `accept`.

Question Bank item `os-0015` covers library call versus system call. Diagnostic exercise `diag-strace` uses a controlled `openat` sample that returns `EACCES`.

## Boundary

Examples are educational. The app does not attach `strace` to a host process.
