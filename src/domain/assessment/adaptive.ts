import type {
  AdaptiveRecommendation,
  AssessmentDifficulty,
  AssessmentQuestion,
  QuestionOutcome,
} from './types';

const DIFFICULTY_RANK: Record<AssessmentDifficulty, number> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2,
  expert: 3,
};

export interface AdaptiveEvidence {
  outcomes: QuestionOutcome[];
  recentLessonIds: string[];
  nowIso?: string;
}

function latestByQuestion(outcomes: QuestionOutcome[]): Map<string, QuestionOutcome> {
  const latest = new Map<string, QuestionOutcome>();
  for (const outcome of outcomes) {
    const current = latest.get(outcome.questionId);
    if (!current || outcome.submittedAt >= current.submittedAt) latest.set(outcome.questionId, outcome);
  }
  return latest;
}

function missCount(outcomes: QuestionOutcome[], questionId: string): number {
  return outcomes.filter((item) => item.questionId === questionId && !item.correct && !item.unanswered).length;
}

function topicStats(outcomes: QuestionOutcome[]): Map<string, { attempts: number; correct: number; lastAt: string }> {
  const stats = new Map<string, { attempts: number; correct: number; lastAt: string }>();
  for (const outcome of outcomes) {
    if (outcome.unanswered) continue;
    const current = stats.get(outcome.topic) ?? { attempts: 0, correct: 0, lastAt: outcome.submittedAt };
    current.attempts += 1;
    if (outcome.correct) current.correct += 1;
    if (outcome.submittedAt >= current.lastAt) current.lastAt = outcome.submittedAt;
    stats.set(outcome.topic, current);
  }
  return stats;
}

function published(questions: AssessmentQuestion[]): AssessmentQuestion[] {
  return questions.filter((question) => question.status === 'published');
}

export function selectAdaptiveQuestions(
  questions: AssessmentQuestion[],
  evidence: AdaptiveEvidence,
  limit = 6,
): AdaptiveRecommendation {
  const bank = published(questions);
  const reasons: string[] = [];
  const selected: AssessmentQuestion[] = [];
  const used = new Set<string>();

  const take = (question: AssessmentQuestion | undefined) => {
    if (!question || used.has(question.id) || selected.length >= limit) return;
    used.add(question.id);
    selected.push(question);
  };

  if (evidence.outcomes.length === 0) {
    const recent = bank.filter((question) => question.lessonId && evidence.recentLessonIds.includes(question.lessonId));
    const pool = recent.length > 0 ? recent : bank;
    for (const question of pool) take(question);
    reasons.push(
      recent.length > 0
        ? 'No scored practice history exists yet. These questions come from lessons you opened recently. Missing history is not treated as weak performance.'
        : 'No scored practice history exists yet. These published questions are a starting set, not a diagnosis of weakness.',
    );
    return {
      questionIds: selected.map((question) => question.id),
      reasons,
      usedEvidence: false,
      missingHistory: true,
    };
  }

  const latest = latestByQuestion(evidence.outcomes);
  const stats = topicStats(evidence.outcomes);

  const repeated = bank
    .filter((question) => missCount(evidence.outcomes, question.id) >= 2)
    .sort((a, b) => missCount(evidence.outcomes, b.id) - missCount(evidence.outcomes, a.id));
  for (const question of repeated) {
    take(question);
    reasons.push(
      `Practice this question because you missed it ${missCount(evidence.outcomes, question.id)} times.`,
    );
  }

  const weakTopics = [...stats.entries()]
    .filter(([, value]) => value.attempts > 0 && value.correct / value.attempts < 0.8)
    .sort((a, b) => a[1].correct / a[1].attempts - b[1].correct / b[1].attempts);

  for (const [topic, value] of weakTopics) {
    const candidates = bank.filter((question) => question.topic === topic && latest.get(question.id)?.correct !== true);
    for (const question of candidates) {
      const before = selected.length;
      take(question);
      if (selected.length > before) {
        const missed = value.attempts - value.correct;
        reasons.push(
          `Practice ${topic} because you missed ${missed} scored question${missed === 1 ? '' : 's'} in this topic.`,
        );
        break;
      }
    }
  }

  for (const [topic, value] of stats.entries()) {
    if (value.attempts >= 2 && value.correct / value.attempts >= 0.8) {
      const succeededRank = Math.max(
        0,
        ...evidence.outcomes
          .filter((item) => item.topic === topic && item.correct && !item.unanswered)
          .map((item) => DIFFICULTY_RANK[item.difficulty]),
      );
      const harder = bank
        .filter(
          (question) =>
            question.topic === topic &&
            latest.get(question.id)?.correct !== true &&
            DIFFICULTY_RANK[question.difficulty] > succeededRank,
        )
        .sort((a, b) => DIFFICULTY_RANK[b.difficulty] - DIFFICULTY_RANK[a.difficulty])[0];
      const before = selected.length;
      take(harder);
      if (selected.length > before) {
        reasons.push(`Try a harder challenge in ${topic} because recent results show strong understanding.`);
      }
    }
    if (value.attempts >= 2 && value.correct / value.attempts < 0.5) {
      const struggledRank = Math.min(
        3,
        ...evidence.outcomes
          .filter((item) => item.topic === topic && !item.correct && !item.unanswered)
          .map((item) => DIFFICULTY_RANK[item.difficulty]),
      );
      const easier = bank
        .filter(
          (question) =>
            question.topic === topic &&
            latest.get(question.id)?.correct !== true &&
            DIFFICULTY_RANK[question.difficulty] < struggledRank,
        )
        .sort((a, b) => DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty])[0];
      const before = selected.length;
      take(easier);
      if (selected.length > before) {
        reasons.push(`Review a more accessible question in ${topic} because recent results show repeated struggle.`);
      }
    }
  }

  const now = Date.parse(evidence.nowIso ?? new Date().toISOString());
  for (const [topic, value] of stats.entries()) {
    const ageDays = Number.isFinite(now) ? (now - Date.parse(value.lastAt)) / 86_400_000 : 0;
    if (ageDays >= 7) {
      const revision = bank.find((question) => question.topic === topic);
      const before = selected.length;
      take(revision);
      if (selected.length > before) {
        reasons.push(`Review ${topic} because you have not practiced it in ${Math.floor(ageDays)} days.`);
      }
    }
  }

  for (const lessonId of evidence.recentLessonIds) {
    const fromLesson = bank.find((question) => question.lessonId === lessonId && latest.get(question.id)?.correct !== true);
    take(fromLesson);
  }

  const fill = (pool: AssessmentQuestion[], reason: string) => {
    for (const question of pool) {
      const before = selected.length;
      take(question);
      if (selected.length > before && !reasons.includes(reason)) reasons.push(reason);
      if (selected.length >= limit) return;
    }
  };

  fill(
    bank.filter((question) => stats.has(question.topic) && latest.get(question.id)?.correct !== true),
    'Additional questions stay on topics you have already practiced. Unattempted items are included for coverage, not labeled weak.',
  );
  fill(
    bank.filter((question) => question.source === 'applied_practice' && !latest.has(question.id)),
    'Applied practice questions fill remaining slots. Missing attempts are not treated as weakness.',
  );
  fill(
    bank.filter((question) => !latest.has(question.id)),
    'Remaining slots use unattempted published questions for coverage. Missing history is not treated as poor performance.',
  );
  fill(bank, 'These questions keep topic coverage after recent correct answers. No weak topic was inferred from missing data.');

  if (reasons.length === 0) {
    reasons.push('These questions keep topic coverage after recent correct answers. No weak topic was inferred from missing data.');
  }

  return {
    questionIds: selected.map((question) => question.id),
    reasons: [...new Set(reasons)].slice(0, 6),
    usedEvidence: true,
    missingHistory: false,
  };
}
