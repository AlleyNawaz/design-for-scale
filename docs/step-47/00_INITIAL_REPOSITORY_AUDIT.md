# Initial Repository Audit

Inspected on 2026-12-27 against the live working tree. Earlier step reports were used only as maps. Planned features were not assumed to exist.

## Product constraints

- Design for Scale is a local-first React 19, Vite 6, TypeScript 5.8, and Tailwind CSS v4 SPA.
- There is still no hosted learner API, account login, or applied learner database.
- Learner progress stays in browser localStorage.
- Anonymous public learning must remain available.
- Mobile navigation is limited to seven slots: Home, Dashboard, Learn, Practice, Labs, Build, and Prep.
- Simulations must be labeled as educational.
- Learner code must not run on the host machine, and the product must not claim a sandbox that was not verified.
- Live browser QA tooling was not available during this audit.

## What already exists

### Published language and compiler lessons

`CRS-01` publishes:

- `LES-001` through `LES-003` for hardware, binary, and encoding
- `LES-004` How Compilers, Interpreters and Virtual Machines Execute Code
- `LES-007` fetch-decode-execute

`CRS-03` publishes programming fundamentals:

- `LES-013` Variables, Types, Expressions, Operators and Conditionals
- `LES-014` Loops, Iteration Patterns, Functions, Scope and Closures
- `LES-015` Arrays, Strings and Immutability
- `LES-016` Pointers, References, Stack vs Heap and Garbage Collection Basics
- `LES-017` Recursion and the call stack
- `LES-018` Error handling, modules, debugging, and testing

`CRS-10` publishes paradigm and OOP lessons `LES-044` through `LES-047`.

These lessons are real. `LES-004` already distinguishes AOT, bytecode, and JIT, and notes that CPython compiles to bytecode. The published lessons do not include a working lexer, parser, AST explorer, educational interpreter, bytecode stepper, or type checker.

### Related Step 45 and Step 46 material

- Step 45 operating systems route covers processes, scheduling, virtual memory, concurrency, and allocation. It links CPU and scheduling labs. It does not implement a language runtime or garbage collector.
- Step 46 database route covers query parsing conceptually through published SQL lessons and a labeled SQL subset evaluator. That evaluator is not a general programming-language front end.
- `LES-016` and Question Bank `pl-0001` and `pl-0002` already cover stack versus heap and mark-and-sweep at explanation level.

### Execution environments

- Practice coding challenges store a draft solution locally and state that the draft is not executed.
- There is no host compiler, no Node `eval` playground for learner programs, and no verified sandbox.
- A new language lab must interpret a documented subset inside the app. It must not call the host JavaScript engine on learner source.

### Question Bank, paths, cases, and Studio

- `programming-languages` has 6 published questions, `pl-0001` through `pl-0006`. Topics are stack and heap, mark-and-sweep, the JavaScript event loop, and testing. Compiler front ends, bytecode, type systems, and language memory models are thin or absent.
- Learning paths already include foundations and software engineering paths that mention `CRS-01` and `CRS-03`. There is no compiler or interpreter path.
- Case domains include `Developer infrastructure`. There is no published compiler or runtime documentation case from this audit.
- Project Studio categories are Backend, Database, Distributed systems, Infrastructure, Full-stack, and System design implementation. There is no language-engineering category and no tokenizer or parser project.
- Published Studio count after Step 46 is 102.
- Question Bank count after Step 46 is 322.

### Platform integration after Step 46

- Dedicated routes exist for `sre`, `data`, `ai`, `cloud`, `security`, `network`, `os`, and `database`.
- Desktop navigation, search, Curriculum cards, and error-boundary reset follow that pattern.
- CI validators currently end at `validate:databaseengineering`.
- Knowledge Workspace notes and bookmarks already exist.

## What is incomplete

- No documented teaching grammar with a deterministic lexer and parser.
- No AST or intermediate-representation explorer.
- No controlled interpreter with an execution trace.
- No educational bytecode virtual machine.
- No subset type checker.
- No reachability and mark-and-sweep laboratory for language heaps.
- No deterministic concurrency schedule laboratory at the language level.
- No optimization explorer that shows before and after intermediate code.
- Interview coverage for compilers, parsers, bytecode, and type systems is missing from the programming-languages shard.

## Inaccurate or incomplete explanations to avoid repeating

- Do not say every interpreted language skips compilation. `LES-004` already notes CPython bytecode.
- Do not treat strong versus weak typing as a complete language taxonomy.
- Do not present one runtime, such as V8 or CPython, as the behavior of every implementation.
- Do not describe the Step 45 memory labs as a garbage collector.

## What must not be duplicated

- Do not add a second code editor product, assessment engine, notes system, or dashboard.
- Do not republish `LES-004` or `LES-013` through `LES-018` as new canonical lessons.
- Do not execute learner JavaScript, Python, or shell commands on the host.
- Do not treat the educational interpreter as a production language runtime.

## Proposed architecture

- Add a lazy `language` route.
- Reuse published lessons, Step 45 OS labs, Step 46 database links, Project Studio, cases, the Question Bank, and the Knowledge Workspace.
- Implement deterministic engines for a documented subset named `dfs-lang-v1`: lexer, recursive-descent parser, AST, three-address IR, interpreter with a step limit, stack bytecode VM, subset type checker, mark-and-sweep heap, deterministic concurrency schedule, and constant folding.
- Persist route evidence in `dfs-language-engineering-v1`, outside dashboard mastery.
- Keep mobile navigation at seven slots.
- Label every laboratory as an educational subset.

## Audit verdict

The repository already teaches execution models and programming basics. It does not yet provide a safe, working front end, interpreter, bytecode stepper, or language-heap collector. Step 47 should add those laboratories and reuse the existing curriculum rather than invent a second tutorial system or a host execution environment.
