# Complexity Analysis

Lab A analyzes only documented snippet ids. It does not parse arbitrary learner code.

## Documented snippets

| Id | Time | Space |
| --- | --- | --- |
| `single-loop` | Theta(n) | Theta(1) |
| `nested-loops` | Theta(n^2) | Theta(1) |
| `binary-search-loop` | Theta(log n) | Theta(1) |
| `merge-sort` | Theta(n log n) | Theta(n) |
| `graph-bfs` | Theta(V + E) | Theta(V) |

An unknown id is refused with an explicit reason.

## What the course notes cover

The complexity module explains time, space, auxiliary space, input size, best, average, and worst cases, amortized analysis, Big O, Omega, Theta, little o, little omega, recurrences, recursion trees, master theorem, substitution, aggregate, accounting, and potential methods, expected complexity, output-sensitive cost, and cache-aware cost.

It also states that Big O is a growth bound, not a stopwatch reading. The performance lab reports analytical comparison counts and labels them as not measured runtimes.

## Limits

The analyzer is a labeled lookup of five teaching snippets. It is not a static analyzer for learner source.
