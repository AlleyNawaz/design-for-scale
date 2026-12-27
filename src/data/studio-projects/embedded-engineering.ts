import type { StudioCategory, StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface EmbStudioSpec {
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
  phaseFocus: string[];
}

function buildProject(spec: EmbStudioSpec): StudioProject {
  const path = `examples/studio-starters/${spec.folder}`;
  const category: StudioCategory = 'Computer architecture';
  return {
    id: spec.id,
    title: spec.title,
    shortDescription: spec.shortDescription,
    category,
    projectType: 'simulation',
    difficulty: spec.difficulty,
    estimatedHours: spec.hours,
    learningObjectives: [
      `Turn the ${spec.title.toLowerCase()} brief into a deterministic teaching model.`,
      'Keep results labeled as local educational models.',
      'Reject invalid input without inventing a sensor read or a hardware benchmark.',
      'State that the starter does not flash firmware, read a physical sensor, communicate with a real device, run a real RTOS, or perform a hardware benchmark.',
    ],
    prerequisites: spec.lessons.slice(0, 2),
    requiredSkills: [spec.skill, 'Deterministic validation', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: 'A device model that prints a sample can still skip a fault path, a timing budget, or a security check.',
    educationalShortcuts: [
      'The starter keeps the teaching embedded model in one process. It does not flash firmware, read a physical sensor, communicate with a real device, run a real RTOS, or perform a hardware benchmark.',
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
        'No physical device is claimed.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter flashed firmware or read a physical sensor.',
        'A valid input publishes.',
        'The README says this is not a physical device.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid input publishes a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid input.' },
        { id: 'acc-reject', statement: 'Invalid input is rejected.', howToVerify: 'Run the acceptance test named rejects invalid input.' },
        { id: 'acc-trace', statement: 'The published result includes a decision trace.', howToVerify: 'Run the acceptance test named keeps a trace.' },
      ],
    },
    architecture: {
      overview: `A local ${spec.phaseFocus[0]} receives synthetic input, validates the firmware rule, and publishes a small result with a trace.`,
      whyThisShape: 'An in-memory model is enough to teach the firmware rule without pretending a board is attached.',
      alternatives: [
        { name: 'Accept every input', limitation: 'Invalid input is published as if it were valid.' },
        { name: 'Talk to a real device from the course', limitation: 'The course would claim hardware access it does not have.' },
      ],
      dataFlow: ['Validate the input.', 'Apply the firmware rule.', 'Publish a deterministic result.', 'Attach a decision trace.'],
      apiDesign: [`${spec.exportName}() returns run and inspect helpers.`, 'Valid input returns ok true.', 'Invalid input returns ok false.'],
      dataDesign: ['Teaching records keep the input, the result, and the trace.'],
      failureBoundaries: ['Invalid input is rejected.', 'A fault path must not invent a sensor value.'],
      security: ['Use synthetic input only.', 'Do not contact a real device or broker.'],
      scaling: ['Keep the teaching input bounded.', 'Do not claim a hardware benchmark.'],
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
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', `The starter exports ${spec.exportName}. You implement validation, a deterministic result, and a trace. This does not flash firmware, read a physical sensor, communicate with a real device, run a real RTOS, or perform a hardware benchmark.`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: `node --test ${path}/smoke.test.mjs`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'integration', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Publish, reject, and trace cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Invalid input stays out of the published result.' },
    ],
    qualityChecklist: [
      'Invalid input is rejected without inventing a result.',
      'The published result includes a decision trace.',
      'The same input produces the same output.',
      'The README says the model is not a physical device.',
      'Tests use synthetic input only.',
      'Which firmware rule was implemented?',
      'Which input was rejected?',
      'What does this starter not do?',
    ],
    extensions: [
      { id: 'ext-failure', title: 'Add a second failure case', whenUseful: 'The design needs a negative path.', operationalCost: 'The extra fixture must stay synthetic.', instructions: 'Add one invalid example and prove the checker reports it.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: ['Which firmware rule was implemented?', 'Which input was rejected?', 'What does this starter not do?'],
    relatedLessonIds: spec.lessons,
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: EmbStudioSpec[] = [
  { id: 'stu-emb-env-monitor', title: 'Environmental Monitoring Device', shortDescription: 'Model temperature, humidity, and light sampling with filtering, storage, and a fault path.', difficulty: 'Beginner', hours: 16, folder: 'emb-env-monitor', exportName: 'createEmbEnvMonitor', problem: 'A teaching environmental node accepts an out-of-range temperature and publishes it as a real reading. Cover sensor selection, sample interval, filtering, SRAM budget, local storage, telemetry, power, and error handling. This is a software model, not a constructed device.', caseId: 'ecs-emb-battery-sensor-hypothetical', skill: 'Sensor sampling and filtering', lessons: ['LES-001', 'LES-011'], phaseFocus: ['Sensor contract', 'Sample rule', 'Filter rule', 'Core implementation', 'Out-of-range reject', 'Review and report'] },
  { id: 'stu-emb-irrigation', title: 'Smart Irrigation Controller', shortDescription: 'Model hysteresis, manual override, sensor fault, and power-loss recovery for a teaching irrigation controller.', difficulty: 'Beginner', hours: 16, folder: 'emb-irrigation', exportName: 'createEmbIrrigation', problem: 'A teaching irrigation controller uses one noisy threshold and chatters the valve. Cover moisture thresholds, hysteresis, relay safety, scheduling, manual override, sensor failure, and power interruption recovery. This is a software model, not a constructed controller.', caseId: 'ecs-emb-agriculture-hypothetical', skill: 'Hysteresis control', lessons: ['LES-001', 'LES-011'], phaseFocus: ['Moisture contract', 'Hysteresis rule', 'Fault rule', 'Core implementation', 'Out-of-range reject', 'Review and report'] },
  { id: 'stu-emb-rt-scheduler', title: 'Real-Time Task Scheduler', shortDescription: 'Schedule periodic teaching tasks, detect deadline misses, and reject an impossible execution time.', difficulty: 'Intermediate', hours: 20, folder: 'emb-rt-scheduler', exportName: 'createEmbRtScheduler', problem: 'A teaching scheduler ignores deadlines and reports success after a miss. Cover priorities, execution times, periods, preemption, timelines, and deadline miss detection. This is not a real RTOS.', caseId: 'ecs-emb-automotive-hypothetical', skill: 'Real-time scheduling', lessons: ['LES-036', 'LES-011'], phaseFocus: ['Task contract', 'Priority rule', 'Timeline rule', 'Core implementation', 'Deadline miss reject', 'Review and report'] },
  { id: 'stu-emb-secure-iot', title: 'Secure IoT Device', shortDescription: 'Model unique identity, provisioning, telemetry, signed updates, and revocation for a teaching device.', difficulty: 'Advanced', hours: 24, folder: 'emb-secure-iot', exportName: 'createEmbSecureIot', problem: 'A teaching device accepts a shared fleet secret and an unsigned update. Cover identity, provisioning, authentication, telemetry, secure updates, revocation, and failure recovery. Do not contact a real device or broker.', caseId: 'ecs-emb-fleet-hypothetical', skill: 'Device identity and revocation', lessons: ['LES-114', 'LES-117'], phaseFocus: ['Identity contract', 'Provision rule', 'Update rule', 'Core implementation', 'Revoked device reject', 'Review and report'] },
  { id: 'stu-emb-smart-home', title: 'Smart Home Device Network', shortDescription: 'Model sensors, actuators, a gateway, MQTT topics, discovery, automation, and offline behavior.', difficulty: 'Intermediate', hours: 20, folder: 'emb-smart-home', exportName: 'createEmbSmartHome', problem: 'A teaching home network toggles a lock on a retried command and has no offline rule. Cover discovery, MQTT topics, automation, monitoring, and idempotent commands. Do not connect to a real broker.', caseId: 'ecs-emb-smarthome-hypothetical', skill: 'Idempotent device commands', lessons: ['LES-067', 'LES-117'], phaseFocus: ['Topic contract', 'Discovery rule', 'Command rule', 'Core implementation', 'Duplicate command reject', 'Review and report'] },
  { id: 'stu-emb-industrial', title: 'Industrial Equipment Monitoring', shortDescription: 'Model local acquisition, a teaching CAN or Modbus sample, edge trip logic, and later telemetry.', difficulty: 'Advanced', hours: 24, folder: 'emb-industrial', exportName: 'createEmbIndustrial', problem: 'A teaching monitor waits for a cloud rule before a local trip. Cover sensor interfaces, CAN or Modbus teaching frames, acquisition, edge processing, fault detection, telemetry, alerting, and reliability. Do not connect to a plant.', caseId: 'ecs-emb-industrial-hypothetical', skill: 'Local industrial trip logic', lessons: ['LES-036', 'LES-067'], phaseFocus: ['Sample contract', 'Local trip rule', 'Uplink rule', 'Core implementation', 'Outage trip check', 'Review and report'] },
  { id: 'stu-emb-low-power', title: 'Low-Power Remote Sensor', shortDescription: 'Model sleep, wake, sampling, radio cost, battery estimate, buffering, and connectivity failure.', difficulty: 'Intermediate', hours: 18, folder: 'emb-low-power', exportName: 'createEmbLowPower', problem: 'A teaching remote sensor stays awake and writes non-volatile memory every sample. Cover sleep modes, wake scheduling, sampling, wireless cost, battery calculation, buffering, and connectivity failure. Battery numbers are estimates, not measurements.', caseId: 'ecs-emb-wearable-hypothetical', skill: 'Duty cycle and battery budget', lessons: ['LES-001', 'LES-067'], phaseFocus: ['Sleep contract', 'Wake rule', 'Battery rule', 'Core implementation', 'Zero current reject', 'Review and report'] },
  { id: 'stu-emb-ota-recovery', title: 'Firmware Update and Recovery System', shortDescription: 'Model signed packages, A/B partitions, interrupted updates, confirmation, and rollback.', difficulty: 'Expert', hours: 32, folder: 'emb-ota-recovery', exportName: 'createEmbOtaRecovery', problem: 'A teaching updater overwrites the only firmware copy and confirms the image before a health check. Cover versioning, signed packages, integrity, update states, A/B partitions, interrupted updates, rollback, and recovery. This does not flash a device.', caseId: 'ecs-emb-fleet-hypothetical', skill: 'OTA state machine', lessons: ['LES-114', 'LES-007'], phaseFocus: ['Package contract', 'Verify rule', 'Partition rule', 'Core implementation', 'Unsigned package reject', 'Review and report'] },
];

export const STUDIO_EMBEDDED_ENGINEERING_PROJECTS: StudioProject[] = SPECS.map(buildProject);
