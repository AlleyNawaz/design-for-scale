# Syntax and Semantics

Syntax is whether a program is written in the language. Semantics is what the program means when it runs.

## Covered ideas

- Tokens, keywords, identifiers, literals, and operators
- Expressions, statements, declarations, and blocks
- Scope, name resolution, binding, and symbol tables
- Syntax rules and context-free grammars
- Concrete syntax and abstract syntax
- Operator precedence and associativity
- Syntax errors, static semantics, and dynamic semantics

## Teaching examples

`2 + 3 * 4` parses as `2 + (3 * 4)` in `dfs-lang-v1` because multiplication binds tighter than addition.

A successful parse is not proof that the program is correct. An undeclared name is a static semantic error in the subset. Division by zero is a dynamic semantic error.

## Where learners see it

The syntax module explains the distinction. The lexer and parser labs show tokens, parse trees, and ASTs. The type checker and interpreter show later failures.
