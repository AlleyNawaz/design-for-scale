# Step 57 Algorithm Mathematics

## Teaching scope

Module 11 builds on LES-021, LES-025, and Step 48. It teaches a mathematical definition of algorithms, correctness, preconditions, postconditions, loop invariants, termination, recurrence relations, recursion trees, the substitution method, the master theorem, Big O, Big Omega, Big Theta, amortized analysis, the aggregate method, the accounting method, the potential method, average-case analysis, worst-case analysis, and expected complexity.

Step 48 remains the algorithm-trace route. This module derives recurrences and bounds.

## Verified examples

- For `T(n) = 2 T(n/2) + n` with `T(1) = 0`, the teaching value at `n = 16` is `n log2 n = 64`. Master theorem case 2 gives `Theta(n log n)`.
- Analytical growth at `n = 16` includes `n^2 = 256`. Those values are not measured runtimes.
- Eight appends that start at capacity 1 and double when full copy 7 items. Including the 8 writes, amortized writes per append are `1.875`.

## Trees

Module 12 teaches rooted, binary, full, complete, and balanced trees, height, traversals, spanning trees, tree counting, recursion trees, heaps, tries, prefix trees, decision trees, expression trees, syntax trees, and abstract syntax trees.

The tree laboratory assumes a complete level-order layout. For keys `1,2,3,4,5,6,7` it reports 7 nodes and height 2.

LES-030 remains the published tree and heap implementation lesson.
