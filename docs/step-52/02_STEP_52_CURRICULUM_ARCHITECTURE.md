# Step 52 Curriculum Architecture

## Decision

Step 52 adds a dedicated software-testing engineering learning area. It does not republish QA-01 through QA-36 as LessonV2 records. It does not rewrite LES-018, LES-053, LES-054, or the Step 19 TestingView catalogue.

The new route id is `testingeng`. The desktop label is Testing. The page heading is Software testing engineering. The route id avoids collisions with the practices topic `testing` and the Curriculum Testing tab. Mobile navigation stays at seven slots. Learners reach the route from Learn, search, Curriculum, and desktop navigation.

## Curriculum shape

Twenty course modules live in `src/domain/testing-engineering/learning.ts`:

1. Foundations of software testing
2. Software testing methodologies
3. Testing levels and test strategy
4. Test case design techniques
5. Unit testing engineering
6. Integration and API testing
7. Frontend and UI testing
8. End-to-end testing and browser automation
9. Test automation architecture
10. Mocking, simulation, and test doubles
11. Database and data testing
12. Distributed systems testing
13. Performance and load testing
14. Security testing
15. Accessibility and compatibility testing
16. Mutation testing and advanced coverage
17. Property-based and fuzz testing
18. Reliability, resilience, and recovery testing
19. CI/CD and continuous testing
20. Advanced software verification

Each module includes learning objectives, prerequisites, a simple explanation, a technical explanation, terms, a text diagram, an example, steps, a use case, a short code sketch, mistakes, an exercise, a knowledge check, an interview prompt, further reading, connections, when to use, when not to use, how to validate, and the trade-off.

These modules are route lessons. They are not new LessonV2 records. Published lesson count remains 135 of 160. LES-133 through LES-157 stay unpublished. CRS-37 and CRS-38 stay unpublished.

## Boundaries

- Step 19 keeps the TestingView catalogue, 55 testing labs, and 27 Node example projects.
- Step 26 and Step 34 keep product-maturity gates and workflow practice. Step 52 teaches how to design those gates.
- Step 28 and LES-084 keep API engineering. Step 52 teaches API test design against a controlled mock.
- Step 39 keeps SRE operations. Step 52 teaches reliability and recovery tests.
- Step 43 and LES-116 keep security engineering. Step 52 teaches negative security tests in controlled environments.
- Step 46 keeps database engineering. Step 52 teaches constraint, migration, and isolation tests.
- Step 47 keeps compiler and parser laboratories. Step 52 uses parser examples for property and fuzz testing.
- Step 51 keeps distributed mechanisms. Step 52 teaches how to test duplicates, partitions, retries, and recovery.

## Learning paths

Twelve paths were added to `src/domain/learning/catalog.ts` and mirrored on the Testing route:

- `path-testing-foundations`
- `path-testing-design`
- `path-testing-unit-integration`
- `path-testing-api`
- `path-testing-frontend`
- `path-testing-automation`
- `path-testing-database`
- `path-testing-distributed`
- `path-testing-performance`
- `path-testing-security-a11y`
- `path-testing-formal`
- `path-testing-interview`

Path checkpoints reuse published lessons only. After Step 52, the structured path catalog contains 98 paths.

## Progress

Route evidence is stored in `dfs-testing-engineering-v1`. Published lesson progress stays in `dfs-learning-v2`. Testing lab evidence is not merged into dashboard mastery. Error-boundary reset also clears the testing-engineering key.

## Practice surfaces

- Existing Step 19 labs remain on the Labs `qa` track.
- New laboratories sit on the Testing route.
- Project Studio holds the 20 testing projects.
- The Question Bank holds testing interview answers under existing subjects.
- Cases hold 15 hypothetical testing scenarios.
- Notes stay in the existing Knowledge Workspace.
