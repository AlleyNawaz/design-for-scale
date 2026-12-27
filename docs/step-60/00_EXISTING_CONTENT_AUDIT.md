# Step 60 Existing Content Audit

Audit date: 2026-12-27
Repository: `/Users/alinawaz/Developer/design-for-scale`
Branch: `main`
HEAD: `cf5234b0697926073bcf152e02f04e0fa09e99ddb719c31db3b816743bbfdebb`
Inspection rule: this document records live files and live counts. Previous step reports were used as maps only.

## 1. Application architecture

Design for Scale is a local-first React 19, Vite 6, TypeScript 5.8, and Tailwind CSS v4 SPA. Learner progress lives in browser `localStorage`. The public learning path has no hosted learner API.

Confirmed live facts before Step 60 implementation:

- `package.json` scripts include validators through `validate:game`. There is no robotics validator.
- CI in `.github/workflows/ci.yml` runs those validators, then typecheck, lint, `test:examples`, `npm test`, build, and `smoke:dist`.
- `src/App.tsx` lazy-loads specialized routes through `game`. There is no dedicated robotics route.
- Desktop navigation in `src/components/shell/platform-nav.tsx` includes Game. Robotics engineering is absent as a top-level route.
- Mobile navigation still has seven slots: Home, Dash, Learn, Practice, Labs, Build, Prep.
- `PlatformRoute` in `src/components/shell/global-search-palette.tsx` has no robotics route.
- The error-boundary reset list ends at `dfs-game-engineering-v1`.
- Curriculum view has an Open game engineering entry. It has no robotics entry.
- Active phase in `docs/PROJECT_STATUS.md` is Step 59.
- `docs/step-60/` did not exist before this audit.
- Playwright is not a project dependency. The repository already uses Vitest and Testing Library.
- Route id `robotics` is unused as a platform route. A Step 60 route named `robotics` stays distinct from the seven-slot mobile navigation.
- There is no ROS 2, Gazebo, Webots, physical robot, drone, or real sensor integration in the application.

Live counts confirmed from source and tests at audit time:

- Published LessonV2 records remain 135 of 160. LES-133 through LES-157 and CRS-37/CRS-38 stay unpublished.
- Question Bank schema stays at 19 subjects. `qbank.test.ts` asserts 19 subjects and `QBANK_TOTAL_TARGET` 10200. The interviews test expects `927 / 10,200`.
- Last Question Bank IDs relevant to Step 60: `dsa-0047`, `cs-0073`, `os-0046`, `pl-0068`, `net-0063`, `sec-0088`, `sre-0054`, `ds-0078`, `hld-0056`, `lld-0043`, `ai-0038`.
- Published Studio projects: 309. One unpublished draft remains.
- Structured learning paths: 170, including 10 game paths.
- Published cases: 213 of 214. One unpublished draft remains.

## 2. Existing math, embedded, OS, networking, algorithm, AI, and simulation teaching

Published lessons already cover related foundations:

- LES-019 through LES-024 teach logic, combinatorics, graphs, probability, and statistics.
- LES-022 and LES-032 teach graphs and shortest paths.
- LES-001 and LES-010 teach CPU and cache hierarchy.
- LES-016 and LES-018 teach pointers and debugging.
- LES-035 through LES-038 teach processes, scheduling, concurrency, and deadlocks.
- LES-071 and LES-073 teach UDP and WebSockets.
- LES-114 teaches threat modeling.
- LES-126 and LES-127 teach machine learning and neural networks.
- The mathematics, embedded, hardware, OS, networking, algorithms, AI, game, distributed, backend, and security routes already exist.

No published lesson is a robotics, ROS 2, kinematics, SLAM, or motion-planning course. Step 60 must add a dedicated route and reuse those published lessons instead of republishing them.

Reusable Step 58 and Step 59 material stays in those routes:

- Embedded laboratories teach GPIO, PWM, encoders as hardware signals, real-time scheduling, and device safety. Step 60 should link to them for robot hardware, not duplicate a second microcontroller course.
- Game laboratories teach A* on a teaching grid, behavior trees, NPC state machines, and physics integration. Step 60 needs robot-specific kinematics, localization, ROS 2, and navigation models. The game A* grid is not a robot occupancy map.

## 3. Reusable systems

- Specialized-route pattern from Steps 44 through 59: lazy view, local progress key, educational simulations, learning paths, Question Bank items on existing subjects, hypothetical cases, Studio starters, validator, and CI hook.
- Project Studio remains the only long-form project system.
- Case library remains the only case system.
- Question Bank remains the only interview bank.
- Mobile navigation stays at seven slots.

## 4. Question Bank subject decision

The Step 60 prompt asks for a dedicated robotics engineering subject. The live bank, schema, UI, and tests require 19 subjects:

- `QBankSubjectSchema` is a 19-value enum.
- `QBANK_SUBJECTS` has 19 entries.
- `qbank.test.ts` asserts 19 subjects, target 10200, and 19 keys in `report.bySubject`.
- `qbank-browser.tsx` displays the subject count over 19.

Adding a 20th subject would change schema, taxonomy, target total, UI copy, and existing tests together. The instruction not to modify existing tests merely to make them pass argues against a quiet subject add. Step 60 therefore keeps 19 subjects and spreads robotics items into existing subjects. A dedicated subject is documented as not added.

## 5. Boundary

Step 60 teaches robotics engineering, robot mathematics, kinematics, dynamics, sensors, actuators, control, real-time software, ROS 2 concepts, localization, mapping, planning, manipulation, mobile robots, aerial robots, simulation, distributed robots, safety, industrial automation, human-robot interaction, multi-robot systems, and robot AI. It does not replace the embedded, mathematics, OS, networking, algorithm, AI, or game routes.

Laboratories are educational simulations. They do not run ROS 2, Gazebo, Webots, a physical robot, a drone, or a real sensor.

## 6. Decision

Add a lazy `robotics` route labeled Robotics. Persist route evidence in `dfs-robotics-engineering-v1`. Keep published LessonV2 count at 135 of 160. Keep the Question Bank at 19 subjects. Do not claim ROS 2 execution, Gazebo, physical robot hardware, drone flight, real sensor readings, certification, or safety-critical suitability.
