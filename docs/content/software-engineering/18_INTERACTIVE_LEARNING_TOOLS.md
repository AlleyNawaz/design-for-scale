# 18. Interactive Learning Tools Report

Added **2 interactive browser labs** expanding `LAB_CATALOG` from **12 -> 14**:

1. **`solid-patterns`** (`src/components/labs/solid-patterns-lab.tsx`, paired with `LES-046`):
   - SOLID Violation Diagnoser (instant validated feedback + reasoning).
   - Design Pattern Explorer (filterable across Creational, Structural, Behavioral, and Application non-GoF patterns with "Avoid When").
   - Clean / Hexagonal & Modular Monolith Dependency Rule Checker.
2. **`git-refactoring`** (`src/components/labs/git-refactoring-lab.tsx`, paired with `LES-052`):
   - Interactive Git Branch / Merge / Rebase commit DAG simulator with safety warnings.
   - Code Smell & Refactoring Drill with immediate fix explanations.

Automated UI test coverage: `src/domain/__tests__/se-labs.test.tsx`.
