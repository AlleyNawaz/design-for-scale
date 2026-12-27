# Lexical Analysis

The lexer is implemented in `src/domain/language-engineering/lexer.ts`.

## Rules

- Identifiers start with a letter or underscore and continue with letters, digits, or underscores.
- Keywords are `let`, `if`, `else`, `while`, `fn`, `return`, `true`, `false`, `and`, `or`, `number`, `string`, and `bool`.
- Numbers are decimal integers or a single fractional part. `1.2.3` is a lexical error.
- Strings use double quotes and the escapes `\n`, `\t`, `\"`, and `\\`.
- Comments start with `//` and continue to the end of the line.
- Tokens record kind, lexeme, line, and column.
- Source is limited to 4000 characters and 800 tokens.

## Lab A

The Lex section lets a learner enter source, inspect token kinds and positions, and see lexical errors. Reset restores the arithmetic sample. The lab labels the result as an educational subset.

## Limits

The lexer does not tokenize JavaScript, Python, or any other host language. Regular expressions are explained as a notation for lexical rules. The implementation is a hand-written scanner, not a generated regular-expression engine.
