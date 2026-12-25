import clsx from 'clsx';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Eye,
  MessageSquare,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CodeBlock } from '@/components/ui/code-block';
import { Textarea } from '@/components/ui/field';
import { COMPANY_PREP_MAP } from '@/data/qbank/companies';
import {
  QBANK_PROVENANCE_LABELS,
  QBANK_SUBJECT_MAP,
  QBANK_TYPE_LABELS,
} from '@/data/qbank/taxonomy';
import type { QBankQuestion } from '@/domain/qbank-schema';
import { useLearning } from '@/state/learning-store';

export function QuestionDetailReader({
  question,
  onBack,
  onOpenLesson,
  onSelectRelatedQuestion,
}: {
  question: QBankQuestion;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
  onSelectRelatedQuestion: (questionId: string) => void;
}) {
  const {
    qbankBookmarks,
    qbankAttempts,
    toggleQBankBookmark,
    recordQBankAttempt,
    saveQBankNote,
  } = useLearning();

  const [practiceMode, setPracticeMode] = useState<'study' | 'practice'>('study');
  const [answerVisible, setAnswerVisible] = useState(true);
  const [draft, setDraft] = useState('');

  const bookmarked = qbankBookmarks.includes(question.id);
  const attempt = qbankAttempts[question.id];
  const prov = QBANK_PROVENANCE_LABELS[question.provenance];
  const subject = QBANK_SUBJECT_MAP[question.subject];

  const switchMode = (next: 'study' | 'practice') => {
    setPracticeMode(next);
    setAnswerVisible(next === 'study');
  };

  return (
    <article className="mx-auto flex max-w-[820px] flex-col gap-6 pb-12">
      {/* Top breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="pressable inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] cursor-pointer hover-text"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to question browser</span>
        </button>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5 text-xs">
            {(['study', 'practice'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                className={clsx(
                  'pressable rounded-[4px] px-2.5 py-1 font-medium capitalize cursor-pointer',
                  practiceMode === m
                    ? 'bg-[var(--bg-surface)] text-[var(--accent)] shadow-[var(--shadow-xs)]'
                    : 'text-[var(--text-secondary)]',
                )}
              >
                {m}
              </button>
            ))}
          </div>
          <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">{question.id}</span>
        </div>
      </div>

      {/* Question header */}
      <header className="border-b border-[var(--border-subtle)] pb-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">{subject.label}</Badge>
          <Badge tone="neutral" className="capitalize">{question.difficulty}</Badge>
          <Badge tone="neutral">{QBANK_TYPE_LABELS[question.questionType]}</Badge>
          <Badge tone="neutral" title={prov.note}>{prov.label}</Badge>
          {attempt?.status === 'mastered' ? <Badge tone="ok">Mastered</Badge> : null}
          {attempt?.status === 'needs_review' ? <Badge tone="warn">Needs review</Badge> : null}
        </div>

        <div className="text-xs text-[var(--text-muted)]">
          {question.topic} / {question.subtopic}
        </div>

        <h2 className="text-[22px] md:text-[26px] font-semibold leading-snug tracking-[-0.02em] text-[var(--text-primary)]">
          {question.title}
        </h2>
        <p className="text-[15px] leading-relaxed text-[var(--text-primary)]">{question.prompt}</p>

        {question.companies.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-[var(--text-muted)]">Relevant tracks:</span>
            {question.companies.map((cid) => (
              <span
                key={cid}
                className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[var(--text-secondary)]"
              >
                {COMPANY_PREP_MAP[cid]?.name ?? cid}
              </span>
            ))}
          </div>
        ) : null}

        <div className="mt-1 flex flex-wrap gap-2">
          <Button variant="primary" size="sm" onClick={() => recordQBankAttempt(question.id, 'mastered')}>
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Mark mastered</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={() => recordQBankAttempt(question.id, 'needs_review')}>
            <AlertTriangle className="h-3.5 w-3.5 text-[var(--status-warn)]" />
            <span>Needs review</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={() => toggleQBankBookmark(question.id)}>
            <Bookmark className={clsx('h-3.5 w-3.5', bookmarked && 'fill-current text-[var(--accent)]')} />
            <span>{bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </Button>
        </div>
        <p className="text-[11px] text-[var(--text-muted)]">{prov.note}</p>
      </header>

      {/* Practice scratchpad */}
      {practiceMode === 'practice' ? (
        <section className="rounded-[var(--radius-md)] border border-[var(--accent-border)] bg-[var(--bg-surface)] p-4 flex flex-col gap-3">
          <label htmlFor="qbank-practice-draft" className="text-xs font-semibold text-[var(--text-primary)]">
            Write your own answer first
          </label>
          <Textarea
            id="qbank-practice-draft"
            rows={5}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Outline the direct answer, how it works internally, an example, and key trade-offs..."
            className="text-sm"
          />
          <div>
            <Button variant="secondary" size="sm" onClick={() => setAnswerVisible((v) => !v)}>
              <Eye className="h-3.5 w-3.5" />
              <span>{answerVisible ? 'Hide full answer' : 'Reveal full answer'}</span>
            </Button>
          </div>
        </section>
      ) : null}

      {/* Complete 15-section answer */}
      {answerVisible ? (
        <div className="flex flex-col gap-6">
          {/* 1. Direct Answer */}
          <section className="rounded-[var(--radius-md)] border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.04em] text-[var(--accent)]">
              Direct answer
            </h3>
            <p className="mt-2 text-[14.5px] leading-[1.7] text-[var(--text-primary)]">
              {question.answer.directAnswer}
            </p>
          </section>

          {/* 2. Simple explanation */}
          <section className="flex flex-col gap-1.5">
            <h3 className="text-base font-semibold text-[var(--text-primary)]">Simple explanation</h3>
            <p className="text-[14.5px] leading-[1.75] text-[var(--text-secondary)]">
              {question.answer.simpleExplanation}
            </p>
          </section>

          {/* 3. Technical explanation */}
          <section className="flex flex-col gap-1.5">
            <h3 className="text-base font-semibold text-[var(--text-primary)]">Detailed technical explanation</h3>
            <p className="text-[14.5px] leading-[1.75] text-[var(--text-secondary)]">
              {question.answer.technicalExplanation}
            </p>
          </section>

          {/* 4. Step-by-step */}
          {question.answer.stepByStep && question.answer.stepByStep.length > 0 ? (
            <section className="flex flex-col gap-2">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">Step-by-step working</h3>
              <ol className="list-decimal pl-6 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-3 pr-4 flex flex-col gap-2 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                {question.answer.stepByStep.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </section>
          ) : null}

          {/* Optional Diagram */}
          {question.diagramMermaid ? (
            <section className="flex flex-col gap-2">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">Interaction diagram</h3>
              <CodeBlock
                title={question.diagramCaption ?? 'Sequence diagram'}
                language="mermaid"
                code={question.diagramMermaid}
              />
            </section>
          ) : null}

          {/* 5. Real-world example */}
          <section className="border-l-2 border-[var(--accent-secondary)] pl-4">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Real-world engineering example</h3>
            <p className="mt-1 text-[14px] leading-[1.7] text-[var(--text-secondary)]">
              {question.answer.realWorldExample}
            </p>
          </section>

          {/* 6. Code example */}
          {question.answer.codeExample ? (
            <section className="flex flex-col gap-2.5">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">Code example</h3>
              <CodeBlock
                title={question.answer.codeExample.title}
                language={question.answer.codeExample.language}
                code={question.answer.codeExample.code}
                expectedOutput={question.answer.codeExample.expectedOutput}
              />
              <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
                {question.answer.codeExample.explanation}
              </p>
              {question.answer.codeExample.complexity ? (
                <div className="font-mono-tabular text-xs text-[var(--text-muted)]">
                  Complexity: {question.answer.codeExample.complexity}
                </div>
              ) : null}
            </section>
          ) : null}

          {/* 7. Internal mechanics */}
          {question.answer.internalMechanics ? (
            <section className="flex flex-col gap-1.5">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">Internal mechanics</h3>
              <p className="text-[14px] leading-[1.7] text-[var(--text-secondary)]">
                {question.answer.internalMechanics}
              </p>
            </section>
          ) : null}

          {/* 8. Pros and Cons */}
          {question.answer.prosCons ? (
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="rounded-[var(--radius-md)] border border-[var(--status-ok-border)] bg-[var(--status-ok-soft)] p-3.5">
                <h3 className="text-xs font-semibold text-[var(--status-ok)]">Advantages</h3>
                <ul className="mt-1.5 list-disc pl-4 text-xs leading-relaxed text-[var(--text-primary)] flex flex-col gap-1">
                  {question.answer.prosCons.pros.map((p, i) => <li key={i}>{p}</li>)}
                </ul>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--status-warn-border)] bg-[var(--status-warn-soft)] p-3.5">
                <h3 className="text-xs font-semibold text-[var(--status-warn)]">Disadvantages</h3>
                <ul className="mt-1.5 list-disc pl-4 text-xs leading-relaxed text-[var(--text-primary)] flex flex-col gap-1">
                  {question.answer.prosCons.cons.map((c, i) => <li key={i}>{c}</li>)}
                </ul>
              </div>
            </section>
          ) : null}

          {/* 9. Comparison table */}
          {question.answer.comparison ? (
            <section className="flex flex-col gap-2">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">Comparison</h3>
              <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]">
                      <th className="py-2 px-3 font-medium">Dimension</th>
                      <th className="py-2 px-3 font-medium">{question.answer.comparison.labelA}</th>
                      <th className="py-2 px-3 font-medium">{question.answer.comparison.labelB}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {question.answer.comparison.rows.map((r) => (
                      <tr key={r.dimension}>
                        <td className="py-2 px-3 font-medium text-[var(--text-primary)]">{r.dimension}</td>
                        <td className="py-2 px-3 text-[var(--text-secondary)]">{r.optionA}</td>
                        <td className="py-2 px-3 text-[var(--text-secondary)]">{r.optionB}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          {/* 10 & 11. Common mistakes + Edge cases */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="rounded-[var(--radius-md)] border border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] p-3.5">
              <h3 className="text-xs font-semibold text-[var(--status-danger)]">Common mistakes and misconceptions</h3>
              <ul className="mt-1.5 list-disc pl-4 text-xs leading-relaxed text-[var(--text-primary)] flex flex-col gap-1">
                {question.answer.commonMistakes.map((m, i) => <li key={i}>{m}</li>)}
              </ul>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
              <h3 className="text-xs font-semibold text-[var(--text-primary)]">Edge cases and failure scenarios</h3>
              <ul className="mt-1.5 list-disc pl-4 text-xs leading-relaxed text-[var(--text-secondary)] flex flex-col gap-1">
                {question.answer.edgeCases.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            </div>
          </section>

          {/* 12. Interview-ready spoken answer */}
          <section className="rounded-[var(--radius-md)] border border-[var(--status-ok-border)] bg-[var(--status-ok-soft)] p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--status-ok)]">
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Interview-ready concise answer</span>
            </div>
            <p className="mt-1.5 text-[13.5px] leading-[1.68] text-[var(--text-primary)]">
              {question.answer.interviewReadyAnswer}
            </p>
          </section>

          {/* 13. Follow-up questions with full answers */}
          <section className="flex flex-col gap-2">
            <h3 className="text-base font-semibold text-[var(--text-primary)]">Follow-up questions and answers</h3>
            <div className="flex flex-col gap-2">
              {question.answer.followUps.map((f, i) => (
                <details
                  key={i}
                  open={i === 0}
                  className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
                >
                  <summary className="cursor-pointer text-[13.5px] font-medium text-[var(--text-primary)]">
                    {f.question}
                  </summary>
                  <p className="mt-2 pt-2 border-t border-[var(--border-subtle)] text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    {f.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>

          {/* 14. Related lessons & questions */}
          {(question.answer.relatedLessonIds.length > 0 || question.answer.relatedQuestionIds.length > 0) ? (
            <section className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-4">
              {question.answer.relatedLessonIds.map((lid) => (
                <Button key={lid} variant="secondary" size="sm" onClick={() => onOpenLesson(lid)}>
                  <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>Lesson: {lid}</span>
                  <ArrowRight className="h-3 w-3" />
                </Button>
              ))}
              {question.answer.relatedQuestionIds.map((qid) => (
                <Button key={qid} variant="ghost" size="sm" onClick={() => onSelectRelatedQuestion(qid)}>
                  <span>Related: {qid}</span>
                  <ArrowRight className="h-3 w-3" />
                </Button>
              ))}
            </section>
          ) : null}

          {/* Personal note */}
          <section className="flex flex-col gap-1.5 border-t border-[var(--border-subtle)] pt-4">
            <label htmlFor="qbank-note" className="text-xs font-semibold text-[var(--text-primary)]">
              Personal revision note (saved locally)
            </label>
            <Textarea
              id="qbank-note"
              rows={3}
              value={attempt?.note ?? ''}
              onChange={(e) => saveQBankNote(question.id, e.target.value)}
              placeholder="Write memory hooks, mistakes you made, or alternative solutions..."
              className="text-xs"
            />
          </section>
        </div>
      ) : null}
    </article>
  );
}
