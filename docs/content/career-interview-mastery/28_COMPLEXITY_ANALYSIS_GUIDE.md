# 28 Complexity Analysis Guide

Big O describes asymptotic growth, not line counts. Evaluate best, average, worst, and amortized costs across both time and auxiliary space.

- Compare `O(1)`, `O(log n)`, `O(n)`, `O(n log n)`, `O(n^2)`, and `O(2^n)`.
- Account for recursion stack depth, sorting auxiliary buffers, and hash table collision worst cases.
- Pair every coding solution in `src/data/career-prep/coding-problems.ts` with explicit time and space complexity.
