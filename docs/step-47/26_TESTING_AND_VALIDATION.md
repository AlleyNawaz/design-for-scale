# Testing and Validation

Results from the local Step 47 run on 2026-12-27:

- `npm run validate:languageengineering`: 2 files, 10 tests, passed
- `npm run validate:qbank`: 334 items, 0 errors, 0 warnings, 18 `programming-languages` items
- `npm run validate:cases`: 5 tests, passed
- `npm run validate:studio`: 9 tests passed, 119 starter smoke tests passed, 0 failed
- `npm run validate:lessons`: 135/160, 0 errors, 46 warnings
- `npm run validate:assessment`: 0 errors
- `npm run validate:practices`: passed
- `npm run validate:collaboration`: passed
- `npm run validate:knowledge`: passed
- `npm run validate:platform`: passed
- `npm run validate:workbench`: 21/21
- `npm run validate:sreops`: 6/6
- `npm run validate:dataplatform`: 15/15
- `npm run validate:aiengineering`: 9/9
- `npm run validate:cloudnative`: 10/10
- `npm run validate:securityengineering`: 7/7
- `npm run validate:networking`: 14/14
- `npm run validate:operatingsystems`: 11/11
- `npm run validate:databaseengineering`: 13/13
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test:examples`: 237/237
- `npm test` alone: 85/85 files, 431/431 tests
- `npm run build`: passed. `index` 916.21 kB, gzip 259.00 kB. `language-engineering-view` 101.59 kB, gzip 29.07 kB
- `npm run smoke:dist`: 147 assets, 0 errors

## Engine coverage

Language tests cover lexer positions and unterminated strings, precedence ASTs and syntax errors, interpreter arithmetic, functions, loops, branches, closures, and division by zero, subset type errors, bytecode calls, constant folding, mark-and-sweep, fragmentation and compaction, deterministic concurrency schedules, and pipeline output `14`.

## Journey coverage

Journeys open the route, confirm the host-execution refusal, lex the sample, parse the sample, run the closure interpreter, show an environment line, load the VM, and step one instruction.

## Failures during the run

The first full `npm test` passed 431 tests and printed duplicate React key warnings for `path-memory-management`. The language path was renamed to `path-language-memory`. The second full `npm test` passed 431 tests with no such warning.

## Blocked checks

Live browser QA was not run. Remote GitHub Actions was not run. These results are local only.
