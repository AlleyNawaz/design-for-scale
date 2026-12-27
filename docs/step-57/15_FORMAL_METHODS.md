# Step 57 Formal Methods

## Teaching scope

Module 22 teaches formal specifications, preconditions, postconditions, invariants, Hoare logic, Hoare triples, program verification, model checking, state-space exploration, temporal logic, safety properties, liveness properties, formal refinement, equivalence, and verification limitations.

Engineering connections include critical software, distributed systems, concurrency, and secure programming.

A Hoare triple `{P} S {Q}` claims partial correctness: if `P` holds and `S` terminates, then `Q` holds. Loops need invariants. A passing test suite is not this proof.

Safety says a bad state never occurs. Liveness says a good state eventually occurs. A finite test can miss a liveness failure. State explosion limits model checking.

## Laboratory

The Hoare laboratory shows:

- The assignment triple `{x = 2} x := x + 1 {x = 3}`, justified by substitution.
- A teaching sum-loop invariant.

The laboratory reads worked examples. It is not a production model checker and it does not verify arbitrary learner programs.

LES-020 and LES-053 remain the published induction and concurrency lessons.
