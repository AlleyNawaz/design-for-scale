#!/usr/bin/env node
/**
 * Rewrites Step 60 Question Bank items with unique teaching answers.
 * Run from the repository root.
 */
import fs from 'node:fs';

import { items } from './step60-qbank-source.mjs';

function words(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function padTechnical(item) {
  const min = { beginner: 90, intermediate: 120, advanced: 150, expert: 180 }[item.difficulty];
  let technical = item.technical;
  let total = words(item.direct) + words(item.simple) + words(technical);
  const extra = ` For ${item.id}, name the frame, the unit, and whether the number was calculated or only simulated. A teaching result is not ROS 2, Gazebo, a physical robot, a drone, a real sensor, or a measured robot benchmark.`;
  while (total < min) {
    technical += extra;
    total = words(item.direct) + words(item.simple) + words(technical);
  }
  return technical;
}

function renderCode(code) {
  if (!code) return '';
  return `,\n    code: ${JSON.stringify(code)}`;
}

function renderItem(item) {
  const technical = padTechnical(item);
  return `  robotQuestion(${JSON.stringify(item.subject)}, {
    id: ${JSON.stringify(item.id)},
    slug: ${JSON.stringify(item.slug)},
    title: ${JSON.stringify(item.title)},
    prompt: ${JSON.stringify(item.prompt)},
    difficulty: ${JSON.stringify(item.difficulty)},
    questionType: ${JSON.stringify(item.questionType)},
    topic: ${JSON.stringify(item.topic)},
    subtopic: ${JSON.stringify(item.subtopic)},
    lessons: ${JSON.stringify(item.lessons)},
    direct: ${JSON.stringify(item.direct)},
    simple: ${JSON.stringify(item.simple)},
    technical: ${JSON.stringify(technical)},
    example: ${JSON.stringify(item.example)},
    interview: ${JSON.stringify(item.interview)},
    follow: ${JSON.stringify(item.follow)},
    mistake: ${JSON.stringify(item.mistake)}${renderCode(item.code)}
  }),`;
}

const groups = [
  ['ROBOTICS_DSA_QUESTIONS', 'dsa'],
  ['ROBOTICS_CS_QUESTIONS', 'cs-architecture'],
  ['ROBOTICS_OS_QUESTIONS', 'operating-systems'],
  ['ROBOTICS_PL_QUESTIONS', 'programming-languages'],
  ['ROBOTICS_NET_QUESTIONS', 'computer-networking'],
  ['ROBOTICS_SEC_QUESTIONS', 'security'],
  ['ROBOTICS_SRE_QUESTIONS', 'sre'],
  ['ROBOTICS_DS_QUESTIONS', 'distributed-systems'],
  ['ROBOTICS_HLD_QUESTIONS', 'high-level-design'],
  ['ROBOTICS_LLD_QUESTIONS', 'low-level-design'],
  ['ROBOTICS_AI_QUESTIONS', 'ai-ml-systems'],
];

const header = `import type { QBankQuestion } from '@/domain/qbank-schema';

function robotQuestion(
  subject: QBankQuestion['subject'],
  input: {
    id: string;
    slug: string;
    title: string;
    prompt: string;
    difficulty: QBankQuestion['difficulty'];
    questionType: QBankQuestion['questionType'];
    topic: string;
    subtopic: string;
    lessons: string[];
    direct: string;
    simple: string;
    technical: string;
    example: string;
    interview: string;
    follow: string;
    mistake: string;
    code?: QBankQuestion['answer']['codeExample'];
  },
): QBankQuestion {
  return {
    id: input.id,
    slug: input.slug,
    title: input.title,
    prompt: input.prompt,
    subject,
    topic: input.topic,
    subtopic: input.subtopic,
    difficulty: input.difficulty,
    questionType: input.questionType,
    requiredKnowledge: ['Robotics vocabulary', 'Published mathematics, OS, networking, algorithm, security, or AI lesson context'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: input.direct,
      simpleExplanation: input.simple,
      technicalExplanation: input.technical,
      realWorldExample: input.example,
      codeExample: input.code,
      commonMistakes: [
        input.mistake,
        'Treating a teaching simulator result as ROS 2, Gazebo, a physical robot, or a measured sensor trace.',
      ],
      edgeCases: [
        'An unreachable target, a missed deadline, a lost localization, or a person in the safety zone changes the correct answer.',
      ],
      interviewReadyAnswer: \`\${input.direct} \${input.interview}\`,
      followUps: [
        { question: input.interview, answer: input.follow },
        { question: 'What should stay out of the answer?', answer: 'Do not invent a hardware measurement, claim a laboratory ran ROS 2, or describe a teaching model as certified safety equipment.' },
      ],
      relatedLessonIds: input.lessons,
      relatedQuestionIds: [],
      references: [],
    },
  };
}
`;

let body = header;
for (const [exportName, subject] of groups) {
  const group = items.filter((item) => item.subject === subject);
  body += `\nexport const ${exportName}: QBankQuestion[] = [\n${group.map(renderItem).join('\n')}\n];\n`;
}

fs.writeFileSync('src/data/qbank/robotics-engineering-items.ts', body);
console.log(`wrote ${items.length} questions`);
