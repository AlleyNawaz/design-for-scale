# Step 60 Testing and Validation

Validation date: 2026-12-27. Commands were executed in this repository after the Step 60 implementation. Unrun checks are named as unrun. This file records the latest closeout revalidation.

## Executed

- `npm run validate:lessons`: 135 of 160 published, 0 errors, 46 warnings
- `npm run validate:qbank`: 991 questions, 0 errors, 0 warnings. Beginner 208, intermediate 397, advanced 272, expert 114. Code examples 89. Diagrams 7
- `npm run validate:assessment`: 135 published lessons, 274 quiz items, 12 applied, 0 errors
- `npm run validate:cases`: 5 of 5 passed
- `npm run validate:studio`: 9 tests and 322 smoke checks, passed
- Remaining CI validators from practices through game passed, including `validate:practices` 4 of 4, `validate:embedded` 8 of 8, `validate:mathematics` 10 of 10, `validate:game` 9 of 9, and `validate:backendengineering` 9 of 9
- `npm run validate:robotics`: 2 files, 7 tests, passed. Duration 1.42s
- `npm run typecheck`: 0 errors
- `npm run lint`: 0 errors
- `npm run test:examples`: 440 of 440 passed
- `npm test`: first run in this closeout failed 1 test. `app.test.tsx` could not find the heading `System Design & Engineering Roadmap` after opening Curriculum. The suite was rerun alone. Immediate rerun passed 110 files and 576 tests. Duration 39.26s. Tests were not modified.
- `npm run build`: passed. Index 1356.76 kB, gzip 356.76 kB. `robotics-engineering-view` 171.17 kB, gzip 47.22 kB. `robotics-engineering-items` 100.32 kB, gzip 31.50 kB
- `npm run smoke:dist`: required files 4, assets 170, 0 errors

Live counts confirmed from catalog load: published lessons 135, learning paths 180, published cases 223, all cases 224, published Studio projects 319, all Studio projects 320, Question Bank 991, subjects 19.

A starter acceptance run for `robotics-two-link` failed 3 tests with `NOT_IMPLEMENTED: run`, which is the expected scaffold state.

`validate:studio` and `test:examples` printed an expected SQLite CHECK message while still passing.

The production build warned that some chunks exceed 500 kB. That warning is existing and was not treated as a failed build. The build also warned that real-world project modules are both dynamically and statically imported.

Independent recalculation matched 2D transform `(3, 6)`, 3D yaw `(2, 4, 0)`, forward kinematics `(1, 1)`, inverse kinematics `0` deg and `90` deg, Jacobian tool velocity `(-1, 1)`, stretched Jacobian determinant `0`, gravity torque `4.905`, PID `1.83`, Kalman `0.5/0.5/0.5`, camera u `420`, occupancy hit `0.7310585786300049`, occupancy miss `0.2689414213699951`, hover `14.715`, differential drive `0.5`, visual odometry `0.04`, battery `120` Wh and `3` h, A* cost `3`, trapezoid time `3` s, latency `7` ms inside `10` ms, and TF2 teaching compose world X `13`.

`ros2`, `gazebo`, `gz`, and `webots` were not found on this machine.

## Not executed

- Live browser, mobile screenshot, and screen-reader QA. Playwright is not a project dependency.
- ROS 2, DDS, TF2, Gazebo, or Webots execution
- Physical robot hardware, drone flight, or real sensor readings
- A measured robot benchmark
- Host execution of learner Studio code
- A dedicated diagram validator. None exists in `package.json`

`validate:lessons` still reports 46 existing warnings. Those warnings were not introduced as Step 60 lesson records.

## Closeout

HEAD remained `cf5234b0697926073bcf152e02f04e0fa09e99ddb719c31db3b816743bbfdebb`. The working tree stays dirty with uncommitted Steps 38 through 60 work. Nothing was committed, pushed, or deployed.
