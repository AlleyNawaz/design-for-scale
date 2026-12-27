# Language and Compiler Curriculum Architecture

Step 47 adds a dedicated lazy `language` route. It does not replace the published lesson catalog.

## Published foundation reused

- `CRS-01`: `LES-004` and `LES-007` for execution models and fetch, decode, and execute
- `CRS-03`: `LES-013`, `LES-014`, `LES-016`, `LES-017`, and `LES-018`
- `CRS-10`: `LES-044` and `LES-045` for paradigms and object-oriented programming
- Step 45 `LES-035` and `LES-040` for processes, threads, and virtual memory
- Step 46 database route for the separate SQL subset, which is not a programming-language front end

## Route structure

The route sections are Learn, Lex, Parse, IR, Interpret, Bytecode, Types, Memory, Concurrency, Optimize, Paths, Interview, and Sources.

The Learn section presents:

- A four-step journey from language design through memory and optimization
- Links to the published lessons listed above
- Fourteen course modules with objectives, prerequisites, a simple explanation, a technical explanation, a text pipeline, an example, steps, mistakes, an exercise, an assessment prompt, an interview prompt, and a reading note
- Language design prompts that connect to Project Studio

## Modules

1. Programming language fundamentals
2. Syntax and semantics
3. Lexical analysis and parsing
4. ASTs and intermediate representation
5. Interpreter engineering
6. Compiler architecture
7. Bytecode, virtual machines, and execution engines
8. Type systems and type checking
9. Memory management and garbage collection
10. Runtime systems and execution models
11. Concurrency and language memory models
12. Compiler optimization
13. Language ecosystems and tooling
14. Language design and implementation

The module list has 14 entries. They are route companions. They do not create a second published lesson catalog.

## Teaching language

Laboratories use the documented subset `dfs-lang-v1`. The subset is not JavaScript, Python, C, or a host compiler. Limits include 4000 source characters, 800 tokens, 400 interpreter steps, call depth 24, 500 bytecode steps, 24 heap objects, and 80 loop iterations.

## Progress

Route evidence is stored in `dfs-language-engineering-v1`. It is not merged into dashboard mastery. Published-lesson completion still uses the existing mastery system.
