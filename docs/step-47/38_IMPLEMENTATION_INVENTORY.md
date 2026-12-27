# Implementation Inventory

## Domain

`src/domain/language-engineering/` contains AST limits, lexer, parser, analyzer, IR, interpreter, bytecode VM, memory, concurrency, pipeline, learning content, and progress.

## UI

`src/components/language-engineering/language-engineering-view.tsx`

## Wiring

- `src/App.tsx` lazy route `language`
- Desktop nav, search, Curriculum card, Learn highlight, error-boundary reset

## Content

- `src/data/studio-projects/language-engineering.ts`
- `src/data/engineering-cases/language-engineering.ts`
- `src/data/qbank/shards/programming-languages.ts`
- Learning paths in `src/domain/learning/catalog.ts`
- Starters under `examples/studio-starters/`

## Tests and validation

- `src/domain/__tests__/language-engineering.test.ts`
- `src/domain/__tests__/language-engineering-journeys.test.tsx`
- `scripts/validate-languageengineering.mjs`
- `package.json` script `validate:languageengineering`
