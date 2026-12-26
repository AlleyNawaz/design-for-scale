import type {
  StudioPhase,
  StudioRubricCriterion,
  StudioStarter,
} from '@/domain/studio-project';

export function phase(
  number: number,
  id: string,
  title: string,
  objectives: string[],
  instructions: string[],
  expectedOutput: string,
  filesToCreate: string[],
  validationSteps: string[],
  commonMistakes: string[],
  completionCriteria: string[],
): StudioPhase {
  return {
    id,
    number,
    title,
    objectives,
    instructions,
    expectedOutput,
    filesToCreate,
    validationSteps,
    commonMistakes,
    completionCriteria,
  };
}

export const STUDIO_CORE_RUBRIC: StudioRubricCriterion[] = [
  {
    id: 'requirements',
    title: 'Requirement understanding',
    weak: 'The write-up lists features and skips constraints, failure cases, and non-goals.',
    acceptable: 'Functional requirements, constraints, and at least three measurable acceptance checks are present.',
    strong: 'Requirements, non-goals, and acceptance checks match the implemented system and the test notes.',
  },
  {
    id: 'architecture',
    title: 'Architecture quality',
    weak: 'Components are named after files. Data flow and failure boundaries are missing.',
    acceptable: 'The design names the main components, storage, and one rejected alternative.',
    strong: 'The design explains why this shape fits the problem, including when a modular monolith is enough.',
  },
  {
    id: 'correctness',
    title: 'Technical correctness',
    weak: 'The happy path works only for the demo inputs. Invalid input and retries are untested.',
    acceptable: 'Core operations and the documented error cases behave as specified.',
    strong: 'Invariants hold under retries, duplicates, and the failure cases listed in the specification.',
  },
  {
    id: 'data',
    title: 'Data design',
    weak: 'Records are stored without keys, uniqueness, or a stated consistency rule.',
    acceptable: 'Keys, uniqueness, and the main lookup path are documented and implemented.',
    strong: 'Constraints, indexes or equivalent lookup structures, and recovery of the authoritative copy are explicit.',
  },
  {
    id: 'security',
    title: 'Security',
    weak: 'Input is trusted. Secrets or unsafe schemes are accepted.',
    acceptable: 'Input validation and the project-specific security checks are in place.',
    strong: 'Negative tests prove the security checks, and logs avoid leaking secrets.',
  },
  {
    id: 'testing',
    title: 'Testing',
    weak: 'Only a manual click-through is described.',
    acceptable: 'Automated tests cover the core path and at least one failure case.',
    strong: 'Tests explain what each case proves, including a security or reliability failure.',
  },
  {
    id: 'reliability',
    title: 'Reliability',
    weak: 'Errors crash the process or are swallowed.',
    acceptable: 'Expected failures return a stable error and leave stored state consistent.',
    strong: 'Retries, expiry, or lease recovery are handled without corrupting the source of truth.',
  },
  {
    id: 'documentation',
    title: 'Documentation and reasoning',
    weak: 'The README lists commands only.',
    acceptable: 'The report covers problem, design, tests, and known limitations.',
    strong: 'The report explains decisions, educational shortcuts, and what was actually measured.',
  },
];

export function starter(
  path: string,
  smokeFile: string,
  acceptanceFile: string,
  notes: string,
): StudioStarter {
  return {
    classification: 'starter_scaffold',
    path,
    setupCommands: [
      'Install Node.js 22 or newer.',
      'Clone or copy this repository locally. The Design for Scale web app does not run your project code.',
      `cd ${path}`,
      `node --test ${smokeFile}`,
    ],
    smokeCommand: `node --test ${path}/${smokeFile}`,
    acceptanceCommand: `node --test ${path}/${acceptanceFile}`,
    notes,
  };
}
