# Compiler Optimization

The optimization module explains constant folding, constant propagation, dead code elimination, common subexpression elimination, copy propagation, loop optimization, unrolling, strength reduction, inlining, escape analysis, register allocation, instruction scheduling, tail calls, vectorization, profile-guided optimization, link-time optimization, and JIT optimization.

## Implemented explorer

`optimizeIr` applies:

- Constant folding
- Constant propagation, including loads of known constants
- Unused temporary elimination

The fold sample rewrites `2 + 3` and later uses. The Optimize section shows IR before and after and lists the notes. It does not publish benchmark results.

## Trade-offs

The course names compilation time, runtime speed, memory, binary size, debuggability, and optimization complexity. It states that an optimization is not guaranteed to make every program faster.

## Limits

The explorer is not a production optimizer. It does not implement inlining, register allocation, or vectorization.
