# Linux Diagnostic Laboratory

## Samples

Ten controlled exercises:

- `diag-ps` busy process
- `diag-free` memory pressure
- `diag-df` inode exhaustion
- `diag-vmstat` I/O wait
- `diag-lsof` deleted open file
- `diag-perm` world-writable config
- `diag-ss` listening socket
- `diag-journal` service permission failure
- `diag-strace` `openat` `EACCES`
- `diag-limits` soft open-file limit

## Safety

The page says these are controlled sample outputs and that the app does not run shell commands or read the host machine. Answers are graded locally. Diagnostic completion requires a correct answer on every exercise.

## Tests

`gradeDiagnostic` accepts the known correct choice for `diag-ps`, `diag-strace`, and `diag-limits`, and rejects an out-of-range choice.
