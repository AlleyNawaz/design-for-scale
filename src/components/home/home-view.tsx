import {
  ArrowRight,
  BookOpen,
  Cpu,
  FlaskConical,
  LayoutGrid,
  MessageSquare,
  Scale,
  Wrench,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CASE_STUDIES } from '@/data/curriculum/case-studies';
import { CURRICULUM_DOMAINS } from '@/data/curriculum/domains';
import { ALL_LESSONS } from '@/data/curriculum/lessons';
import { LAB_CATALOG, LEARNING_PATHS } from '@/data/curriculum/paths';
import type { LabId } from '@/data/curriculum/types';
import { HeroRequestMap } from './hero-request-map';

export function HomeView({
  onNavigate,
  onOpenLesson,
  onOpenLab,
  onOpenCaseStudy,
  onOpenEngineeringLibrary,
  onOpenStudio,
  onOpenPractices,
  onOpenCollaboration,
  onOpenAssistant,
}: {
  onNavigate: (
    route:
      | 'dashboard'
      | 'curriculum'
      | 'labs'
      | 'playground'
      | 'interviews'
      | 'resources'
      | 'notes'
      | 'cases'
      | 'studio'
      | 'practices',
  ) => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: LabId) => void;
  onOpenCaseStudy: (presetId: string) => void;
  onOpenEngineeringLibrary: () => void;
  onOpenStudio: () => void;
  onOpenPractices: () => void;
  onOpenCollaboration: () => void;
  onOpenAssistant: () => void;
}) {
  const methodology = [
    {
      index: '01',
      title: 'Understand',
      text: 'Start with clear mental models and progress straight into exact internal mechanics.',
      actionLabel: 'Browse curriculum',
      onClick: () => onNavigate('curriculum'),
    },
    {
      index: '02',
      title: 'Explore',
      text: 'Inspect live topologies, packet journeys, storage engines, and failure modes.',
      actionLabel: 'Open labs',
      onClick: () => onNavigate('labs'),
    },
    {
      index: '03',
      title: 'Build',
      text: 'Compose architectures, run capacity math, and work through guided studio projects.',
      actionLabel: 'Open studio',
      onClick: onOpenStudio,
    },
    {
      index: '04',
      title: 'Evaluate',
      text: 'Defend trade-offs in mock interviews, ADRs, and structured practice checks.',
      actionLabel: 'Start interview prep',
      onClick: () => onNavigate('interviews'),
    },
  ];

  const featuredLabs = LAB_CATALOG.slice(0, 4);
  const featuredCases = CASE_STUDIES.slice(0, 4);

  return (
    <div className="scroll-pane flex-1">
      {/* Hero with subtle architectural blueprint grid */}
      <div className="relative overflow-hidden border-b border-[var(--border-subtle)]">
        <div
          aria-hidden="true"
          className="dfs-blueprint-grid pointer-events-none absolute inset-0 opacity-60"
        />
        <div className="relative mx-auto flex max-w-[1200px] flex-col gap-10 px-4 py-12 md:px-6 md:py-16 lg:py-20">
          <section className="flex flex-col gap-10">
            <div className="max-w-3xl">
              <div className="dfs-eyebrow">Engineering Learning Environment</div>
              <h1 className="mt-4 text-[clamp(2rem,4.4vw,3.35rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-[var(--text-primary)]">
                Understand how software systems actually work.
              </h1>
              <p className="mt-5 max-w-[60ch] text-[15.5px] md:text-[17px] leading-relaxed text-[var(--text-secondary)]">
                Learn the engineering behind modern software — from fundamental computer science to distributed systems, production architecture, and large-scale infrastructure.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => onOpenLesson(ALL_LESSONS[0].id)}
                >
                  <span>Start Learning</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => onNavigate('curriculum')}
                >
                  <span>Explore the Curriculum</span>
                </Button>
              </div>
            </div>

            <div className="dfs-surface-panel p-3 sm:p-4 md:p-5">
              <HeroRequestMap onOpenLesson={onOpenLesson} onOpenLab={onOpenLab} />
            </div>
          </section>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto flex max-w-[1200px] flex-col gap-20 px-4 py-14 md:px-6 md:py-20">
        {/* Learning Methodology */}
        <section className="flex flex-col gap-8">
          <div className="max-w-2xl">
            <div className="dfs-eyebrow">Methodology</div>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
              Understand → Explore → Build → Evaluate
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Every topic moves from first-principles theory to interactive experimentation, practical architecture work, and technical explanation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {methodology.map((item) => (
              <div
                key={item.title}
                className="flex flex-col justify-between border-t border-[var(--border-strong)] pt-4"
              >
                <div>
                  <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                    {item.index}
                  </span>
                  <h3 className="mt-2 text-[15px] font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    {item.text}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={item.onClick}
                  className="mt-4 inline-flex items-center gap-1 self-start text-[12.5px] font-medium text-[var(--accent)] hover:underline cursor-pointer"
                >
                  <span>{item.actionLabel}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Curriculum Preview */}
        <section className="flex flex-col gap-6 border-t border-[var(--border-subtle)] pt-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="dfs-eyebrow">Curriculum</div>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
                Structured from silicon to global scale
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                {CURRICULUM_DOMAINS.length} engineering domains, {LEARNING_PATHS.length} guided learning paths, and {ALL_LESSONS.length} deeply authored lessons with explicit prerequisites.
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => onNavigate('curriculum')}>
              <span>Full curriculum</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-2">
            {CURRICULUM_DOMAINS.map((domain) => {
              const publishedCount = domain.modules
                .flatMap((m) => m.topics)
                .filter((t) => t.status === 'published').length;
              return (
                <button
                  key={domain.id}
                  type="button"
                  onClick={() => onNavigate('curriculum')}
                  className="pressable group flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] py-4 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-[14px] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {domain.title}
                    </div>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-muted)] line-clamp-2">
                      {domain.summary}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono-tabular text-[11px] text-[var(--text-secondary)] pt-0.5">
                    {publishedCount > 0 ? `${publishedCount} live` : 'Syllabus'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Interactive Workspace Preview */}
        <section className="flex flex-col gap-6 border-t border-[var(--border-subtle)] pt-14">
          <div className="max-w-2xl">
            <div className="dfs-eyebrow">Hands-on Environment</div>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
              Real engineering tools inside the browser
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => onNavigate('playground')}
              className="pressable dfs-surface-panel group flex flex-col gap-3 p-5 text-left hover-border cursor-pointer"
            >
              <LayoutGrid className="h-4 w-4 text-[var(--accent)]" />
              <div>
                <div className="text-[14px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                  Architecture Workbench
                </div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                  Model topologies, estimate capacity, validate trade-offs, and export ADRs.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('labs')}
              className="pressable dfs-surface-panel group flex flex-col gap-3 p-5 text-left hover-border cursor-pointer"
            >
              <FlaskConical className="h-4 w-4 text-[var(--accent-secondary)]" />
              <div>
                <div className="text-[14px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                  Interactive Labs
                </div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                  Simulate consensus, caching, SQL MVCC, networking, and failure recovery.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenStudio}
              className="pressable dfs-surface-panel group flex flex-col gap-3 p-5 text-left hover-border cursor-pointer"
            >
              <Wrench className="h-4 w-4 text-[var(--status-ok)]" />
              <div>
                <div className="text-[14px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                  Project Studio
                </div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                  Work through structured implementation milestones with clear acceptance criteria.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenPractices}
              className="pressable dfs-surface-panel group flex flex-col gap-3 p-5 text-left hover-border cursor-pointer"
            >
              <BookOpen className="h-4 w-4 text-[var(--status-warn)]" />
              <div>
                <div className="text-[14px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                  Professional Practices
                </div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                  Git workflows, code review, testing strategy, CI/CD, and release safety.
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* Featured Labs & Editorial Case Studies */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 border-t border-[var(--border-subtle)] pt-14">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                Featured interactive labs
              </h2>
              <Button variant="ghost" size="sm" onClick={() => onNavigate('labs')}>
                View all
              </Button>
            </div>
            <div className="flex flex-col divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
              {featuredLabs.map((lab) => (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => onOpenLab(lab.id)}
                  className="pressable flex items-center justify-between gap-3 py-3.5 text-left cursor-pointer hover-surface px-2 -mx-2 rounded-[var(--radius-sm)]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <FlaskConical className="h-3.5 w-3.5 shrink-0 text-[var(--accent-secondary)]" />
                      <span className="text-[13.5px] font-medium text-[var(--text-primary)] truncate">
                        {lab.title}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)] line-clamp-1">
                      {lab.summary}
                    </p>
                  </div>
                  <Badge tone="neutral" className="capitalize shrink-0">
                    {lab.difficulty}
                  </Badge>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                Engineering case studies
              </h2>
              <Button variant="ghost" size="sm" onClick={onOpenEngineeringLibrary}>
                Case library
              </Button>
            </div>
            <div className="flex flex-col divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
              {featuredCases.map((cs) => (
                <button
                  key={cs.id}
                  type="button"
                  onClick={() => onOpenCaseStudy(cs.presetId)}
                  className="pressable flex items-center justify-between gap-3 py-3.5 text-left cursor-pointer hover-surface px-2 -mx-2 rounded-[var(--radius-sm)]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <LayoutGrid className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                      <span className="text-[13.5px] font-medium text-[var(--text-primary)] truncate">
                        {cs.title}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-mono-tabular text-[var(--text-muted)] line-clamp-1">
                      {cs.scaleTargets.dau} DAU · {cs.scaleTargets.peakRps} peak · {cs.scaleTargets.sla} SLA
                    </p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Differentiation */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-[var(--border-subtle)] pt-14">
          <div className="flex flex-col gap-2">
            <BookOpen className="h-4 w-4 text-[var(--accent)]" />
            <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
              Fundamentals over memorization
            </h3>
            <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
              Structured sequences connect computer science internals to backend APIs, databases, distributed systems, and production operations.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Scale className="h-4 w-4 text-[var(--accent-secondary)]" />
            <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
              Interview preparation with rubrics
            </h3>
            <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
              One-question-at-a-time mock interviews with hints, follow-ups, and self-assessment rubrics linked directly back to verified lessons.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <MessageSquare className="h-4 w-4 text-[var(--status-ok)]" />
            <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
              Grounded study tutor
            </h3>
            <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
              Switch between Beginner, Technical, Interview, Architect, and Practice modes — grounded strictly in the local verified curriculum.
            </p>
            <button
              type="button"
              onClick={onOpenAssistant}
              className="mt-1 self-start text-[12.5px] font-medium text-[var(--accent)] cursor-pointer hover:underline"
            >
              Ask the tutor
            </button>
          </div>
        </section>

        {/* Final CTA */}
        <section className="dfs-surface-panel flex flex-col sm:flex-row sm:items-center justify-between gap-6 p-6 md:p-8">
          <div className="max-w-xl">
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              Ready to build stronger systems instincts?
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Jump into the first lesson or open your personal dashboard to pick up where you left off.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Button
              variant="primary"
              size="md"
              onClick={() => onOpenLesson(ALL_LESSONS[0].id)}
            >
              <span>Start Learning</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </section>

        {/* Structured Footer */}
        <footer className="border-t border-[var(--border-subtle)] pt-10 pb-6 text-xs text-[var(--text-muted)]">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 pb-8">
            <div className="flex flex-col gap-2.5">
              <div className="text-[11px] font-mono-tabular uppercase tracking-[0.08em] text-[var(--text-primary)]">
                Learn
              </div>
              <button type="button" onClick={() => onNavigate('curriculum')} className="text-left hover-text cursor-pointer">
                Curriculum
              </button>
              <button type="button" onClick={() => onNavigate('dashboard')} className="text-left hover-text cursor-pointer">
                Dashboard
              </button>
              <button type="button" onClick={() => onNavigate('notes')} className="text-left hover-text cursor-pointer">
                Knowledge Workspace
              </button>
              <button type="button" onClick={() => onNavigate('resources')} className="text-left hover-text cursor-pointer">
                Resources
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="text-[11px] font-mono-tabular uppercase tracking-[0.08em] text-[var(--text-primary)]">
                Practice
              </div>
              <button type="button" onClick={() => onNavigate('interviews')} className="text-left hover-text cursor-pointer">
                Mock Interviews
              </button>
              <button type="button" onClick={onOpenPractices} className="text-left hover-text cursor-pointer">
                Engineering Practices
              </button>
              <button type="button" onClick={onOpenAssistant} className="text-left hover-text cursor-pointer">
                Study Tutor
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="text-[11px] font-mono-tabular uppercase tracking-[0.08em] text-[var(--text-primary)]">
                Studio
              </div>
              <button type="button" onClick={() => onNavigate('playground')} className="text-left hover-text cursor-pointer">
                Architecture Workbench
              </button>
              <button type="button" onClick={onOpenStudio} className="text-left hover-text cursor-pointer">
                Project Studio
              </button>
              <button type="button" onClick={() => onNavigate('labs')} className="text-left hover-text cursor-pointer">
                Interactive Labs
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="text-[11px] font-mono-tabular uppercase tracking-[0.08em] text-[var(--text-primary)]">
                Explore
              </div>
              <button type="button" onClick={onOpenEngineeringLibrary} className="text-left hover-text cursor-pointer">
                Case Studies
              </button>
              <button type="button" onClick={onOpenCollaboration} className="text-left hover-text cursor-pointer">
                Collaboration
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-6">
            <div className="flex items-center gap-2">
              <Cpu className="h-3.5 w-3.5" />
              <span>Design for Scale — local-first engineering education workbench</span>
            </div>
            <span className="font-mono-tabular text-[11px]">
              Steps 1–60 · Local workspace
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
