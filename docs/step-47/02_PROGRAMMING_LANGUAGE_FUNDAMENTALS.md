# Programming Language Fundamentals

The fundamentals module separates a language from one implementation.

## What the module teaches

- A programming language is a notation for computation. The machine runs instructions.
- Machine language is the instruction encoding of a processor family.
- Assembly names those instructions and still maps closely to the machine.
- High-level languages hide registers and addresses behind expressions, types, and libraries.
- C and C++ are commonly compiled ahead of time, and a toolchain can emit other targets.
- Java source is compiled to JVM bytecode and then interpreted or JIT-compiled by a runtime.
- CPython compiles Python to bytecode and interprets that bytecode.
- JavaScript engines typically parse, compile, and later JIT hot functions.
- TypeScript type-checks and then erases types to JavaScript.
- SQL is declarative. The engine chooses a plan.

## Typing and paradigms

Static typing checks types before or during compilation. Dynamic typing checks many operations while the program runs. Strong and weak typing are treated as informal labels, not a complete taxonomy. Type inference fills omitted types.

Paradigms overlap. A language can be imperative, object-oriented, functional, and concurrent at once. The module also names declarative, logic, procedural, event-driven, concurrent, and domain-specific languages.

## Representative languages

C, C++, Rust, Go, Java, Python, JavaScript, TypeScript, Haskell, and SQL are used as examples of different execution models and language characteristics. The module refuses the slogan that every interpreted language skips compilation.

## Integration

`LES-004` remains the published lesson for compilers, interpreters, and virtual machines. The language route links that lesson instead of republishing it.
