# Dynamic Programming

`LES-033` already introduces dynamic programming. Lab D shows state, transition, table, and reconstruction.

## Engines

- 0/1 knapsack with reconstruction of chosen items
- Longest common subsequence with reconstruction
- Edit distance
- Fibonacci tabulation
- Fibonacci top-down memoization with a visible cache

Dimensions are limited to 12.

## Laboratory behavior

Learners can change knapsack weights, values, and capacity, change LCS strings, step LCS table rows, compare Fibonacci bottom-up and top-down, and read the reconstruction.

The laboratory explains how `dp[i][w]` is defined. It does not show only a final number.

## Course coverage beyond the tables

Bitmask, interval, tree, digit, probability, and multi-dimensional DP are explained in the module notes. Traveling salesperson with bitmask DP is named as a representative problem. Those variants do not each have a separate table canvas.

## Limits

The workbench solves the documented teaching instances. It is not a general DP solver for arbitrary recurrence text.
