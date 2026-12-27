# Intermediate Representations

`src/domain/language-engineering/ir.ts` lowers a `dfs-lang-v1` AST to three-address IR.

## What is implemented

- Constants, loads, stores, binary and unary operations
- Labels, jumps, and conditional jumps
- Function markers, parameters, calls, and returns
- A formatter that prints the IR listing

## What the course explains and the lab does not fully implement

The IR module explains visitors, static single assignment, control-flow graphs, basic blocks, data-flow analysis, and def-use chains. The teaching IR uses labels and jumps. It is not SSA and it is not LLVM IR.

## Pipeline

`runPipeline` shows source, tokens, AST, symbol and type notes, IR, optimized IR, bytecode, interpreter output, and VM output. The IR section of the route shows tokens, AST, IR, and optimized IR side by side.

## Limits

Teaching IR is a labeled educational representation. It is not a production compiler intermediate form.
