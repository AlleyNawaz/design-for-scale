# Compiler Architecture

The compiler module separates architecture from one toolchain.

## Stages taught

1. Front end: lexing, parsing, and static semantics
2. Middle end: IR and optimization
3. Back end: instruction selection, registers or stack slots, and object code
4. Linking: symbol resolution and relocation
5. Load and run

The module also covers source-to-source compilation, native compilation, bytecode compilation, calling conventions, stack frames, object files, static linking, dynamic linking, executable formats, and diagnostics.

## Diagram

The route uses a text pipeline: source, front end, IR and optimization, code generation, object file, linker, executable.

## What the product implements

The language route implements a teaching pipeline through IR, optimized IR, and bytecode for `dfs-lang-v1`. It does not emit object files, run a linker, or produce a native executable.

## Toolchains

GCC, Clang, LLVM, rustc, and the Go toolchain are named as implementations of compiler ideas. They are not invoked by this app.
