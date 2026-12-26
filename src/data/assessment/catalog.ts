import { ALL_LESSONS } from '@/data/curriculum/lessons';
import { loadStructuredShard, STRUCTURED_COURSES } from '@/data/lessons-v2';
import { APPLIED_PRACTICE_QUESTIONS } from '@/data/assessment/applied-questions';
import { lessonQuizToQuestion, type AssessmentQuestion } from '@/domain/assessment';
import type { LessonV2Difficulty } from '@/domain/lesson-v2-schema';

function mapDifficulty(difficulty: LessonV2Difficulty): AssessmentQuestion['difficulty'] {
  if (difficulty === 'Beginner') return 'beginner';
  if (difficulty === 'Intermediate') return 'intermediate';
  if (difficulty === 'Advanced') return 'advanced';
  return 'expert';
}

let publishedQuestionCache: Promise<AssessmentQuestion[]> | null = null;

async function loadPublishedAssessmentQuestionsUncached(): Promise<AssessmentQuestion[]> {
  const structured = (
    await Promise.all(STRUCTURED_COURSES.map((course) => loadStructuredShard(course.shardKey)))
  )
    .flat()
    .filter((lesson) => lesson.status === 'published');

  const lessonQuestions = structured.flatMap((lesson) =>
    lesson.quiz.map((item) =>
      lessonQuizToQuestion({
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        topic: lesson.title,
        difficulty: mapDifficulty(lesson.difficulty),
        item,
        source: 'lesson_quiz',
      }),
    ),
  );

  const legacyQuestions = ALL_LESSONS.flatMap((lesson) =>
    lesson.quiz.map((item) =>
      lessonQuizToQuestion({
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        topic: lesson.title,
        difficulty: lesson.difficulty === 'beginner' ? 'beginner' : lesson.difficulty === 'advanced' ? 'advanced' : 'intermediate',
        item,
        source: 'legacy_quiz',
      }),
    ),
  );

  return [...lessonQuestions, ...legacyQuestions, ...APPLIED_PRACTICE_QUESTIONS.filter((question) => question.status === 'published')];
}

export function loadPublishedAssessmentQuestions(): Promise<AssessmentQuestion[]> {
  if (!publishedQuestionCache) publishedQuestionCache = loadPublishedAssessmentQuestionsUncached();
  return publishedQuestionCache;
}

export function questionsForLesson(questions: AssessmentQuestion[], lessonId: string): AssessmentQuestion[] {
  return questions.filter((question) => question.lessonId === lessonId);
}
