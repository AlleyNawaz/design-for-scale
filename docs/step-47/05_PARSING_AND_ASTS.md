# Parsing and ASTs

The parser is a recursive-descent parser in `src/domain/language-engineering/parser.ts`.

## Grammar

The published grammar covers programs, `let` declarations with optional type annotations, assignment, `if`, `while`, functions, `return`, and expressions. Expression layers encode `or`, `and`, equality, comparison, addition, multiplication, unary operators, and calls.

## Output

A successful parse returns both a parse tree and an AST. The parse tree follows the concrete grammar. The AST keeps the structure later stages need.

`SAMPLE_PROGRAMS.arithmetic` parses to a `let` whose initializer is addition, with multiplication on the right.

A missing semicolon fails the parse and reports a syntax error.

## Course coverage

The parsing module names recursive descent, predictive parsing, LL, LR fundamentals, operator-precedence parsing, ambiguous grammars, error recovery, and source locations. The implemented parser is recursive descent for `dfs-lang-v1` only. It is not an LR generator and it does not parse arbitrary languages.

## Lab B

The Parse section shows syntax errors, the parse tree, the AST, and the documented grammar. Learners can change expressions and observe the tree change. Reset restores the arithmetic sample.
