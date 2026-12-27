# Type Systems

The type module covers static and dynamic typing, inference, primitive and composite types, products, sums, algebraic data types, function types, generics, parametric polymorphism, subtyping, variance, constraints, annotations, structural and nominal typing, soundness, safety, gradual typing, and dependent types as an advanced topic.

## Implemented checker

`src/domain/language-engineering/analyze.ts` checks `dfs-lang-v1` for:

- `number`, `string`, and `bool`
- Optional annotations
- Operator and assignment compatibility
- Function arity
- Symbol records with name, kind, type, and scope

The typed sample `let y: string = "a"; let z: number = y;` fails with an annotated-number mismatch.

## Limits

The checker is a subset. It is not TypeScript, rustc, or a complete production type system. It does not implement generics, variance, or dependent types. Those topics remain course explanations.

## TypeScript note

The course and the sourced TypeScript case state that type annotations are erased and do not change JavaScript runtime behavior.
