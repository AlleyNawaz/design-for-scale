# Step 52 Practical Projects

Twenty Project Studio records were added in `src/data/studio-projects/testing-engineering.ts`. Each project has a starter under `examples/studio-starters/testing-*/` with `starter.mjs`, `smoke.test.mjs`, `acceptance.test.mjs`, and `README.md`.

Studio completion is not automatic. Smoke tests confirm the factory exists. Acceptance tests wait for a learner implementation. The web app does not execute this project code.

Published Studio count after Step 52 is 197. Draft `stu-draft-video-pipeline` stays unpublished. Categories stay the existing Studio values. Related exercise id is `rwe-lab-04`.

## Projects

| Id | Title | Difficulty | Hours | Starter |
| --- | --- | --- | --- | --- |
| `stu-testing-calculator` | Build a Unit Testing Suite for a Calculator | Beginner | 14 | `testing-calculator` |
| `stu-testing-registration` | Test a User Registration System | Beginner | 16 | `testing-registration` |
| `stu-testing-api-suite` | Create an API Test Automation Suite | Intermediate | 16 | `testing-api-suite` |
| `stu-testing-db-suite` | Build a Database Integration Test Suite | Intermediate | 16 | `testing-db-suite` |
| `stu-testing-authz` | Test an Authentication and Authorization System | Intermediate | 18 | `testing-authz` |
| `stu-testing-e2e` | Build an End-to-End Browser Test Suite | Intermediate | 16 | `testing-e2e` |
| `stu-testing-data-util` | Create a Test Data Management Utility | Beginner | 14 | `testing-data-util` |
| `stu-testing-mock-api` | Build a Mock API Server | Intermediate | 16 | `testing-mock-api` |
| `stu-testing-mutation` | Create a Mutation Testing Demonstration | Intermediate | 16 | `testing-mutation` |
| `stu-testing-property` | Build a Property-Based Testing Example | Intermediate | 16 | `testing-property` |
| `stu-testing-fuzz-parser` | Create a Fuzz Testing Exercise for a Parser | Advanced | 18 | `testing-fuzz-parser` |
| `stu-testing-load-demo` | Build a Load Testing Demonstration | Intermediate | 16 | `testing-load-demo` |
| `stu-testing-dist-fail` | Create a Distributed Failure Testing Simulator | Advanced | 18 | `testing-dist-fail` |
| `stu-testing-a11y` | Build an Accessibility Audit Exercise | Beginner | 14 | `testing-a11y` |
| `stu-testing-ci-gate` | Create a CI Quality Gate | Intermediate | 16 | `testing-ci-gate` |
| `stu-testing-visual` | Build a Visual Regression Testing Demonstration | Intermediate | 16 | `testing-visual` |
| `stu-testing-contract` | Create a Contract Testing Example | Intermediate | 16 | `testing-contract` |
| `stu-testing-migration` | Build a Database Migration Verification Suite | Advanced | 18 | `testing-migration` |
| `stu-testing-flaky-report` | Create a Flaky Test Investigation Report | Intermediate | 16 | `testing-flaky-report` |
| `stu-testing-quality-project` | Complete a Full Software Quality Engineering Project | Expert | 28 | `testing-quality-project` |

Beginner hours stay at or below 24. The Expert project uses 28 hours and 6 phases. Phase fingerprints are unique because each project uses a distinct folder prefix.

## Shared project contract

Every project includes a problem statement, learning objectives, prerequisites, architecture, six implementation stages, test requirements, expected behavior, failure scenarios, validation commands, common mistakes, an extension, and interview prompts through the Studio reader.

The starter factory throws `NOT_IMPLEMENTED` until the learner writes the core operations. The README states that the model is not a real production suite, browser farm, or load generator.

## Honest reuse note

The 20 projects share one Studio template, as recent specialized-route projects do. The problem statement, skill, category, lessons, case link, and phase focus change per project. Existing `stu-ci-quality-gate` and `stu-safe-release` remain. The new CI project is `stu-testing-ci-gate`.
