# 08. Clean Code and Refactoring Report

- **Canonical lesson:** `LES-047` (`CRS-10`) plus interactive **Code Smell & Refactoring Drill** inside `git-refactoring-lab.tsx`.
- **12 code smells covered:** Long Method, Large Class/God Object, Primitive Obsession, Feature Envy, Data Clumps, Shotgun Surgery, Divergent Change, Duplicate Code, Deep Nesting, Excessive Conditionals, Inappropriate Intimacy, and Dead Code.
- **Safe refactoring sequence:** Characterization test first -> single tiny structural transform -> verify behavior -> separate refactor commits from feature commits.
- **Verification:** Before/after guard-clause equivalence script verified verbatim in Node.js 26.
