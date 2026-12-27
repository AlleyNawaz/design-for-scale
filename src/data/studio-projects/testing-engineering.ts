import type { StudioCategory, StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface TestingStudioSpec {
  id: string;
  title: string;
  shortDescription: string;
  difficulty: StudioDifficulty;
  hours: number;
  folder: string;
  exportName: string;
  problem: string;
  caseId: string;
  skill: string;
  category: StudioCategory;
  lessons: string[];
  phaseFocus: string[];
}

function buildProject(spec: TestingStudioSpec): StudioProject {
  const path = `examples/studio-starters/${spec.folder}`;
  return {
    id: spec.id,
    title: spec.title,
    shortDescription: spec.shortDescription,
    category: spec.category,
    projectType: 'simulation',
    difficulty: spec.difficulty,
    estimatedHours: spec.hours,
    learningObjectives: [
      `Turn the ${spec.title.toLowerCase()} brief into a deterministic testing model.`,
      'Keep testing results labeled as local educational models.',
      'Reject invalid input without inventing a result.',
      'State that the starter does not run a production suite or a real browser farm.',
    ],
    prerequisites: spec.lessons.slice(0, 2),
    requiredSkills: [spec.skill, 'Deterministic validation', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: 'A testing model that accepts a broken input or invents a pass will look complete while the defect is already present.',
    educationalShortcuts: [
      'The starter keeps the teaching testing model in one process. It does not run a production suite, a real browser farm, or a real load generator.',
      'The web app does not execute this project code.',
    ],
    requirements: {
      functional: [
        'Accept a bounded set of synthetic testing inputs.',
        'Reject invalid input without inventing a result.',
        'Publish a deterministic result for the same input.',
        'Keep a decision trace for the published result.',
      ],
      nonFunctional: [
        'The same input always produces the same output.',
        'The module needs no production host or host eval.',
        'Failure output names the rejected check.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter ran a real production test suite.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid input publishes a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid input.' },
        { id: 'acc-reject', statement: 'Invalid input is rejected.', howToVerify: 'Run the acceptance test named rejects invalid input.' },
        { id: 'acc-trace', statement: 'The published result includes a decision trace.', howToVerify: 'Run the acceptance test named keeps a trace.' },
      ],
    },
    architecture: {
      overview: `A local ${spec.phaseFocus[0]} receives synthetic input, validates the testing rule, and publishes a small result with a trace.`,
      whyThisShape: 'An in-memory model is enough to teach the testing rule without pretending a production suite is running.',
      alternatives: [
        { name: 'Accept every input', limitation: 'Invalid input is published as if it were valid.' },
        { name: 'Evaluate learner source with host eval', limitation: 'The course would expose the host environment.' },
      ],
      dataFlow: ['Validate the input.', 'Apply the testing rule.', 'Publish a deterministic result.', 'Attach a decision trace.'],
      apiDesign: [`${spec.exportName}() returns run and inspect helpers.`],
      dataDesign: ['Inputs carry synthetic cases, requests, or fixtures.', 'Published rows keep the checks used.'],
      failureBoundaries: ['Invalid input is rejected.', 'A failed check leaves the previous published result unchanged.'],
      security: ['Use synthetic input only.', 'Do not call eval or the shell.', 'Do not request an arbitrary external URL or read host secrets.'],
      scaling: ['This model is single-process.', 'A real system adds a runner, fixtures, and isolated environments.'],
      tradeoffs: ['In-memory state is easy to test and disappears when the process exits.'],
    },
    phases: spec.phaseFocus.map((focus, index) =>
      phase(
        index + 1,
        `${spec.folder}-${index + 1}`,
        focus,
        [`Complete the ${focus.toLowerCase()} step for ${spec.title}.`],
        [
          `Write the ${focus.toLowerCase()} behavior for ${spec.id}.`,
          `Keep the ${spec.folder} records synthetic and deterministic.`,
          `Record one invalid input that ${focus.toLowerCase()} must reject.`,
        ],
        `A ${focus.toLowerCase()} note or implementation for ${spec.title}.`,
        index === 3 ? [`${path}/starter.mjs`] : [`docs/${spec.folder}-${index + 1}.md`],
        [`The ${focus.toLowerCase()} step has a named success and failure result.`],
        [`Skipping validation or evidence in ${spec.folder}.`],
        [`A reviewer can explain the ${focus.toLowerCase()} decision.`],
      ),
    ),
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', `The starter exports ${spec.exportName}. You implement validation, a deterministic result, and a trace. This does not run a production suite.`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: `node --test ${path}/smoke.test.mjs`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'integration', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Publish, reject, and trace cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Invalid input stays out of the published result.' },
    ],
    qualityChecklist: [
      'Invalid input is rejected without inventing a result.',
      'The published result includes a decision trace.',
      'The same input produces the same output.',
      'The README says the model is not a real production suite.',
      'Tests use synthetic input only.',
    ],
    extensions: [
      { id: 'ext-failure', title: 'Add a second failure case', whenUseful: 'The design needs a negative path.', operationalCost: 'The extra fixture must stay synthetic.', instructions: 'Add one invalid example and prove the checker reports it.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: ['What evidence is required before publish?', 'How does invalid input fail closed?', 'What does this starter not run?', 'Which check blocks a bad result?'],
    relatedLessonIds: spec.lessons,
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: TestingStudioSpec[] = [
  { id: "stu-testing-calculator", title: "Build a Unit Testing Suite for a Calculator", shortDescription: "Build a local calculator suite with normal, invalid, and boundary cases.", difficulty: "Beginner", hours: 14, folder: "testing-calculator", exportName: "createTestingCalculator", problem: "A calculator demo checks only 2 plus 2 and misses divide-by-zero and overflow edges.", caseId: "ecs-testing-unit-defect-hypothetical", skill: "Unit testing", category: "Full-stack engineering", lessons: ["LES-018", "LES-053"], phaseFocus: ["Calculator contract", "Normal case rule", "Boundary case rule", "Core implementation", "Invalid divide reject", "Review and report"] },
  { id: "stu-testing-registration", title: "Test a User Registration System", shortDescription: "Build a local registration checker for email, password bounds, duplicates, and missing fields.", difficulty: "Beginner", hours: 16, folder: "testing-registration", exportName: "createTestingRegistration", problem: "A registration demo accepts a short password and a duplicate email.", caseId: "ecs-testing-boundary-money-hypothetical", skill: "Registration testing", category: "Full-stack engineering", lessons: ["LES-053", "LES-018"], phaseFocus: ["Registration contract", "Email class rule", "Password bound rule", "Core implementation", "Duplicate email reject", "Review and report"] },
  { id: "stu-testing-api-suite", title: "Create an API Test Automation Suite", shortDescription: "Build a local API suite for status, body, auth, pagination, and idempotent replay.", difficulty: "Intermediate", hours: 16, folder: "testing-api-suite", exportName: "createTestingApiSuite", problem: "An API demo checks only status 200 and never retries with the same key.", caseId: "ecs-testing-duplicate-payment-hypothetical", skill: "API testing", category: "Backend engineering", lessons: ["LES-084", "LES-086"], phaseFocus: ["API contract", "Status and body rule", "Idempotent replay rule", "Core implementation", "Unauthorized reject", "Review and report"] },
  { id: "stu-testing-db-suite", title: "Build a Database Integration Test Suite", shortDescription: "Build a local database suite for constraints, rollback, and cleanup.", difficulty: "Intermediate", hours: 16, folder: "testing-db-suite", exportName: "createTestingDbSuite", problem: "A data demo mocks the store and never proves the unique constraint.", caseId: "ecs-testing-integration-gap-hypothetical", skill: "Database testing", category: "Database engineering", lessons: ["LES-053", "LES-055"], phaseFocus: ["Database contract", "Constraint rule", "Rollback rule", "Core implementation", "Duplicate row reject", "Review and report"] },
  { id: "stu-testing-authz", title: "Test an Authentication and Authorization System", shortDescription: "Build a local auth checker for missing tokens, wrong users, and cross-record reads.", difficulty: "Intermediate", hours: 18, folder: "testing-authz", exportName: "createTestingAuthz", problem: "An auth demo logs in as one user and never tries another user record.", caseId: "ecs-testing-ci-gate-hypothetical", skill: "Authorization testing", category: "Backend engineering", lessons: ["LES-116", "LES-053"], phaseFocus: ["Auth contract", "Authentication rule", "Authorization rule", "Core implementation", "Cross-user reject", "Review and report"] },
  { id: "stu-testing-e2e", title: "Build an End-to-End Browser Test Suite", shortDescription: "Build a local journey model for sign-in, one checkout, and a visible confirmation.", difficulty: "Intermediate", hours: 16, folder: "testing-e2e", exportName: "createTestingE2e", problem: "A browser demo sleeps two seconds and still clicks before the page is ready.", caseId: "ecs-testing-flaky-browser-hypothetical", skill: "Journey testing", category: "Full-stack engineering", lessons: ["LES-053", "LES-078"], phaseFocus: ["Journey contract", "Selector rule", "Ready wait rule", "Core implementation", "Missing confirmation reject", "Review and report"] },
  { id: "stu-testing-data-util", title: "Create a Test Data Management Utility", shortDescription: "Build a local fixture factory that creates unique rows and cleans them after each test.", difficulty: "Beginner", hours: 14, folder: "testing-data-util", exportName: "createTestingDataUtil", problem: "A suite reuses one account and the leftover order changes the next result.", caseId: "ecs-testing-data-contamination-hypothetical", skill: "Test data", category: "Backend engineering", lessons: ["LES-053", "LES-055"], phaseFocus: ["Fixture contract", "Unique row rule", "Cleanup rule", "Core implementation", "Leftover row reject", "Review and report"] },
  { id: "stu-testing-mock-api", title: "Build a Mock API Server", shortDescription: "Build a local mock API that stays in process and rejects external URLs.", difficulty: "Intermediate", hours: 16, folder: "testing-mock-api", exportName: "createTestingMockApi", problem: "A mock demo forwards a learner request to an arbitrary external host.", caseId: "ecs-testing-contract-break-hypothetical", skill: "Mock API", category: "Backend engineering", lessons: ["LES-084", "LES-053"], phaseFocus: ["Mock contract", "Route rule", "Auth rule", "Core implementation", "External URL reject", "Review and report"] },
  { id: "stu-testing-mutation", title: "Create a Mutation Testing Demonstration", shortDescription: "Build a local mutation runner that kills a changed comparison with a boundary test.", difficulty: "Intermediate", hours: 16, folder: "testing-mutation", exportName: "createTestingMutation", problem: "A coverage demo celebrates every line and never notices a flipped comparison.", caseId: "ecs-testing-mutation-weak-hypothetical", skill: "Mutation testing", category: "Full-stack engineering", lessons: ["LES-053", "LES-018"], phaseFocus: ["Mutation contract", "Mutant rule", "Kill rule", "Core implementation", "Surviving mutant report", "Review and report"] },
  { id: "stu-testing-property", title: "Build a Property-Based Testing Example", shortDescription: "Build a local property checker with a recorded seed and a shrunk counterexample.", difficulty: "Intermediate", hours: 16, folder: "testing-property", exportName: "createTestingProperty", problem: "A random test fails once and cannot be reproduced because the seed was discarded.", caseId: "ecs-testing-mutation-weak-hypothetical", skill: "Property testing", category: "Full-stack engineering", lessons: ["LES-053", "LES-018"], phaseFocus: ["Property contract", "Generator rule", "Invariant rule", "Core implementation", "Unseeded run reject", "Review and report"] },
  { id: "stu-testing-fuzz-parser", title: "Create a Fuzz Testing Exercise for a Parser", shortDescription: "Build a local parser fuzzer that feeds malformed input and records the seed.", difficulty: "Advanced", hours: 18, folder: "testing-fuzz-parser", exportName: "createTestingFuzzParser", problem: "A parser demo accepts a crafted string that the example tests never included.", caseId: "ecs-testing-unit-defect-hypothetical", skill: "Parser fuzzing", category: "Full-stack engineering", lessons: ["LES-053", "LES-018"], phaseFocus: ["Parser contract", "Malformed input rule", "Seed record rule", "Core implementation", "Crash input reject", "Review and report"] },
  { id: "stu-testing-load-demo", title: "Build a Load Testing Demonstration", shortDescription: "Build a local load model that reports simulated percentiles and errors.", difficulty: "Intermediate", hours: 16, folder: "testing-load-demo", exportName: "createTestingLoadDemo", problem: "A load demo reports only the average and hides a high p99.", caseId: "ecs-testing-load-bottleneck-hypothetical", skill: "Load testing", category: "Infrastructure engineering", lessons: ["LES-111", "LES-053"], phaseFocus: ["Load contract", "Workload rule", "Percentile rule", "Core implementation", "Average-only reject", "Review and report"] },
  { id: "stu-testing-dist-fail", title: "Create a Distributed Failure Testing Simulator", shortDescription: "Build a local failure model for duplicates, delay, partition, and recovery.", difficulty: "Advanced", hours: 18, folder: "testing-dist-fail", exportName: "createTestingDistFail", problem: "A consumer demo applies a redelivered message twice.", caseId: "ecs-testing-network-failure-hypothetical", skill: "Distributed failure testing", category: "Distributed systems", lessons: ["LES-087", "LES-120"], phaseFocus: ["Failure contract", "Duplicate rule", "Partition rule", "Core implementation", "Lost ack duplicate reject", "Review and report"] },
  { id: "stu-testing-a11y", title: "Build an Accessibility Audit Exercise", shortDescription: "Build a local accessibility checker for labels, contrast, keyboard path, and headings.", difficulty: "Beginner", hours: 14, folder: "testing-a11y", exportName: "createTestingA11y", problem: "A form demo looks fine with a mouse and hides a missing label.", caseId: "ecs-testing-a11y-workflow-hypothetical", skill: "Accessibility testing", category: "Full-stack engineering", lessons: ["LES-053", "LES-078"], phaseFocus: ["Accessibility contract", "Label rule", "Keyboard rule", "Core implementation", "Missing label reject", "Review and report"] },
  { id: "stu-testing-ci-gate", title: "Create a CI Quality Gate", shortDescription: "Build a local quality gate that blocks a change when a required test fails.", difficulty: "Intermediate", hours: 16, folder: "testing-ci-gate", exportName: "createTestingCiGate", problem: "A pipeline demo merges a payment retry change after only the happy-path unit tests.", caseId: "ecs-testing-ci-gate-hypothetical", skill: "CI gates", category: "Infrastructure engineering", lessons: ["LES-054", "LES-053"], phaseFocus: ["Gate contract", "Required test rule", "Fail closed rule", "Core implementation", "Skipped gate reject", "Review and report"] },
  { id: "stu-testing-visual", title: "Build a Visual Regression Testing Demonstration", shortDescription: "Build a local visual checker that compares a stable fixture screenshot description.", difficulty: "Intermediate", hours: 16, folder: "testing-visual", exportName: "createTestingVisual", problem: "A visual demo compares live random data and fails for a reason unrelated to layout.", caseId: "ecs-testing-flaky-browser-hypothetical", skill: "Visual regression", category: "Full-stack engineering", lessons: ["LES-053", "LES-078"], phaseFocus: ["Visual contract", "Stable fixture rule", "Diff rule", "Core implementation", "Unstable data reject", "Review and report"] },
  { id: "stu-testing-contract", title: "Create a Contract Testing Example", shortDescription: "Build a local consumer contract that fails when a required field disappears.", difficulty: "Intermediate", hours: 16, folder: "testing-contract", exportName: "createTestingContract", problem: "A provider demo renames a field and the consumer suite never calls it.", caseId: "ecs-testing-contract-break-hypothetical", skill: "Contract testing", category: "Backend engineering", lessons: ["LES-084", "LES-053"], phaseFocus: ["Contract rule set", "Required field rule", "Provider check rule", "Core implementation", "Missing field reject", "Review and report"] },
  { id: "stu-testing-migration", title: "Build a Database Migration Verification Suite", shortDescription: "Build a local migration checker that applies a change and reruns a report query.", difficulty: "Advanced", hours: 18, folder: "testing-migration", exportName: "createTestingMigration", problem: "A migration demo drops a column that the report still reads.", caseId: "ecs-testing-migration-regression-hypothetical", skill: "Migration testing", category: "Database engineering", lessons: ["LES-109", "LES-055"], phaseFocus: ["Migration contract", "Apply rule", "Query rule", "Core implementation", "Missing column reject", "Review and report"] },
  { id: "stu-testing-flaky-report", title: "Create a Flaky Test Investigation Report", shortDescription: "Write a local flake report that names the cause and a bounded fix.", difficulty: "Intermediate", hours: 16, folder: "testing-flaky-report", exportName: "createTestingFlakyReport", problem: "A flake note says rerun until green and never names shared state or timing.", caseId: "ecs-testing-flaky-browser-hypothetical", skill: "Flake investigation", category: "Infrastructure engineering", lessons: ["LES-053", "LES-054"], phaseFocus: ["Flake contract", "Cause rule", "Fix rule", "Core implementation", "Unlimited retry reject", "Review and report"] },
  { id: "stu-testing-quality-project", title: "Complete a Full Software Quality Engineering Project", shortDescription: "Write a local quality engineering report that joins strategy, gates, and remaining risk.", difficulty: "Expert", hours: 28, folder: "testing-quality-project", exportName: "createTestingQualityProject", problem: "A quality report invents coverage proof and never names release criteria.", caseId: "ecs-testing-restore-gap-hypothetical", skill: "Quality engineering", category: "Full-stack engineering", lessons: ["LES-053", "LES-054", "LES-111"], phaseFocus: ["Quality contract", "Strategy rule", "Gate rule", "Core implementation", "Invented proof reject", "Review and report"] },
];

export const STUDIO_TESTING_ENGINEERING_PROJECTS: StudioProject[] = SPECS.map(buildProject);
