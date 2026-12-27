# Step 58 Testing and Validation

Validation date: 2026-12-27. Commands were executed in this repository after the Step 58 implementation. Unrun checks are named as unrun.

## Executed

- `npm run validate:lessons`: 135 of 160 published, 0 errors, 46 warnings
- `npm run validate:qbank`: 867 questions, 0 errors, 0 warnings. Beginner 177, intermediate 355, advanced 238, expert 97. Code examples 82. Diagrams 7
- `npm run validate:assessment`: 135 published lessons, 274 quiz items, 12 applied, 0 errors
- `npm run validate:cases`: 5 of 5 passed
- `npm run validate:studio`: 9 tests and 302 smoke checks, passed
- Remaining CI validators from practices through mathematics passed, including `validate:mathematics` 10 of 10, `validate:backendengineering` 9 of 9, and `validate:algorithmengineering` 12 of 12
- `npm run validate:embedded`: 2 files, 8 tests, passed. Duration 1.06s
- `npm run typecheck`: 0 errors
- `npm run lint`: 0 errors
- `npm run test:examples`: 420 of 420 passed
- `npm test`: 106 files, 560 tests, passed. Closeout re-run duration 21.45s
- `npm run build`: passed. Index 1288.18 kB, gzip 342.59 kB. `embedded-engineering-view` 132.78 kB, gzip 37.85 kB
- `npm run smoke:dist`: required files 4, assets 166, 0 errors

Live counts confirmed from catalog load: published lessons 135, learning paths 160, published cases 203, all cases 204, published Studio projects 299, all Studio projects 300, Question Bank 867, subjects 19.

A starter acceptance run for `emb-env-monitor` failed 3 tests with `NOT_IMPLEMENTED: run`, which is the expected scaffold state.

`validate:studio` and `test:examples` printed an expected SQLite CHECK message while still passing.

The production build warned that some chunks exceed 500 kB. That warning is existing and was not treated as a failed build. The build also warned that real-world project modules are both dynamically and statically imported.

Independent recalculation matched ADC LSB `0.0008056640625`, ADC code 2048 `1.65 V`, PWM 25 percent `5 ms`, PWM 50 percent `10 ms`, UART 8N1 `10` bits and `960` frames per second, bit time `104.16666666666667` us, battery `200` hours, RMS bound `0.7797631496846196`, utilization `0.65`, timer tick `1000000` Hz, timer period `1000` us, availability `0.9`, LoRa symbol `1.024` ms, CAN identifiers `128` and `64`, flash free `142144` bytes, SRAM free `47536` bytes, ISR load `2` percent, and duty-cycled average current `0.519` mA.

## Not executed

- Live browser, mobile screenshot, and screen-reader QA. Playwright is not a project dependency.
- A board flash, physical sensor read, serial capture, logic-analyzer capture, or hardware benchmark
- A real RTOS, MQTT broker, cloud service, or provisioning service
- Host execution of learner Studio code
- A dedicated diagram validator. None exists in `package.json`

`validate:lessons` still reports 46 existing warnings. Those warnings were not introduced as Step 58 lesson records.

## Closeout

HEAD remained `cf5234b0697926073bcf152e02f04e0fa09e99ddb719c31db3b816743bbfdebb`. The working tree stays dirty with uncommitted Steps 38 through 58 work. Nothing was committed, pushed, or deployed.
