# Real-World Language and Compiler Case Studies

Cases were added to the existing Step 32 library in domain `Developer infrastructure`.

## Sourced cases

- `ecs-cpython-bytecode-docs`: Python `dis` documentation. Accessed 2026-12-27. The page says the module supports analysis of CPython bytecode by disassembling it, and that this bytecode is used by the compiler and the interpreter.
- `ecs-jvm-structure-docs`: JVM Specification chapter 2 for Java SE 21. A frame has local variables and an operand stack. The operand stack is last-in, first-out.
- `ecs-typescript-erasure-docs`: TypeScript handbook basics. Static checking. Annotations are erased and do not change JavaScript runtime behavior.
- `ecs-rust-ownership-docs`: Rust Book ownership chapter. Each value has an owner. There is only one owner at a time. The value is dropped when the owner goes out of scope.
- `ecs-wasm-intro-docs`: WebAssembly 3.0 introduction. Portable low-level code format. No ambient access. The embedder supplies imports.

## Hypothetical cases

- `ecs-parse-recovery-hypothetical`
- `ecs-type-mismatch-hypothetical`
- `ecs-gc-cycle-hypothetical`
- `ecs-data-race-hypothetical`

Hypothetical titles are labeled hypothetical. They do not claim a company incident.

## Distinctions

Each sourced case separates documented facts, engineering interpretation, and limitations. The cases do not invent private implementation details or performance measurements. `validate:cases` passed 5 tests.
