# Grammar and Instruction Set Reference

## Language name

`dfs-lang-v1`

## Grammar

```
program     -> statement* EOF
statement   -> letDecl | assign | ifStmt | whileStmt | fnDecl | returnStmt | exprStmt
letDecl     -> "let" IDENT (":" type)? "=" expression ";"
assign      -> IDENT "=" expression ";"
ifStmt      -> "if" expression block ("else" block)?
whileStmt   -> "while" expression block
fnDecl      -> "fn" IDENT "(" params? ")" (":" type)? block
returnStmt  -> "return" expression? ";"
exprStmt    -> expression ";"
block       -> "{" statement* "}"
expression  -> or
or          -> and ("or" and)*
and         -> equality ("and" equality)*
equality    -> comparison (("==" | "!=") comparison)*
comparison  -> term (("<" | ">" | "<=" | ">=") term)*
term        -> factor (("+" | "-") factor)*
factor      -> unary (("*" | "/") unary)*
unary       -> ("!" | "-") unary | call
call        -> primary ("(" args? ")")*
primary     -> NUMBER | STRING | BOOLEAN | IDENT | "(" expression ")"
type        -> "number" | "string" | "bool"
```

## Bytecode

`PUSH_CONST`, `LOAD`, `STORE`, `ADD`, `SUB`, `MUL`, `DIV`, `EQ`, `NE`, `LT`, `GT`, `LE`, `GE`, `AND`, `OR`, `NOT`, `NEG`, `JMP`, `JZ`, `CALL`, `RET`, `PRINT`, `HALT`

## Determinism

The same source produces the same tokens, parse result, interpreter output, and bytecode steps in tests. The grammar and instruction set are also shown in the labs.
