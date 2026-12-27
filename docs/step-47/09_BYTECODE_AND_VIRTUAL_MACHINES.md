# Bytecode and Virtual Machines

`src/domain/language-engineering/bytecode.ts` implements an educational stack VM.

## Instruction set

`PUSH_CONST`, `LOAD`, `STORE`, `ADD`, `SUB`, `MUL`, `DIV`, `EQ`, `NE`, `LT`, `GT`, `LE`, `GE`, `AND`, `OR`, `NOT`, `NEG`, `JMP`, `JZ`, `CALL`, `RET`, `PRINT`, and `HALT`.

## Execution

The VM keeps a program counter, operand stack, locals, call frames, and output. The learner can load a program and step one instruction. The named-function sample prints `7`.

## Limits

- Named calls only. Closures are supported by the interpreter and are not supported by this VM.
- Step limit 500.
- Not the JVM, CPython, V8, the CLR, or WebAssembly.
- No bytecode verification engine, class loader, or JIT.

## Documentation comparisons

The bytecode module compares stack and register machines and cites JVM frames, CPython bytecode inspection, WebAssembly validation, JavaScript hybrid execution, and CLR runtime services at documentation level.
