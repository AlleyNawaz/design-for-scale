# Interpreter Engineering

`src/domain/language-engineering/interpreter.ts` is a tree-walking interpreter for `dfs-lang-v1`.

## Supported features

- Numeric, string, and boolean values
- Variables, arithmetic, comparisons, and boolean expressions
- `if` and `while`
- Functions, calls, return, and closures with lexical scope
- `print` as the only builtin
- Runtime errors for division by zero, missing names, type mismatches, step limits, and call depth

## Execution model

Environments map names to values and point to a parent. Assignment updates the nearest existing binding. Evaluation order is left to right. `and` and `or` short-circuit. Dynamic scope is explained in the course and is not the rule used by the interpreter.

The closure sample prints `1` then `2`.

## Trace

Each trace entry records the step, AST node, environment snapshot, call stack, and result. The Interpret section shows those fields after the learner runs the educational interpreter.

## Safety

The interpreter does not call host `eval`, open files, read environment variables, or run shell commands. Resource limits stop runaway programs.
