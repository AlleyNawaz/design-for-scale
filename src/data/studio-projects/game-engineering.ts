import type { StudioCategory, StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface GameStudioSpec {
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
  lessons: string[];
  category: StudioCategory;
  phaseFocus: string[];
}

function buildProject(spec: GameStudioSpec): StudioProject {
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
      `Turn the ${spec.title.toLowerCase()} brief into a deterministic teaching model.`,
      'Keep results labeled as local educational models.',
      'Reject invalid input without inventing a native engine run or a live match.',
      'State that the starter does not run Unity, Unreal Engine, Godot, Vulkan, Direct3D, Metal, a native GPU, a live multiplayer server, or a measured game benchmark.',
    ],
    prerequisites: spec.lessons.slice(0, 2),
    requiredSkills: [spec.skill, 'Deterministic validation', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: 'A game model that prints a happy result can still skip a budget, an authority check, or a failure path.',
    educationalShortcuts: [
      'The starter keeps the teaching game model in one process. It does not run Unity, Unreal Engine, Godot, Vulkan, Direct3D, Metal, a native GPU, a live multiplayer server, or a measured game benchmark.',
      'The web app does not execute this project code.',
    ],
    requirements: {
      functional: [
        'Publish a deterministic result for valid input.',
        'Reject invalid input.',
        'Keep a decision trace.',
        spec.problem,
      ],
      nonFunctional: [
        'The same input always publishes the same output.',
        'An invalid input is rejected.',
        'The published result stays deterministic and labeled as a local educational model.',
        'No native engine or live server is claimed.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter ran a native engine or a live match.',
        'A valid input publishes.',
        'The README says this is not a native engine or a live game server.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid input publishes a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid input.' },
        { id: 'acc-reject', statement: 'Invalid input is rejected.', howToVerify: 'Run the acceptance test named rejects invalid input.' },
        { id: 'acc-trace', statement: 'The published result includes a decision trace.', howToVerify: 'Run the acceptance test named keeps a trace.' },
      ],
    },
    architecture: {
      overview: `A local ${spec.phaseFocus[0]} receives synthetic input, validates the game rule, and publishes a small result with a trace.`,
      whyThisShape: 'An in-memory model is enough to teach the game rule without pretending an engine or live server is attached.',
      alternatives: [
        { name: 'Accept every input', limitation: 'Invalid input is published as if it were valid.' },
        { name: 'Talk to a real engine or live server from the course', limitation: 'The course would claim execution it does not have.' },
      ],
      dataFlow: ['Validate the input.', 'Apply the game rule.', 'Publish a deterministic result.', 'Attach a decision trace.'],
      apiDesign: [`${spec.exportName}() returns run and inspect helpers.`, 'Valid input returns ok true.', 'Invalid input returns ok false.'],
      dataDesign: ['Teaching records keep the input, the result, and the trace.'],
      failureBoundaries: ['Invalid input is rejected.', 'A fault path must not invent a live match result.'],
      security: ['Use synthetic input only.', 'Do not contact a live game, player account, or anti-cheat product.'],
      scaling: ['Keep the teaching input bounded.', 'Do not claim a measured game benchmark.'],
      tradeoffs: ['In-memory state is easy to test and disappears when the process exits.', 'Unit test the valid path and the reject path.'],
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
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', `The starter exports ${spec.exportName}. You implement validation, a deterministic result, and a trace. This does not run Unity, Unreal Engine, Godot, Vulkan, Direct3D, Metal, a native GPU, a live multiplayer server, or a measured game benchmark.`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: `node --test ${path}/smoke.test.mjs`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'integration', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Publish, reject, and trace cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Invalid input stays out of the published result.' },
    ],
    qualityChecklist: [
      'Invalid input is rejected without inventing a result.',
      'The published result includes a decision trace.',
      'The same input produces the same output.',
      'The README says the model is not a native engine or a live server.',
      'Tests use synthetic input only.',
      'Which game rule was implemented?',
      'Which input was rejected?',
      'What does this starter not do?',
    ],
    extensions: [
      { id: 'ext-failure', title: 'Add a second failure case', whenUseful: 'The design needs a negative path.', operationalCost: 'The extra fixture must stay synthetic.', instructions: 'Add one invalid example and prove the checker reports it.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: ['Which game rule was implemented?', 'Which input was rejected?', 'What does this starter not do?'],
    relatedLessonIds: spec.lessons,
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: GameStudioSpec[] = [
  { id: 'stu-game-2d-engine', title: 'Build a 2D Game Engine', shortDescription: 'Model a teaching game loop, input, entities, components, transforms, collisions, and game states.', difficulty: 'Beginner', hours: 18, folder: 'game-2d-engine', exportName: 'createGame2dEngine', problem: 'A teaching 2D engine mixes menu input with play state and never rejects a missing transform. Cover the loop, input, entities, components, transforms, collisions, rendering abstraction, and game states. This is a software model, not a native engine.', caseId: 'ecs-game-physics-hypothetical', skill: 'Game loop and entity components', lessons: ['LES-016', 'LES-026'], category: 'Programming language engineering', phaseFocus: ['Loop contract', 'Entity rule', 'State rule', 'Core implementation', 'Invalid state reject', 'Review and report'] },
  { id: 'stu-game-physics', title: 'Build a Physics-Based Game', shortDescription: 'Model fixed timestep, gravity, velocity, collision, response, and an unstable step reject.', difficulty: 'Beginner', hours: 16, folder: 'game-physics', exportName: 'createGamePhysics', problem: 'A teaching physics game integrates with a hitch-sized delta and tunnels through a floor. Cover fixed timestep, gravity, velocity, collision, response, controls, and stability. This is not a physics engine.', caseId: 'ecs-game-physics-hypothetical', skill: 'Fixed timestep physics', lessons: ['LES-036', 'LES-025'], category: 'Algorithm engineering', phaseFocus: ['Step contract', 'Gravity rule', 'Collision rule', 'Core implementation', 'Unstable dt reject', 'Review and report'] },
  { id: 'stu-game-pathfinding', title: 'Build a Pathfinding Game AI', shortDescription: 'Search a teaching grid, move an NPC, and recalculate when a dynamic obstacle appears.', difficulty: 'Intermediate', hours: 20, folder: 'game-pathfinding', exportName: 'createGamePathfinding', problem: 'A teaching NPC keeps an old path after a wall appears. Cover the grid, obstacles, A star, movement, dynamic obstacles, recalculation, and performance notes. This does not drive a native game character.', caseId: 'ecs-game-rts-hypothetical', skill: 'A star pathfinding', lessons: ['LES-032', 'LES-022'], category: 'Algorithm engineering', phaseFocus: ['Grid contract', 'Search rule', 'Recalc rule', 'Core implementation', 'Blocked start reject', 'Review and report'] },
  { id: 'stu-game-multiplayer', title: 'Build a Multiplayer Game Architecture', shortDescription: 'Model an authoritative server, inputs, snapshots, prediction, reconciliation, and disconnect recovery.', difficulty: 'Advanced', hours: 24, folder: 'game-multiplayer', exportName: 'createGameMultiplayer', problem: 'A teaching match trusts client positions and has no rejoin rule. Cover client architecture, dedicated server, sessions, inputs, snapshots, tick loop, prediction, reconciliation, and disconnect recovery. This is a controlled simulation, not live networking.', caseId: 'ecs-game-shooter-hypothetical', skill: 'Authoritative match design', lessons: ['LES-071', 'LES-096'], category: 'Distributed systems', phaseFocus: ['Session contract', 'Input rule', 'Reconcile rule', 'Core implementation', 'Illegal client reject', 'Review and report'] },
  { id: 'stu-game-matchmaking', title: 'Build a Matchmaking Service', shortDescription: 'Queue players, widen skill windows, allocate a teaching server, and requeue a failed allocation.', difficulty: 'Intermediate', hours: 20, folder: 'game-matchmaking', exportName: 'createGameMatchmaking', problem: 'A teaching matchmaker drops tickets after a failed allocation and never widens skill range. Cover queues, skill, region, wait, match formation, allocation, failure, and capacity. This does not allocate a real server.', caseId: 'ecs-game-matchmaking-hypothetical', skill: 'Matchmaking and allocation', lessons: ['LES-096', 'LES-086'], category: 'Distributed systems', phaseFocus: ['Ticket contract', 'Skill rule', 'Alloc rule', 'Core implementation', 'Failed allocation requeue', 'Review and report'] },
  { id: 'stu-game-mmo-world', title: 'Build an MMO World Architecture', shortDescription: 'Partition a teaching world into zones, limit interest, and recover durable state after a zone failure.', difficulty: 'Expert', hours: 32, folder: 'game-mmo-world', exportName: 'createGameMmoWorld', problem: 'A teaching MMO keeps inventory in zone memory and replicates every entity to every player. Cover zones, distribution, ownership, replication, interest, persistence, data design, and failure recovery.', caseId: 'ecs-game-mmo-hypothetical', skill: 'Zone ownership and interest', lessons: ['LES-096', 'LES-086'], category: 'Distributed systems', phaseFocus: ['Zone contract', 'Interest rule', 'Durable rule', 'Core implementation', 'Memory inventory reject', 'Review and report'] },
  { id: 'stu-game-perf-analyzer', title: 'Build a Game Performance Analyzer', shortDescription: 'Analyze synthetic frame, CPU, GPU, memory, draw-call, and asset values and label estimates.', difficulty: 'Intermediate', hours: 18, folder: 'game-perf-analyzer', exportName: 'createGamePerfAnalyzer', problem: 'A teaching analyzer reports a bottleneck from unlabeled numbers and treats them as a profiler capture. Cover frame times, CPU, GPU, memory, draw calls, asset sizes, and labeled estimates.', caseId: 'ecs-game-streaming-hypothetical', skill: 'Frame budget analysis', lessons: ['LES-010', 'LES-036'], category: 'Computer architecture', phaseFocus: ['Sample contract', 'Budget rule', 'Label rule', 'Core implementation', 'Unlabeled capture reject', 'Review and report'] },
  { id: 'stu-game-procgen', title: 'Build a Procedural World Generator', shortDescription: 'Generate deterministic teaching chunks from a seed and reject a mismatched seed.', difficulty: 'Intermediate', hours: 18, folder: 'game-procgen', exportName: 'createGameProcgen', problem: 'A teaching generator uses an unseeded random source and two clients see different worlds. Cover seeds, noise teaching hashes, terrain, chunks, determinism, streaming, and memory limits.', caseId: 'ecs-game-streaming-hypothetical', skill: 'Deterministic world generation', lessons: ['LES-021', 'LES-022'], category: 'Algorithm engineering', phaseFocus: ['Seed contract', 'Hash rule', 'Chunk rule', 'Core implementation', 'Unseeded generate reject', 'Review and report'] },
  { id: 'stu-game-backend', title: 'Build a Game Backend', shortDescription: 'Model profiles, inventory grants, leaderboards, history, caching, and idempotent retries.', difficulty: 'Advanced', hours: 24, folder: 'game-backend', exportName: 'createGameBackend', problem: 'A teaching backend retries a reward and grants the item twice. Cover profiles, authentication notes, inventory, leaderboards, match history, progression, events, caching, persistence, and rate limits. This does not contact a database.', caseId: 'ecs-game-inventory-hypothetical', skill: 'Idempotent inventory grants', lessons: ['LES-079', 'LES-086'], category: 'Backend engineering', phaseFocus: ['Grant contract', 'Auth rule', 'Retry rule', 'Core implementation', 'Duplicate grant reject', 'Review and report'] },
  { id: 'stu-game-liveops', title: 'Build a Live Game Operations System', shortDescription: 'Model flags, labeled telemetry, server health, live events, and a safe cohort rollout.', difficulty: 'Expert', hours: 30, folder: 'game-liveops', exportName: 'createGameLiveops', problem: 'A teaching live-ops tool enables a reward for every player and treats example metrics as live analytics. Cover configuration, flags, telemetry labels, player metrics, server health, events, incidents, and safe rollout.', caseId: 'ecs-game-liveops-hypothetical', skill: 'Safe configuration rollout', lessons: ['LES-110', 'LES-086'], category: 'Infrastructure engineering', phaseFocus: ['Flag contract', 'Cohort rule', 'Metric rule', 'Core implementation', 'Global flag reject', 'Review and report'] },
];

export const STUDIO_GAME_ENGINEERING_PROJECTS: StudioProject[] = SPECS.map(buildProject);
