import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/field';
import {
  COLLABORATION_ACTIVITIES,
  COLLABORATION_GROUPS,
  COLLABORATION_KNOWLEDGE,
  COLLABORATION_REVIEW_FIXTURE,
  COLLABORATION_WORKFLOWS,
} from '@/data/collaboration';
import { PUBLISHED_STUDIO_PROJECTS } from '@/data/studio-projects';
import {
  loadCollaborationProgress,
  markActivityComplete,
  saveCollaborationProgress,
} from '@/domain/collaboration/progress';
import { COLLABORATION_BACKEND_STATUS } from '@/domain/collaboration/types';
import type { LocalCollaborationProgress } from '@/domain/collaboration/types';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'groups', label: 'Study groups' },
  { id: 'activities', label: 'Activities' },
  { id: 'review', label: 'Peer review practice' },
  { id: 'workflows', label: 'Team workflows' },
  { id: 'planning', label: 'Project planning' },
  { id: 'knowledge', label: 'Knowledge notes' },
  { id: 'safety', label: 'Safety' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export function CollaborationView({
  onOpenLesson,
  onOpenStudioProject,
  initialTab,
  initialProjectId,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenStudioProject: (projectId: string) => void;
  initialTab?: string | null;
  initialProjectId?: string | null;
}) {
  const [tab, setTab] = useState<TabId>(
    TABS.some((item) => item.id === initialTab) ? (initialTab as TabId) : 'overview',
  );
  const [progress, setProgress] = useState<LocalCollaborationProgress>(() => loadCollaborationProgress());
  const [activityId, setActivityId] = useState(COLLABORATION_ACTIVITIES[0].id);
  const [projectId, setProjectId] = useState(initialProjectId ?? PUBLISHED_STUDIO_PROJECTS[0]?.id ?? '');
  const [message, setMessage] = useState<string | null>(null);

  const persist = (next: LocalCollaborationProgress) => {
    saveCollaborationProgress(next);
    setProgress(next);
  };

  const activity = COLLABORATION_ACTIVITIES.find((item) => item.id === activityId) ?? COLLABORATION_ACTIVITIES[0];
  const project = PUBLISHED_STUDIO_PROJECTS.find((item) => item.id === projectId) ?? PUBLISHED_STUDIO_PROJECTS[0];

  const reviewReady = useMemo(() => {
    const note = progress.reviewNotes[COLLABORATION_REVIEW_FIXTURE.id] ?? '';
    return note.trim().length >= 40 && /risk|stale|invalidat|price/i.test(note);
  }, [progress.reviewNotes]);

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-5 p-4 md:p-6">
        <header className="border-b border-[var(--border-subtle)] pb-4">
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            Collaborative engineering learning
          </h1>
          <p className="mt-1 max-w-[72ch] text-sm leading-relaxed text-[var(--text-secondary)]">
            Practice the habits engineers use on a team: clear discussion, review, planning, and handover.
            Official lessons remain the instructional source. Community answers never replace a lesson.
          </p>
          <p className="mt-2 max-w-[72ch] text-xs text-[var(--text-muted)]" role="status">
            {COLLABORATION_BACKEND_STATUS.reason}
          </p>
        </header>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Collaboration sections">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === tab}
              onClick={() => {
                setTab(item.id);
                setMessage(null);
              }}
              className={`pressable rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs ${
                item.id === tab
                  ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'overview' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">What is available now</h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              You can study group catalogs, complete written activities, practice a structured review, plan a studio
              project, and keep lesson reflections in this browser. Live profiles, membership, invitations, discussions
              with other learners, notifications, and moderation need accounts and a shared database.
            </p>
            <ul className="list-disc pl-5 text-sm text-[var(--text-secondary)]">
              <li>Anonymous learning stays available without an account wall.</li>
              <li>Local notes are private to this browser. They are not published.</li>
              <li>No other learner is simulated.</li>
            </ul>
          </section>
        ) : null}

        {tab === 'groups' ? (
          <section className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Learning group catalogs</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              These catalogs name objectives, lessons, and studio projects. Joining a live group is unavailable until
              accounts exist. No membership is recorded.
            </p>
            {COLLABORATION_GROUPS.map((group) => (
              <article key={group.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{group.title}</h3>
                  <Badge>Study catalog</Badge>
                </div>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{group.description}</p>
                <ul className="mt-2 list-disc pl-5 text-sm text-[var(--text-secondary)]">
                  {group.objectives.map((objective) => (
                    <li key={objective}>{objective}</li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap gap-2">
                  {group.lessonIds.map((lessonId) => (
                    <Button key={lessonId} size="sm" variant="secondary" onClick={() => onOpenLesson(lessonId)}>
                      Study {lessonId}
                    </Button>
                  ))}
                  {group.projectIds.map((id) => (
                    <Button key={id} size="sm" variant="secondary" onClick={() => onOpenStudioProject(id)}>
                      Open {id}
                    </Button>
                  ))}
                  <Button size="sm" variant="ghost" disabled>
                    Join unavailable
                  </Button>
                </div>
              </article>
            ))}
          </section>
        ) : null}

        {tab === 'activities' ? (
          <section className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Structured activities</h2>
            <div className="flex flex-wrap gap-2">
              {COLLABORATION_ACTIVITIES.map((item) => (
                <Button
                  key={item.id}
                  size="sm"
                  variant={item.id === activity.id ? 'primary' : 'secondary'}
                  onClick={() => setActivityId(item.id)}
                >
                  {item.title}
                </Button>
              ))}
            </div>
            <article className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{activity.title}</h3>
              <ol className="mt-2 list-decimal pl-5 text-sm text-[var(--text-secondary)]">
                {activity.instructions.map((instruction) => (
                  <li key={instruction}>{instruction}</li>
                ))}
              </ol>
              <p className="mt-2 text-xs text-[var(--text-muted)]">Learning outcomes</p>
              <ul className="list-disc pl-5 text-sm text-[var(--text-secondary)]">
                {activity.outcomes.map((outcome) => (
                  <li key={outcome}>{outcome}</li>
                ))}
              </ul>
              <label className="mt-3 block text-sm text-[var(--text-primary)]" htmlFor="activity-answer">
                Your written response
              </label>
              <Textarea
                id="activity-answer"
                className="mt-1"
                rows={6}
                value={progress.activityAnswers[activity.id] ?? ''}
                onChange={(event) =>
                  persist({
                    ...progress,
                    activityAnswers: { ...progress.activityAnswers, [activity.id]: event.target.value },
                  })
                }
              />
              <Button
                className="mt-3"
                size="sm"
                onClick={() => {
                  const answer = (progress.activityAnswers[activity.id] ?? '').trim();
                  if (answer.length < activity.minChars) {
                    setMessage(`Write at least ${activity.minChars} characters before saving this activity.`);
                    return;
                  }
                  persist(markActivityComplete(progress, activity.id));
                  setMessage('Activity saved in this browser. This is local study, not a community post.');
                }}
              >
                Save activity
              </Button>
            </article>
          </section>
        ) : null}

        {tab === 'review' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">{COLLABORATION_REVIEW_FIXTURE.title}</h2>
            <p className="text-sm text-[var(--text-secondary)]">{COLLABORATION_REVIEW_FIXTURE.submission}</p>
            <ul className="list-disc pl-5 text-sm text-[var(--text-secondary)]">
              {COLLABORATION_REVIEW_FIXTURE.criteria.map((criterion) => (
                <li key={criterion}>{criterion}</li>
              ))}
            </ul>
            <p className="text-xs text-[var(--text-muted)]">
              This practice does not execute code or run a security test. It records your local review note only.
            </p>
            <label className="block text-sm text-[var(--text-primary)]" htmlFor="review-note">
              Strengths, issues, suggestions, and overall assessment
            </label>
            <Textarea
              id="review-note"
              rows={7}
              value={progress.reviewNotes[COLLABORATION_REVIEW_FIXTURE.id] ?? ''}
              onChange={(event) =>
                persist({
                  ...progress,
                  reviewNotes: { ...progress.reviewNotes, [COLLABORATION_REVIEW_FIXTURE.id]: event.target.value },
                })
              }
            />
            <Button
              size="sm"
              onClick={() => {
                if (!reviewReady) {
                  setMessage('Write a review of at least 40 characters that names the stale price risk or invalidation.');
                  return;
                }
                setMessage('Review practice saved locally. No other learner received this note.');
              }}
            >
              Save review practice
            </Button>
          </section>
        ) : null}

        {tab === 'workflows' ? (
          <section className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Team engineering workflows</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              These notes teach planning, ownership, review, and handover. The platform does not integrate with GitHub
              or another source-control provider.
            </p>
            {COLLABORATION_WORKFLOWS.map((workflow) => (
              <article key={workflow.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{workflow.title}</h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">{workflow.summary}</p>
                <p className="mt-2 text-xs font-medium text-[var(--text-primary)]">Practices</p>
                <ul className="list-disc pl-5 text-sm text-[var(--text-secondary)]">
                  {workflow.practices.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="mt-2 text-xs font-medium text-[var(--text-primary)]">Common failures</p>
                <ul className="list-disc pl-5 text-sm text-[var(--text-secondary)]">
                  {workflow.failures.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </section>
        ) : null}

        {tab === 'planning' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Personal studio project plan</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Plan roles, milestones, and handover for a published Project Studio project. This is a personal plan.
              It does not create a team or invite another learner.
            </p>
            <label className="text-sm text-[var(--text-primary)]" htmlFor="plan-project">
              Studio project
            </label>
            <select
              id="plan-project"
              className="h-9 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-sm"
              value={project?.id ?? ''}
              onChange={(event) => setProjectId(event.target.value)}
            >
              {PUBLISHED_STUDIO_PROJECTS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
            {project ? (
              <Button size="sm" variant="secondary" onClick={() => onOpenStudioProject(project.id)}>
                Open {project.id}
              </Button>
            ) : null}
            <label className="text-sm text-[var(--text-primary)]" htmlFor="plan-note">
              Objectives, roles, tasks, milestones, and handover
            </label>
            <Textarea
              id="plan-note"
              rows={7}
              value={project ? progress.personalPlans[project.id] ?? '' : ''}
              onChange={(event) => {
                if (!project) return;
                persist({
                  ...progress,
                  personalPlans: { ...progress.personalPlans, [project.id]: event.target.value },
                });
              }}
            />
          </section>
        ) : null}

        {tab === 'knowledge' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Official knowledge notes</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              These notes are official teaching material. There are no community contributions to rank. Popularity is
              not treated as correctness.
            </p>
            {COLLABORATION_KNOWLEDGE.map((note) => (
              <article key={note.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{note.title}</h3>
                  <Badge>Official</Badge>
                </div>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{note.body}</p>
                <p className="mt-2 text-xs text-[var(--text-muted)]">Tags: {note.tags.join(', ')}</p>
              </article>
            ))}
          </section>
        ) : null}

        {tab === 'safety' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Safety, privacy, and moderation</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Live reporting, locking, restriction, and suspension need authenticated moderators and an audit log.
              Those controls are specified in the collaboration repository tests. They are not available in this
              anonymous browser session.
            </p>
            <ul className="list-disc pl-5 text-sm text-[var(--text-secondary)]">
              <li>Do not share email addresses, credentials, or private project work.</li>
              <li>Official lesson content stays separate from any future community reply.</li>
              <li>Administrative tools stay hidden and unauthorized for ordinary learners.</li>
            </ul>
            <Button size="sm" variant="ghost" disabled>
              Report unavailable
            </Button>
          </section>
        ) : null}

        {message ? (
          <p className="text-sm text-[var(--text-secondary)]" role="status">
            {message}
          </p>
        ) : null}
      </div>
    </div>
  );
}
