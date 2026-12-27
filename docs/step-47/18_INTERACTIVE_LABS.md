# Interactive Labs

Labs live on the `language` route and reuse shared buttons, fields, and text areas.

## Labs

- Lab A Lexer explorer: tokens, kinds, positions, lexical errors, reset
- Lab B Parser and AST explorer: grammar, syntax errors, parse tree, AST, reset
- Lab C Interpreter playground: run, trace, environment, call stack, runtime errors, reset
- Lab D Bytecode VM: instruction listing, step, stack, locals, calls, reset
- Lab E Compiler pipeline: tokens, AST, IR, optimized IR, interpreter and VM output, reset
- Lab F Type checker: mismatches and symbol table, reset
- Lab G Memory and GC: allocate, root, reference, sweep, compact, fragmentation, reset
- Lab H Concurrency: race, lock, atomic, message, and async schedules
- Lab I Optimization: before and after IR, notes, reset

## Shared lab rules

Each lab has an objective, labeled educational behavior, interactive controls, and reset where a sample can be restored. Domain engines stay separate from the view. Tests cover engines and two learner journeys.

## Priority

Lexer, parser, interpreter, bytecode, and memory labs are implemented and exercised by unit tests.

## Limits

Labs model `dfs-lang-v1` and teaching heaps or schedules. They do not execute host languages. Live browser QA was not run.
