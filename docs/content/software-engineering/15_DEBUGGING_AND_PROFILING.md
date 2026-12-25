# 15. Debugging and Profiling Report

- **Canonical lessons:** `LES-018` (basic debugging/testing, Step 05), `LES-042` (Linux diagnostics, Step 05), and `LES-099` (systematic debug isolation loop, stack/heap/CPU profiling, race conditions, and safe production debugging, Step 06).
- **Real defect caught during Step 06:** Running `node --test` on `05-task-api-clean-hex` immediately caught `idGen()` incrementing on rejected input titles; fixed by validating before ID allocation.
