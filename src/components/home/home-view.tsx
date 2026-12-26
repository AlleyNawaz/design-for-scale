import { ArrowRight, BookOpen, Cpu, FlaskConical, LayoutGrid, MessageSquare, Scale } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CASE_STUDIES } from '@/data/curriculum/case-studies';
import { CURRICULUM_DOMAINS } from '@/data/curriculum/domains';
import { ALL_LESSONS } from '@/data/curriculum/lessons';
import { LAB_CATALOG, LEARNING_PATHS } from '@/data/curriculum/paths';
import type { LabId } from '@/data/curriculum/types';
import { HeroRequestMap } from './hero-request-map';

const CYCLE_STEPS = [
  { step: 'Learn it', text: 'Simple explanation first, then exact internal mechanics.' },
  { step: 'Visualize it', text: 'Interactive diagrams trace every packet, lock, and query.' },
  { step: 'Build it', text: 'Compose real topologies and calculate capacity live.' },
  { step: 'Break it', text: 'Inject network partitions, stampedes, and node crashes.' },
  { step: 'Fix it', text: 'Resolve SPOFs, add replicas, and validate trade-offs.' },
  { step: 'Explain it', text: 'Practice interview follow-ups and write crisp ADRs.' },
];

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
  onNavigate: (route: 'dashboard' | 'curriculum' | 'labs' | 'playground' | 'interviews' | 'resources' | 'notes' | 'cases' | 'studio' | 'practices') => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: LabId) => void;
  onOpenCaseStudy: (presetId: string) => void;
  onOpenEngineeringLibrary: () => void;
  onOpenStudio: () => void;
  onOpenPractices: () => void;
  onOpenCollaboration: () => void;
  onOpenAssistant: () => void;
}) {
  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-16 px-4 py-10 md:px-6 md:py-14">
        {/* Hero */}
        <section className="flex flex-col gap-8">
          <div className="max-w-3xl">
            <h1 className="text-[30px] sm:text-[38px] md:text-[44px] font-semibold leading-[1.1] tracking-[-0.03em] text-[var(--text-primary)]">
              Understand the systems behind the software you use every day.
            </h1>
            <p className="mt-4 max-w-[64ch] text-[15px] md:text-base leading-relaxed text-[var(--text-secondary)]">
              Learn computer science, backend engineering, distributed systems, and system design through structured 13-part lessons, interactive simulations, and an evaluated architecture workbench.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button variant="primary" size="md" onClick={() => onOpenLesson(ALL_LESSONS[0].id)}>
                <span>Start Learning</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="secondary" size="md" onClick={() => onNavigate('curriculum')}>
                <span>Explore the Curriculum</span>
              </Button>
              <Button variant="ghost" size="md" onClick={() => onNavigate('playground')}>
                <span>Open Playground</span>
              </Button>
              <Button variant="ghost" size="md" onClick={onOpenEngineeringLibrary}>
                <span>Study case studies</span>
              </Button>
              <Button variant="ghost" size="md" onClick={onOpenStudio}>
                <span>Open Project Studio</span>
              </Button>
              <Button variant="ghost" size="md" onClick={onOpenPractices}>
                <span>Open professional practices</span>
              </Button>
              <Button variant="ghost" size="md" onClick={onOpenCollaboration}>
                <span>Open collaborative learning</span>
              </Button>
            </div>
          </div>

          <HeroRequestMap onOpenLesson={onOpenLesson} onOpenLab={onOpenLab} />
        </section>

        {/* Philosophy — open border-grid without heavy card stacking */}
        <section className="flex flex-col gap-5 border-t border-[var(--border-subtle)] pt-10">
          <div className="max-w-2xl">
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              How learning works
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Every topic connects theory to hands-on experimentation, failure recovery, and interview explanation.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
            {CYCLE_STEPS.map((item) => (
              <div key={item.step} className="border-t border-[var(--border-subtle)] pt-3">
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  {item.step}
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Curriculum overview */}
        <section className="flex flex-col gap-5 border-t border-[var(--border-subtle)] pt-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                Curriculum spanning silicon to global scale
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {CURRICULUM_DOMAINS.length} engineering domains organized with explicit prerequisites and {ALL_LESSONS.length} fully authored 13-part lessons.
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => onNavigate('curriculum')}>
              <span>Browse all domains</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            {CURRICULUM_DOMAINS.map((domain) => {
              const publishedCount = domain.modules
                .flatMap((m) => m.topics)
                .filter((t) => t.status === 'published').length;
              return (
                <button
                  key={domain.id}
                  type="button"
                  onClick={() => onNavigate('curriculum')}
                  className="pressable group flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] py-3 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {domain.title}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-muted)] line-clamp-2">
                      {domain.summary}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="font-mono-tabular text-[11px] text-[var(--text-secondary)]">
                      {publishedCount > 0 ? `${publishedCount} live` : 'Syllabus'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Interactive labs & case studies */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-10 border-t border-[var(--border-subtle)] pt-10">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                Interactive labs
              </h2>
              <Button variant="ghost" size="sm" onClick={() => onNavigate('labs')}>
                View all
              </Button>
            </div>
            <div className="flex flex-col divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
              {LAB_CATALOG.map((lab) => (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => onOpenLab(lab.id)}
                  className="pressable flex items-center justify-between gap-3 py-3 text-left cursor-pointer hover-surface px-2 -mx-2 rounded-[var(--radius-sm)]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <FlaskConical className="h-3.5 w-3.5 shrink-0 text-[var(--accent-secondary)]" />
                      <span className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                        {lab.title}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)] line-clamp-1">
                      {lab.summary}
                    </p>
                  </div>
                  <Badge tone="neutral" className="capitalize">{lab.difficulty}</Badge>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                Playground topology cases
              </h2>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={onOpenEngineeringLibrary}>
                  Open case library
                </Button>
                <Button variant="ghost" size="sm" onClick={() => onNavigate('playground')}>
                  Open playground
                </Button>
              </div>
            </div>
            <div className="flex flex-col divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
              {CASE_STUDIES.map((cs) => (
                <button
                  key={cs.id}
                  type="button"
                  onClick={() => onOpenCaseStudy(cs.presetId)}
                  className="pressable flex items-center justify-between gap-3 py-3 text-left cursor-pointer hover-surface px-2 -mx-2 rounded-[var(--radius-sm)]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <LayoutGrid className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                      <span className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                        {cs.title}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)] line-clamp-1">
                      {cs.scaleTargets.dau} DAU · {cs.scaleTargets.peakRps} peak · {cs.scaleTargets.sla} SLA
                    </p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Paths + Study Assistant + Interviews */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[var(--border-subtle)] pt-10">
          <div className="flex flex-col gap-2">
            <BookOpen className="h-4 w-4 text-[var(--accent)]" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {LEARNING_PATHS.length} structured paths
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Sequences tailored for CS foundations, backend APIs, databases, distributed systems, AI serving, and senior architecture.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Scale className="h-4 w-4 text-[var(--accent-secondary)]" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Interview preparation
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              One-question-at-a-time mock interviews with hints, follow-ups, and self-assessment rubrics linked back to verified lessons.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('interviews')}
              className="mt-1 self-start text-xs font-medium text-[var(--accent)] cursor-pointer hover:underline"
            >
              Start mock practice
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <MessageSquare className="h-4 w-4 text-[var(--status-ok)]" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Grounded study tutor
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Switch between Beginner, Technical, Interview, Architect, and Practice modes — strictly grounded in the local verified curriculum.
            </p>
            <button
              type="button"
              onClick={onOpenAssistant}
              className="mt-1 self-start text-xs font-medium text-[var(--accent)] cursor-pointer hover:underline"
            >
              Ask the tutor
            </button>
          </div>
        </section>

        {/* Honest footer */}
        <footer className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)]">
          <div className="flex items-center gap-2">
            <Cpu className="h-3.5 w-3.5" />
            <span>Design for Scale — local-first engineering education workbench</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => onNavigate('dashboard')} className="hover-text cursor-pointer">
              Dashboard
            </button>
            <button type="button" onClick={() => onNavigate('notes')} className="hover-text cursor-pointer">
              Notes
            </button>
            <button type="button" onClick={() => onNavigate('resources')} className="hover-text cursor-pointer">
              Resources
            </button>
            <button type="button" onClick={() => onNavigate('playground')} className="hover-text cursor-pointer">
              Playground
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
