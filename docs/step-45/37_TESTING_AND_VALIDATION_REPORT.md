# Testing and Validation Report

Results from the local Step 45 run on 2026-12-27:

- `npm run validate:operatingsystems`: 2 files, 11 tests, passed
- `npm run validate:qbank`: 314 items, 0 errors, 22 operating-systems items
- `npm run validate:cases`: passed
- `npm run validate:studio`: passed, 93 smoke tests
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
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test:examples`: 211/211
- `npm test` alone: 81/81 files, 408/408 tests
- `npm run build`: passed. `index` 855.79 kB, gzip 246.83 kB. `operating-systems-view` 106.07 kB, gzip 33.22 kB
- `npm run smoke:dist`: 143 assets, 0 errors

## What the OS tests cover

Process and thread transitions, zombie reaping, scheduling metrics, invalid jobs, multilevel queue bounds, address translation, TLB hits, page replacement, copy-on-write, first fit, wait cycles, Banker safety, lost updates, reader-writer teaching states, producer-consumer blocking, permissions, unlink lifetime, I/O models, diagnostic grading, and local progress persistence.

Journey tests open the route, run FCFS, create a process, translate the default address, record a TLB miss, open diagnosis, files, paths, and interview sections.

## Failures fixed before the passing run

- Round Robin expectation was updated to the documented queue rule, average waiting 3.
- `createTlb` success now returns `ok: true`, which the memory section requires.
- Journey matchers were aligned with the rendered diagnosis sentence and repeated permission text.
- QBank depth failures on `os-0013` and `os-0019` were fixed by lengthening explanations.
- Dirty COW incident fields were aligned with the case schema.

Live browser QA was not run. `validate:lessons` refreshed the generated date in `docs/content/content-inventory.json` from 2026-12-26 to 2026-12-27. Lesson counts did not change.
