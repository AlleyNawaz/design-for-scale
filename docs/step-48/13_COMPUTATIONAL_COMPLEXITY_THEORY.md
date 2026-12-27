# Computational Complexity Theory

Lab H explains P, NP, NP-completeness, verification versus solving, the halting problem, and the difference between practical slowness and a hardness proof.

## Documented claims

- P contains decision problems solvable in polynomial time.
- NP contains decision problems whose yes answers can be verified in polynomial time.
- NP-complete problems are in NP and NP-hard.
- P versus NP is unsolved. The laboratory does not claim that the question has been answered.
- The halting problem is undecidable.
- A problem can be hard in practice without a proof of NP-completeness.

## Certificate checks

The laboratory can check a tiny 3-SAT assignment for the clause `(a or not b or c)` and a proposed vertex cover on edges `0-1` and `1-2`. Learners can change the assignment and the proposed cover. Checking a certificate is not a solver.

## Limits

The laboratory does not implement a general SAT solver, a reduction engine for every classic problem, or a PSPACE decision procedure. Space classes are introduced only at a teaching level.
