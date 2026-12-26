# 23 Interview Language Guides (6 Languages)

## C++ (`cpp`)
- **Common Pitfall:** Signed 32-bit integer overflow; use long long where sums exceed 2e9.

## Java (`java`)
- **Common Pitfall:** Using `a - b` in comparator overflows; prefer `Integer.compare(a, b)`.

## Python (`python`)
- **Common Pitfall:** Default recursion limit 1000; deep DFS can hit RecursionError.

## JavaScript (`javascript`)
- **Common Pitfall:** Default `.sort()` sorts lexicographically as strings!

## TypeScript (`typescript`)
- **Common Pitfall:** Avoid excessive generic gymnastics under 45-min interview clocks.

## Go (`go`)
- **Common Pitfall:** Iterating Go maps is intentionally randomized order.

Pick the language whose standard library, sorting comparators, and hash semantics you know best under time pressure.
