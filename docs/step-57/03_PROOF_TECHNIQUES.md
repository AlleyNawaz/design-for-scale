# Step 57 Proof Techniques

## Methods

Module 4 teaches direct proof, proof by contradiction, proof by contrapositive, proof by cases, mathematical induction, strong induction, structural induction, counterexamples, invariants, existence proofs, uniqueness proofs, and correctness arguments.

A learner constructs a proof by stating the claim, naming the assumptions, writing the chosen method, checking the base or the cases, and concluding only after those steps hold.

## Worked claims on the route

The proof laboratory shows worked arguments for:

- A direct proof that the sum of two even integers is even.
- A contradiction proof that the square root of 2 is irrational.
- A contrapositive proof that if `n^2` is even then `n` is even.
- A cases proof for absolute value.
- A counterexample that `n^2 > n` fails at `n = 1`.

The induction laboratory checks `1 + ... + n = n(n+1)/2`. For `n = 10` the closed form is 55. The laboratory also compares the closed form with a running sum.

The Hoare laboratory shows the assignment triple `{x = 2} x := x + 1 {x = 3}` and a teaching sum-loop invariant.

## Correctness connections

Loop correctness needs initialization, maintenance, and termination. Recursive algorithms use the recursive call as the inductive hypothesis. Binary search keeps the target inside the current range. Sorting arguments use the loop or recursive invariant of the stated algorithm. Graph arguments use visited sets or discovered components. Recurrence arguments use induction or a closed form under stated conditions.

LES-020 already introduces induction. This route writes the steps.

## Limits

The proof laboratory displays worked arguments. It does not accept an arbitrary learner proof and certify it. A passing laboratory check of one numeric example is not a general proof.
