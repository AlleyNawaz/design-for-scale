import { ALL_LESSONS, getLessonById } from '@/data/curriculum/lessons';
import type { Lesson } from '@/data/curriculum/types';
import { searchPlatform } from './search';

export type AssistantMode =
  | 'beginner'
  | 'technical'
  | 'interview'
  | 'architect'
  | 'practice';

export interface AssistantCitation {
  lessonId: string;
  title: string;
}

export interface AssistantReply {
  mode: AssistantMode;
  text: string;
  bullets: string[];
  citations: AssistantCitation[];
  followUp: string;
  sourceLabel: 'Verified local curriculum index';
}

export interface AssistantRequest {
  question: string;
  mode: AssistantMode;
  activeLessonId?: string | null;
  weakLessonIds?: string[];
}

export interface StudyAssistantProvider {
  answer: (request: AssistantRequest) => AssistantReply;
}

function resolveRelevantLessons(request: AssistantRequest): Lesson[] {
  const active = getLessonById(request.activeLessonId);
  const queryMatches = searchPlatform(request.question, 6)
    .filter((r) => r.kind === 'lesson')
    .map((r) => getLessonById(r.targetId))
    .filter((l): l is Lesson => Boolean(l));

  const seen = new Set<string>();
  const combined: Lesson[] = [];
  for (const lesson of [...queryMatches, ...(active ? [active] : [])]) {
    if (!seen.has(lesson.id)) {
      seen.add(lesson.id);
      combined.push(lesson);
    }
  }
  return combined.slice(0, 3);
}

/**
 * Grounded offline tutor backed strictly by verified curriculum content.
 * Designed behind StudyAssistantProvider so a server-side RAG LLM endpoint can
 * drop in without changing UI components.
 */
export const localCurriculumAssistant: StudyAssistantProvider = {
  answer(request: AssistantRequest): AssistantReply {
    const cleanPrompt = request.question.trim().slice(0, 400);
    const matched = resolveRelevantLessons(request);
    const primary = matched[0] ?? ALL_LESSONS[0];
    const citations: AssistantCitation[] = matched.map((l) => ({
      lessonId: l.id,
      title: l.title,
    }));

    const lower = cleanPrompt.toLowerCase();
    const isWeakTopicRequest =
      lower.includes('weak') || lower.includes('review') || lower.includes('study next');

    if (isWeakTopicRequest && request.weakLessonIds && request.weakLessonIds.length > 0) {
      const weakLessons = request.weakLessonIds
        .map((id) => getLessonById(id))
        .filter((l): l is Lesson => Boolean(l));
      return {
        mode: request.mode,
        text: `Based on your recorded quiz accuracy, focus on these ${weakLessons.length} ${weakLessons.length === 1 ? 'topic' : 'topics'} before advancing further:`,
        bullets: weakLessons.map((l) => `${l.title} — review "${l.summaryPoints[0] ?? l.summary}"`),
        citations: weakLessons.map((l) => ({ lessonId: l.id, title: l.title })),
        followUp: 'Open the top lesson and retake its knowledge check without checking hints first.',
        sourceLabel: 'Verified local curriculum index',
      };
    }

    if (request.mode === 'beginner') {
      return {
        mode: 'beginner',
        text: `${primary.title}: ${primary.analogy}`,
        bullets: [
          `Plain definition: ${primary.introduction}`,
          `Why it exists: ${primary.whyItMatters}`,
          `Core takeaway: ${primary.summaryPoints[0] ?? primary.summary}`,
        ],
        citations,
        followUp: 'Try explaining this analogy back in one sentence, then switch to Technical mode.',
        sourceLabel: 'Verified local curriculum index',
      };
    }

    if (request.mode === 'technical') {
      return {
        mode: 'technical',
        text: `Internal mechanism for ${primary.title}:`,
        bullets: [...primary.internalWorking.slice(0, 4), primary.technicalExplanation[0]].filter(Boolean),
        citations,
        followUp: primary.failureScenarios[0]
          ? `What breaks first? ${primary.failureScenarios[0].title} — ${primary.failureScenarios[0].mitigation}`
          : 'Compare the trade-offs table inside the lesson.',
        sourceLabel: 'Verified local curriculum index',
      };
    }

    if (request.mode === 'interview') {
      const prompt = primary.interviewQuestions[0];
      return {
        mode: 'interview',
        text: prompt
          ? `Practice question (${prompt.level}): ${prompt.question}`
          : `How would you defend the core trade-offs in ${primary.title}?`,
        bullets: [
          'Start with rough scale numbers before naming technologies.',
          prompt ? `Key signal to cover: ${prompt.guidance}` : `Cover: ${primary.summaryPoints[0]}`,
          'Call out at least one concrete failure scenario and mitigation.',
        ],
        citations,
        followUp: 'Reply with your constraints and assumptions — I will point you to matching trade-offs.',
        sourceLabel: 'Verified local curriculum index',
      };
    }

    if (request.mode === 'architect') {
      return {
        mode: 'architect',
        text: `Production architecture & trade-off lens for ${primary.title}:`,
        bullets: [
          ...primary.alternatives.map((a) => `${a.option}: ${a.strengths} | Cost: ${a.weaknesses}`),
          ...primary.failureScenarios.map((f) => `Failure (${f.title}): ${f.mitigation}`),
        ].slice(0, 4),
        citations,
        followUp: 'Capture the chosen option as an ADR in Playground → Trade-offs so future teams see the reasoning.',
        sourceLabel: 'Verified local curriculum index',
      };
    }

    // Practice mode: give a Socratic hint without giving away the answer immediately
    const quizItem = primary.quiz[0];
    return {
      mode: 'practice',
      text: quizItem
        ? `Quick concept check from "${primary.title}": ${quizItem.question}`
        : `Describe a failure scenario for "${primary.title}" and how you would detect it.`,
      bullets: quizItem
        ? [
            'Hint: narrow down the options using the core physical or consistency constraint first.',
            ...quizItem.options.map((opt, idx) => `${String.fromCharCode(65 + idx)}. ${opt}`),
          ]
        : primary.learningObjectives,
      citations,
      followUp: 'Open the lesson Knowledge Check to submit your answer and update your mastery tracking.',
      sourceLabel: 'Verified local curriculum index',
    };
  },
};
