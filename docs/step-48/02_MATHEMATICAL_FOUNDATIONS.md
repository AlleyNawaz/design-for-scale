# Mathematical Foundations

The math module reuses `LES-020` and `LES-021`. It does not replace those lessons.

## What the route teaches

- Sets name the objects an algorithm stores or visits.
- Functions map an input to a result.
- Sums add a per-step cost.
- Logarithms appear when a range is halved.
- Factorials count permutations. Combinations count unordered subsets.
- Recurrences such as `T(n) = 2T(n/2) + n` describe divide and conquer.
- Induction proves a statement from a base case and an inductive step.
- Proof by contradiction assumes the opposite and derives an impossible fact.
- Proof by construction exhibits a witness such as a path or assignment.
- An invariant is a fact that stays true while the algorithm runs.
- Expected value is a probability-weighted average used in randomized analysis.

## Worked classroom checks

- Binary search keeps the invariant that the target, if present, lies between `low` and `high`.
- Insertion sort keeps the first `i` elements sorted after each outer iteration.
- The module exercise asks the learner to write that insertion-sort invariant.

## Limits

The route does not add a computer-algebra system. Published lessons remain the full math text. Formulas on this route are explained as engineering tools, not as measured runtimes.
