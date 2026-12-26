import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  PRACTICE_ASSESSMENTS,
  PRACTICE_EXERCISES,
  PRACTICE_PATH,
  PRACTICE_SIMULATIONS,
  PRACTICE_TOPICS,
} from '@/data/practices';
import { evaluateExercise, scoreAssessment } from '@/domain/practices/evaluate';
import {
  loadPracticeProgress,
  markExerciseComplete,
  markSimulationComplete,
  savePracticeProgress,
} from '@/domain/practices/progress';
import type { PracticeExercise, PracticeProgress, PracticeTopicId } from '@/domain/practices/types';
import { GitSimPanel } from './git-sim-panel';

export function PracticesView({
  onOpenLesson,
  onOpenStudioProject,
  initialTopicId,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenStudioProject: (projectId: string) => void;
  initialTopicId?: PracticeTopicId | null;
}) {
  const [topicId, setTopicId] = useState<PracticeTopicId>(initialTopicId ?? 'git');
  const [progress, setProgress] = useState<PracticeProgress>(() => loadPracticeProgress());
  useEffect(() => {
    if (initialTopicId) setTopicId(initialTopicId);
  }, [initialTopicId]);
  const topic = PRACTICE_TOPICS.find((item) => item.id === topicId) ?? PRACTICE_TOPICS[0];
  const exercises = PRACTICE_EXERCISES.filter((exercise) => topic.exerciseIds.includes(exercise.id));
  const simulations = PRACTICE_SIMULATIONS.filter((simulation) => topic.simulationIds.includes(simulation.id));
  const assessment = PRACTICE_ASSESSMENTS.find((item) => item.topicId === topic.id);

  const persist = (next: PracticeProgress) => {
    setProgress(next);
    savePracticeProgress(next);
  };

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-5 p-4 md:p-6">
        <header className="border-b border-[var(--border-subtle)] pb-4">
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            Professional practices
          </h1>
          <p className="mt-1 max-w-[72ch] text-sm leading-relaxed text-[var(--text-secondary)]">
            {PRACTICE_PATH.objective} Canonical explanations stay in the published lessons. This hub adds exercises,
            labeled simulations, and assessments.
          </p>
          <p className="mt-2 max-w-[72ch] text-xs text-[var(--text-muted)]">
            Progress stays in this browser. Completing an exercise does not mark a lesson complete and does not invent mastery.
          </p>
        </header>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Practice topics">
          {PRACTICE_TOPICS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === topic.id}
              onClick={() => setTopicId(item.id)}
              className={`pressable rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs ${
                item.id === topic.id
                  ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {item.title}
            </button>
          ))}
        </div>

        <section>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">{topic.title}</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{topic.summary}</p>
          <div className="mt-3 flex flex-col gap-2">
            {topic.briefing.map((paragraph) => (
              <p key={paragraph} className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
                {paragraph}
              </p>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {topic.lessonIds.map((lessonId) => (
              <Button key={lessonId} size="sm" variant="secondary" onClick={() => onOpenLesson(lessonId)}>
                Study {lessonId}
              </Button>
            ))}
            {topic.studioProjectIds.map((projectId) => (
              <Button key={projectId} size="sm" variant="secondary" onClick={() => onOpenStudioProject(projectId)}>
                Open {projectId}
              </Button>
            ))}
          </div>
        </section>

        {exercises.map((exercise) => (
          <ExerciseCard
            key={exercise.id}
            exercise={exercise}
            done={progress.completedExerciseIds.includes(exercise.id)}
            onPassed={() => persist(markExerciseComplete(progress, exercise.id))}
          />
        ))}

        {simulations.map((simulation) => (
          <section key={simulation.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{simulation.title}</h3>
              <Badge tone="warn">Simulation</Badge>
            </div>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{simulation.summary}</p>
            <p className="mt-2 text-xs text-[var(--text-muted)]">{simulation.honestyLabel}</p>
            {simulation.id === 'prc-sim-git-branch' ? (
              <div className="mt-3">
                <GitSimPanel
                  mode="branch"
                  onBranched={() => persist(markSimulationComplete(progress, simulation.id))}
                />
              </div>
            ) : null}
            {simulation.id === 'prc-sim-merge-conflict' ? (
              <div className="mt-3">
                <GitSimPanel
                  mode="conflict"
                  onResolved={() => persist(markSimulationComplete(progress, simulation.id))}
                />
              </div>
            ) : null}
            {simulation.id === 'prc-sim-code-review' ? (
              <p className="mt-3 text-sm text-[var(--text-secondary)]">
                Use the review exercise above. The fixture diff is educational and is not posted to a forge.
              </p>
            ) : null}
            {simulation.id === 'prc-sim-cicd' ? <CicdSim onDone={() => persist(markSimulationComplete(progress, simulation.id))} /> : null}
            {simulation.id === 'prc-sim-release' ? <ReleaseSim onDone={() => persist(markSimulationComplete(progress, simulation.id))} /> : null}
            {simulation.id === 'prc-sim-incident' ? <IncidentSim onDone={() => persist(markSimulationComplete(progress, simulation.id))} /> : null}
            {simulation.id === 'prc-sim-decision' ? <DecisionSim onDone={() => persist(markSimulationComplete(progress, simulation.id))} /> : null}
          </section>
        ))}

        {assessment ? (
          <AssessmentCard
            assessmentId={assessment.id}
            title={assessment.title}
            items={assessment.items}
            previous={progress.assessmentScores[assessment.id]}
            onScore={(score) =>
              persist({
                ...progress,
                assessmentScores: { ...progress.assessmentScores, [assessment.id]: score },
              })
            }
          />
        ) : null}
      </div>
    </div>
  );
}

function ExerciseCard({
  exercise,
  done,
  onPassed,
}: {
  exercise: PracticeExercise;
  done: boolean;
  onPassed: () => void;
}) {
  const [choiceIds, setChoiceIds] = useState<string[]>([]);
  const [findingIds, setFindingIds] = useState<string[]>([]);
  const [sequence, setSequence] = useState<string[]>(() => [...exercise.sequence].reverse());
  const [comment, setComment] = useState('');
  const [result, setResult] = useState<string | null>(null);

  const move = (index: number, direction: -1 | 1) => {
    const next = [...sequence];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setSequence(next);
  };

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">{exercise.title}</h3>
        {done ? <Badge tone="ok">Completed in this browser</Badge> : null}
      </div>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">{exercise.scenario}</p>
      <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">{exercise.prompt}</p>
      <p className="mt-2 text-xs text-[var(--text-muted)]">{exercise.honestyLabel}</p>
      {exercise.fixture ? (
        <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          {exercise.fixture}
        </pre>
      ) : null}

      {exercise.kind === 'choice' || exercise.kind === 'multi' ? (
        <div className="mt-3 flex flex-col gap-2">
          {exercise.choices.map((choice) => (
            <label key={choice.id} className="flex items-start gap-2 text-sm text-[var(--text-secondary)]">
              <input
                type={exercise.kind === 'choice' ? 'radio' : 'checkbox'}
                name={exercise.id}
                checked={choiceIds.includes(choice.id)}
                onChange={() => {
                  if (exercise.kind === 'choice') setChoiceIds([choice.id]);
                  else {
                    setChoiceIds((prev) =>
                      prev.includes(choice.id) ? prev.filter((id) => id !== choice.id) : [...prev, choice.id],
                    );
                  }
                }}
              />
              <span>{choice.label}</span>
            </label>
          ))}
        </div>
      ) : null}

      {exercise.kind === 'review' ? (
        <div className="mt-3 flex flex-col gap-2">
          {exercise.findings.map((finding) => (
            <label key={finding.id} className="flex items-start gap-2 text-sm text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={findingIds.includes(finding.id)}
                onChange={() =>
                  setFindingIds((prev) =>
                    prev.includes(finding.id) ? prev.filter((id) => id !== finding.id) : [...prev, finding.id],
                  )
                }
              />
              <span>{finding.label}</span>
            </label>
          ))}
        </div>
      ) : null}

      {exercise.kind === 'sequence' ? (
        <ol className="mt-3 flex flex-col gap-2">
          {sequence.map((step, index) => (
            <li key={step} className="flex flex-wrap items-center gap-2 text-sm text-[var(--text-secondary)]">
              <span className="flex-1">{step}</span>
              <Button size="sm" variant="ghost" onClick={() => move(index, -1)} aria-label={`Move up: ${step}`}>
                Up
              </Button>
              <Button size="sm" variant="ghost" onClick={() => move(index, 1)} aria-label={`Move down: ${step}`}>
                Down
              </Button>
            </li>
          ))}
        </ol>
      ) : null}

      {exercise.kind === 'review' ? (
        <label className="mt-3 flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
          <span className="font-medium text-[var(--text-primary)]">Review comment</span>
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            rows={3}
            className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 text-sm text-[var(--text-primary)]"
            aria-label={`Review comment for ${exercise.title}`}
            placeholder="Name the defect, why it matters, and the required change."
          />
        </label>
      ) : null}

      <Button
        className="mt-3"
        size="sm"
        variant="primary"
        onClick={() => {
          const evaluation = evaluateExercise(exercise, { choiceIds, findingIds, sequence, comment });
          setResult(evaluation.ok ? `Passed. ${evaluation.explanation}` : `Not yet. ${evaluation.explanation}`);
          if (evaluation.ok) onPassed();
        }}
      >
        Check exercise
      </Button>
      {result ? (
        <p className="mt-2 text-sm text-[var(--text-secondary)]" role="status">
          {result}
        </p>
      ) : null}
      <ul className="mt-3 list-disc pl-5 text-xs text-[var(--text-muted)]">
        {exercise.rubric.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

function AssessmentCard({
  assessmentId,
  title,
  items,
  previous,
  onScore,
}: {
  assessmentId: string;
  title: string;
  items: Array<{ id: string; question: string; options: string[]; correctIndex: number; explanation: string }>;
  previous?: number;
  onScore: (score: number) => void;
}) {
  const [answers, setAnswers] = useState<number[]>(() => items.map(() => -1));
  const [score, setScore] = useState<number | null>(previous ?? null);
  const [submitted, setSubmitted] = useState(previous !== undefined);
  const complete = useMemo(() => answers.every((value) => value >= 0), [answers]);

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1 text-xs text-[var(--text-muted)]">
        Assessment {assessmentId}. Scores stay in this browser and are not a lesson mastery record.
      </p>
      {items.map((item, index) => (
        <fieldset key={item.id} className="mt-3">
          <legend className="text-sm font-medium text-[var(--text-primary)]">{item.question}</legend>
          {item.options.map((option, optionIndex) => (
            <label key={option} className="mt-1 flex items-start gap-2 text-sm text-[var(--text-secondary)]">
              <input
                type="radio"
                name={`${assessmentId}-${item.id}`}
                checked={answers[index] === optionIndex}
                onChange={() =>
                  setAnswers((prev) => {
                    const next = [...prev];
                    next[index] = optionIndex;
                    return next;
                  })
                }
              />
              <span>{option}</span>
            </label>
          ))}
        </fieldset>
      ))}
      <Button
        className="mt-3"
        size="sm"
        variant="primary"
        disabled={!complete}
        onClick={() => {
          const next = scoreAssessment(items, answers);
          setScore(next);
          setSubmitted(true);
          onScore(next);
        }}
      >
        Submit assessment
      </Button>
      {score !== null ? (
        <p className="mt-2 text-sm text-[var(--text-secondary)]" role="status">
          Score {score} percent. Read each explanation after you submit.
        </p>
      ) : null}
      {submitted
        ? items.map((item) => (
            <p key={`${item.id}-explanation`} className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
              {item.question} {item.explanation}
            </p>
          ))
        : null}
    </section>
  );
}

function CicdSim({ onDone }: { onDone: () => void }) {
  const [lintOk, setLintOk] = useState(true);
  const [testsOk, setTestsOk] = useState(true);
  const open = lintOk && testsOk;
  return (
    <div className="mt-3 flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={lintOk ? 'secondary' : 'danger'} onClick={() => setLintOk((value) => !value)}>
          Lint: {lintOk ? 'PASS' : 'FAIL'}
        </Button>
        <Button size="sm" variant={testsOk ? 'secondary' : 'danger'} onClick={() => setTestsOk((value) => !value)}>
          Tests: {testsOk ? 'PASS' : 'FAIL'}
        </Button>
        <Button size="sm" variant="primary" onClick={onDone}>
          Record this simulation
        </Button>
      </div>
      <p role="status" className="text-sm text-[var(--text-secondary)]">
        {open ? 'Model gate open. This did not run repository CI.' : 'Model gate closed. Promotion is refused in the simulation.'}
      </p>
    </div>
  );
}

function ReleaseSim({ onDone }: { onDone: () => void }) {
  const [stage, setStage] = useState<'idle' | 'canary' | 'failed' | 'rolled-back'>('idle');
  return (
    <div className="mt-3 flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => setStage('canary')}>
          Start canary
        </Button>
        <Button size="sm" variant="danger" onClick={() => setStage('failed')}>
          Inject canary errors
        </Button>
        <Button size="sm" variant="primary" onClick={() => { setStage('rolled-back'); onDone(); }}>
          Roll back previous artifact
        </Button>
      </div>
      <p role="status" className="text-sm text-[var(--text-secondary)]">
        {stage === 'idle' && 'No model release is running.'}
        {stage === 'canary' && 'Canary is receiving a small model traffic share.'}
        {stage === 'failed' && 'Canary errors rose. Stop the rollout.'}
        {stage === 'rolled-back' && 'Model production restored the previous artifact. No live service changed.'}
      </p>
    </div>
  );
}

function IncidentSim({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const steps = ['Confirm impact', 'Contain the blast radius', 'Gather logs and config evidence', 'Write the lasting fix'];
  return (
    <div className="mt-3 flex flex-col gap-2">
      <p className="text-sm text-[var(--text-secondary)]">Current step: {steps[Math.min(step, steps.length - 1)]}</p>
      <Button
        size="sm"
        variant="primary"
        onClick={() => {
          const next = Math.min(step + 1, steps.length);
          setStep(next);
          if (next >= steps.length) onDone();
        }}
      >
        Advance incident step
      </Button>
    </div>
  );
}

function DecisionSim({ onDone }: { onDone: () => void }) {
  const [choice, setChoice] = useState<string | null>(null);
  return (
    <div className="mt-3 flex flex-col gap-2">
      <p className="text-sm text-[var(--text-secondary)]">
        Keep PostgreSQL and index the slow report, or add a second database this sprint with no migration plan.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => { setChoice('keep'); onDone(); }}>
          Keep PostgreSQL and measure
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setChoice('add')}>
          Add a second database now
        </Button>
      </div>
      {choice === 'keep' ? (
        <p role="status" className="text-sm text-[var(--text-secondary)]">
          This choice stays reversible. Record the index result in an ADR if the second store is still needed later.
        </p>
      ) : null}
      {choice === 'add' ? (
        <p role="status" className="text-sm text-[var(--text-secondary)]">
          A second database adds backup, migration, and on-call cost. The simulation does not approve that spend.
        </p>
      ) : null}
    </div>
  );
}
