# Step 57 Automata and Formal Languages

## Teaching scope

Module 13 builds on Step 47 and LES-044. It teaches alphabets, strings, languages, formal grammars, regular expressions, finite automata, deterministic finite automata, nondeterministic finite automata, state transitions, transition tables, regular languages, closure properties, DFA minimization, the equivalence of regular expressions and automata, context-free grammars, pushdown automata, parse trees, and ambiguous grammars.

Engineering connections include lexical analysis, parsing, protocol validation, compilers, and programming language design. Step 47 remains the lexer and parser route.

## Laboratories

- The DFA laboratory accepts a binary string with an even number of `1`s. The route title names DFA and NFA. The implemented machine is that even-parity DFA. It is not a general NFA engine.
- The CFG laboratory checks membership in `{ a^n b^n | n >= 1 }` with the grammar `S -> a S b | a b`. It is a membership check for one language.

Verified examples:

- `1010` is accepted by the even-1s DFA.
- `111` is rejected.
- `1011` is rejected.
- `aabb` is accepted by the `a^n b^n` checker.
- `aaab` is rejected.

Input length is bounded.
