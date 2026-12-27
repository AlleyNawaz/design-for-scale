# Step 58 Existing Content Audit

Audit date: 2026-12-27
Repository: `/Users/alinawaz/Developer/design-for-scale`
Branch: `main`
HEAD: `cf5234b0697926073bcf152e02f04e0fa09e99ddb719c31db3b816743bbfdebb`
Inspection rule: this document records live files and live counts. Previous step reports were used as maps only.

## 1. Application architecture

Design for Scale is a local-first React 19, Vite 6, TypeScript 5.8, and Tailwind CSS v4 SPA. Learner progress lives in browser `localStorage`. The public learning path has no hosted learner API.

Confirmed live facts before Step 58 implementation:

- `package.json` scripts include validators through `validate:mathematics`. There is no embedded-systems validator.
- CI in `.github/workflows/ci.yml` runs those validators, then typecheck, lint, `test:examples`, `npm test`, build, and `smoke:dist`.
- `src/App.tsx` lazy-loads specialized routes through `math`. There is no dedicated embedded route.
- Desktop navigation in `src/components/shell/platform-nav.tsx` ends specialized subjects at Math and OS. Embedded systems is absent as a top-level route.
- Mobile navigation still has seven slots: Home, Dash, Learn, Practice, Labs, Build, Prep.
- `PlatformRoute` in `src/components/shell/global-search-palette.tsx` has no embedded route.
- The error-boundary reset list ends at `dfs-mathematics-v1`.
- Curriculum view has an Open mathematics entry. It has no embedded entry.
- Active phase in `docs/PROJECT_STATUS.md` is Step 57.
- `docs/step-58/` did not exist before this audit.
- Playwright is not a project dependency. The repository already uses Vitest and Testing Library.
- Route id `embedded` is unused as a platform route. A Step 58 route named `embedded` stays distinct from the seven-slot mobile navigation.

Live counts confirmed from source and tests at audit time:

- Published LessonV2 records remain 135 of 160. LES-133 through LES-157 and CRS-37/CRS-38 stay unpublished.
- Question Bank schema stays at 19 subjects. `qbank.test.ts` asserts 19 subjects and `QBANK_TOTAL_TARGET` 10200. The interviews test expects `807 / 10,200`.
- Last Question Bank IDs relevant to Step 58: `cs-0055`, `os-0028`, `pl-0054`, `net-0047`, `sec-0074`, `sre-0042`, `ds-0068`.
- Published Studio projects: 291. One unpublished draft remains.
- Structured learning paths: 150, including 10 mathematics paths.
- Published cases: 193 of 194. One unpublished draft remains.

## 2. Existing embedded, hardware, OS, networking, and security teaching

Published CRS-01 and CRS-02 already teach CPU, memory, registers, caches, and I/O foundations in LES-001 through LES-012. Published CRS-03 teaches C-adjacent programming and pointers in LES-013 through LES-018. Published CRS-08 and CRS-09 teach processes, scheduling, concurrency, and virtual memory in LES-035 through LES-043. Published networking and security lessons already cover frames, cryptography, and defensive design.

Existing routes that Step 58 should reuse rather than replace:

- `hardware` for computer architecture laboratories.
- `os` for operating-system scheduling and concurrency laboratories.
- `network` for networking laboratories.
- `security` for defensive security laboratories.

Incidental mentions of IoT, RTOS, edge, and embedded C exist in older lessons and curriculum tags. There is no dedicated embedded specialization, no microcontroller laboratory set, no RTOS teaching scheduler, no MQTT laboratory, and no OTA lifecycle simulator.

## 3. Question Bank constraint

The Step 58 brief asks for a dedicated embedded systems Question Bank subject. The live schema, taxonomy, shard loaders, and tests lock the bank at 19 subjects. Adding a 20th subject would break `qbank.test.ts` and the published subject count. Step 58 therefore keeps 19 subjects and places new unique items into existing subjects, matching Steps 44 through 57. That decision is documented in later Step 58 reports.

## 4. Studio and case constraints

Studio categories have no Embedded category. Step 58 projects use `Computer architecture`. Case domains have no Embedded domain. Step 58 cases use Reliability engineering, Security engineering, Performance engineering, Cloud infrastructure, or Backend architecture as fits. Hypothetical case titles must contain Hypothetical. Case glossary terms must exist in `CURRICULUM_GLOSSARY`. `practiceLabIds` stay empty. Studio Beginner hours stay at most 24 and phases at most 9. Expert hours stay at least 28. Starters throw `NOT_IMPLEMENTED: run` until the learner implements them.

## 5. Reuse decision

Step 58 adds a lazy `embedded` route labeled Embedded, with route modules as teaching notes rather than new LessonV2 records. Published lessons stay published. Laboratories are labeled educational simulations. They do not flash firmware, read a physical sensor, communicate with a real device, run a real RTOS, or perform a hardware benchmark. Progress uses `dfs-embedded-engineering-v1`. Mobile navigation stays at seven slots. Account sync remains blocked. Live browser QA is unavailable because Playwright is not a project dependency.
