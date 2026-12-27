# Step 50 Testing and Validation

Results from the local Step 50 run on 2026-12-27.

## Commands

- `npm run validate:hardware`: 2 files, 9 tests, passed
- `npm run validate:qbank`: 401 items, 0 errors, 0 warnings, 47 `cs-architecture` items
- `npm run validate:cases`: 5 tests, passed
- `npm run validate:studio`: 9 tests passed, 160 starter smoke tests passed, 0 failed
- `npm run validate:lessons`: 135/160, 0 errors, 46 warnings
- `npm run validate:assessment`: 0 errors
- `npm run validate:practices`: passed
- `npm run validate:collaboration`: passed
- `npm run validate:knowledge`: passed
- `npm run validate:platform`: 13/13
- `npm run validate:workbench`: 21/21
- `npm run validate:sreops`: 6/6
- `npm run validate:dataplatform`: 15/15
- `npm run validate:aiengineering`: 9/9
- `npm run validate:cloudnative`: 10/10
- `npm run validate:securityengineering`: 7/7
- `npm run validate:networking`: 29/29
- `npm run validate:operatingsystems`: 11/11
- `npm run validate:databaseengineering`: 13/13
- `npm run validate:languageengineering`: 10/10
- `npm run validate:algorithmengineering`: 12/12
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test:examples`: 278/278
- `npm test` alone: 90/90 files, 467/467 tests
- `npm run build`: passed. `index` 994.66 kB, gzip 275.43 kB. `hardware-engineering-view` 108.40 kB, gzip 31.63 kB
- `npm run smoke:dist`: 149 assets, 0 errors

Live counts confirmed after that run: published cases 100, structured learning paths 76, published Studio projects 157.

## Engine coverage

Hardware tests cover gate truth tables, adders, mux, decoder, flip-flop clocking, number conversion, two's complement wrap, sign extension, overflow, IEEE 754 edges, endianness, `ADD R1, R2, R3`, invalid registers and jumps, pipeline stalls with and without forwarding, cache hits, misses, replacement, invalid configs, MESI E then S then M and I, hierarchy sequential versus random cost, CPU-time and Amdahl rejection, DMA busy ticks, and GPU divergence.

Journey tests open the learning journey, logic truth table, CPU step, cache sequence, and performance calculator in jsdom.

## Failures during authoring

`npm test` first failed because 20 new architecture answers were below the word minima, and because `app.test.tsx` still expected `361 / 10,200`. Answers were expanded. The app test now expects `401 / 10,200`. No validator or word minimum was weakened.

`validate:studio` printed an older sqlite CHECK error from an existing starter. Smoke still reported 160 passed and 0 failed.

## Browser QA

Live browser QA was not run. This environment has no project Playwright browser workflow for the Hardware route. jsdom journeys passed. Viewport, keyboard, and assistive-technology QA were not claimed.
