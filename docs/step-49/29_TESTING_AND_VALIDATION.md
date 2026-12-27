# Testing and Validation

Results from the local Step 49 run on 2026-12-27, after the Learn module wording change:

- `npm run validate:networking`: 3 files, 29 tests, passed
- `npm run validate:qbank`: 361 items, 0 errors, 0 warnings, 31 `computer-networking` items
- `npm run validate:cases`: 5 tests, passed
- `npm run validate:studio`: 9 tests passed, 145 starter smoke tests passed, 0 failed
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
- `npm run validate:operatingsystems`: 11/11
- `npm run validate:databaseengineering`: 13/13
- `npm run validate:languageengineering`: 10/10
- `npm run validate:algorithmengineering`: 12/12
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test:examples`: 263/263
- `npm test` alone: 88/88 files, 458/458 tests
- `npm run build`: passed. `index` 969.80 kB, gzip 270.17 kB. `networking-engineering-view` 107.66 kB, gzip 32.04 kB
- `npm run smoke:dist`: 148 assets, 0 errors

Live counts confirmed after the same run: published cases 86, structured learning paths 68, published Studio projects 142.

## Engine coverage

Protocol tests cover VLSM, IPv6 prefixes, delay arithmetic, encapsulation, MAC learning, VLAN separation, routing, link failure, static loops, TCP handshake and retransmission, congestion drops, DNS cache and failures, HTTP parsing, TLS validation failures, load balancing, CDN hit and bypass, socket labels, and capacity estimates.

## Failures during the earlier authoring run

`net-0028` initially missed the expert word minimum and was expanded. `net-0030` initially missed the advanced word minimum and was expanded. No validator was weakened.

Studio smoke output includes an expected SQLite CHECK failure message from an existing starter. The overall starter smoke result remained 145 pass and 0 fail.

## Not run

Live browser QA was not run. Playwright was not installed in this environment. Standards conformance was not claimed. Remote GitHub Actions was not run.
