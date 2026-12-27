import clsx from 'clsx';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FlaskConical,
  RotateCcw,
  Search,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { ALL_LESSONS } from '@/data/curriculum/lessons';
import { LEARNING_PATHS } from '@/data/curriculum/paths';
import type { LabId } from '@/data/curriculum/types';
import {
  loadAllStructuredMeta,
  STRUCTURED_COURSES,
  STRUCTURED_LESSON_IDS,
} from '@/data/lessons-v2';
import type { LessonV2Meta } from '@/domain/lesson-v2-schema';
import {
  ALL_ROADMAP_SECTIONS,
  ALL_ROADMAP_TOPICS,
  getTopicsForSection,
} from '@/data/roadmap';
import {
  INTERVIEW_LEVEL_TRACKS,
  MASTER_TRACKER_GROUPS,
  MASTERY_LEVELS,
  TECH_ECOSYSTEM,
} from '@/data/roadmap/sections-part3';
import type { RoadmapLevel, TopicProgressStatus } from '@/data/roadmap/types';
import { useLearning } from '@/state/learning-store';

const CybersecurityView = lazy(() =>
  import('./cybersecurity-view').then((m) => ({ default: m.CybersecurityView })),
);
const SreView = lazy(() =>
  import('./sre-view').then((m) => ({ default: m.SreView })),
);
const DataEngineeringView = lazy(() =>
  import('./data-engineering-view').then((m) => ({ default: m.DataEngineeringView })),
);
const SearchIrView = lazy(() =>
  import('./search-ir-view').then((m) => ({ default: m.SearchIrView })),
);
const AiMlView = lazy(() =>
  import('./ai-ml-view').then((m) => ({ default: m.AiMlView })),
);
const TestingView = lazy(() =>
  import('./testing-view').then((m) => ({ default: m.TestingView })),
);
const EnterpriseArchView = lazy(() =>
  import('./enterprise-arch-view').then((m) => ({ default: m.EnterpriseArchView })),
);
const SystemDesignView = lazy(() =>
  import('./system-design-view').then((m) => ({ default: m.SystemDesignView })),
);
const RealWorldProjectsView = lazy(() =>
  import('./real-world-projects-view').then((m) => ({ default: m.RealWorldProjectsView })),
);
const AdvancedExpansionView = lazy(() =>
  import('./advanced-expansion-view').then((m) => ({ default: m.AdvancedExpansionView })),
);

type SubTab = 'roadmap' | 'tracker' | 'courses' | 'cybersecurity' | 'sre' | 'data-eng' | 'search-geo' | 'ai-ml' | 'testing' | 'enterprise-arch' | 'system-design' | 'real-world-projects' | 'advanced-expansion' | 'lessons' | 'guides';

export function CurriculumView({
  onOpenLesson,
  onOpenLab,
  onOpenTopic,
  onOpenCases,
  onOpenStudio,
  onOpenPractices,
  onOpenCollaboration,
  onOpenSreOps,
  onOpenDataPlatform,
  onOpenAiEngineering,
  onOpenCloudNative,
  onOpenSecurityEngineering,
  onOpenNetworkingEngineering,
  onOpenOperatingSystems,
  onOpenDatabaseEngineering,
  onOpenLanguageEngineering,
  onOpenAlgorithmEngineering,
  onOpenHardwareEngineering,
  onOpenDistributedEngineering,
  onOpenTestingEngineering,
  onOpenSoftwareArchitecture,
  onOpenMobileEngineering,
  onOpenFrontendEngineering,
  onOpenBackendEngineering,
  onOpenMathematicsEngineering,
  onOpenEmbeddedEngineering,
  onOpenGameEngineering,
  onOpenRoboticsEngineering,
  onOpenTestingLabs,
  onOpenCyberLabs,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: LabId) => void;
  onOpenTopic?: (topicId: string) => void;
  onOpenCases?: () => void;
  onOpenStudio?: () => void;
  onOpenPractices?: () => void;
  onOpenCollaboration?: () => void;
  onOpenSreOps?: () => void;
  onOpenDataPlatform?: () => void;
  onOpenAiEngineering?: () => void;
  onOpenCloudNative?: () => void;
  onOpenSecurityEngineering?: () => void;
  onOpenNetworkingEngineering?: () => void;
  onOpenOperatingSystems?: () => void;
  onOpenDatabaseEngineering?: () => void;
  onOpenLanguageEngineering?: () => void;
  onOpenAlgorithmEngineering?: () => void;
  onOpenHardwareEngineering?: () => void;
  onOpenDistributedEngineering?: () => void;
  onOpenTestingEngineering?: () => void;
  onOpenSoftwareArchitecture?: () => void;
  onOpenMobileEngineering?: () => void;
  onOpenFrontendEngineering?: () => void;
  onOpenBackendEngineering?: () => void;
  onOpenMathematicsEngineering?: () => void;
  onOpenEmbeddedEngineering?: () => void;
  onOpenGameEngineering?: () => void;
  onOpenRoboticsEngineering?: () => void;
  onOpenTestingLabs?: () => void;
  onOpenCyberLabs?: () => void;
}) {
  const {
    progress,
    topicStatuses,
    topicBookmarks,
    difficultTopics,
    masterChecklist,
    activePathId,
    setActivePath,
    setTopicStatus,
    toggleMasterItem,
    resetMasterTracker,
  } = useLearning();

  const [tab, setTab] = useState<SubTab>('roadmap');
  const [structuredMeta, setStructuredMeta] = useState<LessonV2Meta[]>([]);

  useEffect(() => {
    if (tab !== 'courses' || structuredMeta.length > 0) return;
    loadAllStructuredMeta().then(setStructuredMeta);
  }, [tab, structuredMeta.length]);
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<'all' | RoadmapLevel>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | TopicProgressStatus | 'bookmarked' | 'difficult'>('all');
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set([1, 2, 7, 9, 14, 15]));

  const totalTopics = ALL_ROADMAP_TOPICS.length;
  const completedTopics = useMemo(
    () => ALL_ROADMAP_TOPICS.filter((t) => topicStatuses[t.id] === 'completed').length,
    [topicStatuses],
  );
  const overallPct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const totalMasterItems = MASTER_TRACKER_GROUPS.reduce((s, g) => s + g.items.length, 0);
  const masterPct = totalMasterItems > 0 ? Math.round((masterChecklist.length / totalMasterItems) * 100) : 0;

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_ROADMAP_SECTIONS.map((section) => {
      const topics = getTopicsForSection(section.number).filter((topic) => {
        if (difficulty !== 'all' && topic.difficulty !== difficulty) return false;
        const st = topicStatuses[topic.id] ?? 'not_started';
        if (statusFilter === 'bookmarked' && !topicBookmarks.includes(topic.id)) return false;
        if (statusFilter === 'difficult' && !difficultTopics.includes(topic.id)) return false;
        if (
          statusFilter !== 'all' &&
          statusFilter !== 'bookmarked' &&
          statusFilter !== 'difficult' &&
          st !== statusFilter
        ) {
          return false;
        }
        if (
          q &&
          !`${section.title} ${topic.subsectionTitle} ${topic.title}`
            .toLowerCase()
            .includes(q)
        ) {
          return false;
        }
        return true;
      });
      return { section, topics };
    }).filter((entry) => entry.topics.length > 0);
  }, [difficulty, difficultTopics, query, statusFilter, topicBookmarks, topicStatuses]);

  const toggleExpand = (num: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(num)) next.delete(num);
      else next.add(num);
      return next;
    });
  };

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-6 p-4 md:p-6">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
              System Design & Engineering Roadmap
            </h1>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)] max-w-[70ch]">
              All 27 roadmap sections ({totalTopics} individual topics preserved verbatim), 47-item master progress tracker, {STRUCTURED_LESSON_IDS.length} structured Step 04 lessons, {ALL_LESSONS.length} legacy 13-part deep lessons, and role priority guides.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Badge tone="accent" className="font-mono-tabular">
              Roadmap {completedTopics}/{totalTopics} ({overallPct}%)
            </Badge>
            <Badge tone="ok" className="font-mono-tabular">
              Checklist {masterChecklist.length}/{totalMasterItems} ({masterPct}%)
            </Badge>
            {onOpenCases ? (
              <Button variant="secondary" size="sm" onClick={onOpenCases}>
                Open case studies
              </Button>
            ) : null}
            {onOpenStudio ? (
              <Button variant="secondary" size="sm" onClick={onOpenStudio}>
                Open Project Studio
              </Button>
            ) : null}
            {onOpenPractices ? (
              <Button variant="secondary" size="sm" onClick={onOpenPractices}>
                Open professional practices
              </Button>
            ) : null}
            {onOpenCollaboration ? (
              <Button variant="secondary" size="sm" onClick={onOpenCollaboration}>
                Open collaborative learning
              </Button>
            ) : null}
          </div>
        </header>

        {/* Sub-tab navigation */}
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Curriculum sections">
          {([
            ['roadmap', `Full Roadmap (27 Sections · ${totalTopics} Topics)`],
            ['courses', `Structured Courses (${STRUCTURED_LESSON_IDS.length} Live)`],
            ['cybersecurity', 'Cybersecurity (20 Courses)'],
            ['sre', 'SRE (20 Courses)'],
            ['data-eng', 'Data Eng (20 Courses)'],
            ['search-geo', 'Search & Geo (22 Courses)'],
            ['ai-ml', 'AI & ML (35 Courses)'],
            ['testing', 'Testing & QE (36 Courses)'],
            ['enterprise-arch', 'Enterprise Arch (36 Courses)'],
            ['system-design', 'Sys Design (36 Courses)'],
            ['real-world-projects', 'Projects & Portfolio (24)'],
            ['advanced-expansion', 'Advanced & Research (Step 25)'],
            ['tracker', `Master Tracker (${masterChecklist.length}/${totalMasterItems})`],
            ['lessons', `Deep Lessons (${ALL_LESSONS.length} Live)`],
            ['guides', 'Tech Ecosystem & Level Guides'],
          ] as Array<[SubTab, string]>).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={clsx(
                'pressable h-8 rounded-[var(--radius-sm)] border px-3 text-xs font-medium cursor-pointer',
                tab === id
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover-border',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* TAB 1: Full 27-Section Interactive Roadmap */}
        {tab === 'roadmap' ? (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col md:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
                <Input
                  aria-label="Search roadmap topics"
                  placeholder="Search all 27 sections & topics (e.g. MVCC, Raft, H3, OAuth, Kafka)…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-8"
                />
              </div>

              <select
                aria-label="Filter by difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'all' | RoadmapLevel)}
                className="h-9 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)]"
              >
                <option value="all">All levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="expert">Expert</option>
              </select>

              <select
                aria-label="Filter by progress status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as 'all' | TopicProgressStatus | 'bookmarked' | 'difficult',
                  )
                }
                className="h-9 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)]"
              >
                <option value="all">All statuses</option>
                <option value="not_started">Not started</option>
                <option value="in_progress">In progress</option>
                <option value="completed">Completed</option>
                <option value="bookmarked">Bookmarked</option>
                <option value="difficult">Marked difficult</option>
              </select>

              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  setExpanded(
                    expanded.size === ALL_ROADMAP_SECTIONS.length
                      ? new Set()
                      : new Set(ALL_ROADMAP_SECTIONS.map((s) => s.number)),
                  )
                }
              >
                {expanded.size === ALL_ROADMAP_SECTIONS.length ? 'Collapse all' : 'Expand all'}
              </Button>
            </div>

            {filteredSections.length === 0 ? (
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
                No topics match those filters.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {filteredSections.map(({ section, topics }) => {
                  const allInSec = getTopicsForSection(section.number);
                  const doneInSec = allInSec.filter((t) => topicStatuses[t.id] === 'completed').length;
                  const pct = allInSec.length > 0 ? Math.round((doneInSec / allInSec.length) * 100) : 0;
                  const isOpen = query.trim().length > 0 || expanded.has(section.number);

                  return (
                    <section
                      key={section.id}
                      className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => toggleExpand(section.number)}
                        className="pressable flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer hover-surface"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {isOpen ? (
                            <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                          ) : (
                            <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                          )}
                          <span className="font-mono-tabular text-xs font-medium text-[var(--accent)] shrink-0">
                            {String(section.number).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                              {section.title}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)] truncate">
                              {section.part} · ~{section.estimatedHours}h
                              {section.prerequisites.length > 0
                                ? ` · Prereq: ${section.prerequisites.join(', ')}`
                                : ''}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <Badge tone="neutral" className="hidden sm:inline-flex capitalize">
                            {section.difficulty}
                          </Badge>
                          <span className="font-mono-tabular text-xs text-[var(--text-secondary)]">
                            {doneInSec}/{allInSec.length} ({pct}%)
                          </span>
                        </div>
                      </button>

                      {isOpen ? (
                        <div className="border-t border-[var(--border-subtle)] px-4 py-3 flex flex-col gap-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs text-[var(--text-secondary)] max-w-[70ch]">
                              {section.summary}
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {section.relatedLessonIds?.[0] ? (
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  className="h-7 text-[11px]"
                                  onClick={() => onOpenLesson(section.relatedLessonIds![0])}
                                >
                                  <BookOpen className="h-3 w-3 text-[var(--accent)]" />
                                  <span>Deep lesson</span>
                                </Button>
                              ) : null}
                              {section.relatedLabIds?.[0] ? (
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  className="h-7 text-[11px]"
                                  onClick={() => onOpenLab(section.relatedLabIds![0])}
                                >
                                  <FlaskConical className="h-3 w-3 text-[var(--accent-secondary)]" />
                                  <span>Lab</span>
                                </Button>
                              ) : null}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {topics.map((topic) => {
                              const st = topicStatuses[topic.id] ?? 'not_started';
                              const bookmarked = topicBookmarks.includes(topic.id);
                              const difficult = difficultTopics.includes(topic.id);
                              return (
                                <div
                                  key={topic.id}
                                  className={clsx(
                                    'inline-flex items-center gap-1 rounded-[var(--radius-sm)] border px-2 py-1 text-xs',
                                    st === 'completed'
                                      ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-soft)] text-[var(--text-primary)]'
                                      : st === 'in_progress'
                                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]',
                                  )}
                                >
                                  <button
                                    type="button"
                                    aria-label={`Toggle completion for ${topic.title}`}
                                    onClick={() =>
                                      setTopicStatus(
                                        topic.id,
                                        st === 'completed' ? 'not_started' : 'completed',
                                      )
                                    }
                                    className="cursor-pointer shrink-0"
                                  >
                                    <CheckCircle2
                                      className={clsx(
                                        'h-3.5 w-3.5',
                                        st === 'completed'
                                          ? 'text-[var(--status-ok)]'
                                          : 'text-[var(--text-muted)] opacity-45',
                                      )}
                                    />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onOpenTopic
                                        ? onOpenTopic(topic.id)
                                        : topic.lessonId && onOpenLesson(topic.lessonId)
                                    }
                                    className="cursor-pointer hover-text text-left"
                                  >
                                    {topic.title}
                                  </button>
                                  {bookmarked ? (
                                    <Bookmark className="h-3 w-3 fill-current text-[var(--accent)] shrink-0" />
                                  ) : null}
                                  {difficult ? (
                                    <AlertCircle className="h-3 w-3 text-[var(--status-warn)] shrink-0" />
                                  ) : null}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : null}
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        ) : null}

        {/* TAB: Structured Step 04 Courses (16-section lessons) */}
        {tab === 'courses' ? (
          <div className="flex flex-col gap-4">
            <p className="text-xs leading-relaxed text-[var(--text-secondary)] max-w-[72ch]">
              {STRUCTURED_COURSES.length} published courses with {STRUCTURED_LESSON_IDS.length} structured lessons, diagrams, exercises, and knowledge checks. Code examples marked verified were executed. The remaining {160 - STRUCTURED_LESSON_IDS.length} approved Step 03 case-study lessons stay unpublished.
            </p>
            {onOpenCloudNative ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <p className="max-w-[72ch] text-[var(--text-secondary)]">
                  Cloud, container, Kubernetes, and infrastructure lessons stay here. Open the cloud-native labs for Docker, cluster, Terraform, GitOps, FinOps, and recovery simulations.
                </p>
                <Button size="sm" variant="primary" onClick={onOpenCloudNative}>
                  Open cloud native engineering
                </Button>
              </div>
            ) : null}
            {onOpenNetworkingEngineering ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <p className="max-w-[72ch] text-[var(--text-secondary)]">
                  Networking lessons stay in CRS-16 and CRS-17. Open the networking labs for subnetting, switching, routing, TCP, DNS, TLS, and troubleshooting simulations.
                </p>
                <Button size="sm" variant="primary" onClick={onOpenNetworkingEngineering}>
                  Open networking engineering
                </Button>
              </div>
            ) : null}
            {onOpenOperatingSystems ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <p className="max-w-[72ch] text-[var(--text-secondary)]">
                  Operating system lessons stay in CRS-01, CRS-02, CRS-08, and CRS-09. Open the operating systems labs for processes, scheduling, memory, concurrency, files, and Linux diagnosis.
                </p>
                <Button size="sm" variant="primary" onClick={onOpenOperatingSystems}>
                  Open operating systems engineering
                </Button>
              </div>
            ) : null}
            {onOpenDatabaseEngineering ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <p className="max-w-[72ch] text-[var(--text-secondary)]">
                  Database lessons stay in CRS-13, CRS-14, and CRS-15. Open the database labs for SQL, storage, indexes, plans, transactions, pooling, replication, and sharding simulations.
                </p>
                <Button size="sm" variant="primary" onClick={onOpenDatabaseEngineering}>
                  Open database engineering
                </Button>
              </div>
            ) : null}
            {onOpenLanguageEngineering ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <p className="max-w-[72ch] text-[var(--text-secondary)]">
                  Language lessons stay in CRS-01, CRS-03, and CRS-10. Open the language labs for lexing, parsing, interpretation, bytecode, types, memory, and optimization.
                </p>
                <Button size="sm" variant="primary" onClick={onOpenLanguageEngineering}>
                  Open language engineering
                </Button>
              </div>
            ) : null}
            {onOpenAlgorithmEngineering ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <p className="max-w-[72ch] text-[var(--text-secondary)]">
                  Algorithm lessons stay in CRS-04 through CRS-07. Open the algorithm labs for complexity, sorting, structures, dynamic programming, graphs, strings, and randomized traces.
                </p>
                <Button size="sm" variant="primary" onClick={onOpenAlgorithmEngineering}>
                  Open algorithm engineering
                </Button>
              </div>
            ) : null}
            {onOpenHardwareEngineering ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <p className="max-w-[72ch] text-[var(--text-secondary)]">
                  Hardware lessons stay in CRS-01, CRS-02, and CRS-04. Open the computer architecture labs for logic, numbers, CPU execution, pipelines, caches, coherence, I/O, GPUs, and performance formulas.
                </p>
                <Button size="sm" variant="primary" onClick={onOpenHardwareEngineering}>
                  Open computer architecture
                </Button>
              </div>
            ) : null}
            {onOpenDistributedEngineering ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <p className="max-w-[72ch] text-[var(--text-secondary)]">
                  Distributed lessons stay in CRS-21 and CRS-22. Open the distributed systems labs for clusters, clocks, CAP, Raft, Paxos, replication, hashing, transactions, locks, CRDTs, failures, and fan-out.
                </p>
                <Button size="sm" variant="primary" onClick={onOpenDistributedEngineering}>
                  Open distributed systems
                </Button>
              </div>
            ) : null}
            {onOpenTestingEngineering ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <p className="max-w-[72ch] text-[var(--text-secondary)]">
                  Testing lessons stay in LES-018, LES-053, and the Step 19 catalogue. Open the testing engineering route for test design, unit, API, coverage, mutation, flake, load, distributed failure, accessibility, and strategy laboratories.
                </p>
                <Button size="sm" variant="primary" onClick={onOpenTestingEngineering}>
                  Open software testing engineering
                </Button>
              </div>
            ) : null}
            {onOpenSoftwareArchitecture ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <p className="max-w-[72ch] text-[var(--text-secondary)]">
                  Architecture lessons stay in CRS-10, CRS-11, CRS-24, and CRS-36. Open the software architecture route for SOLID, patterns, UML, dependencies, Clean Architecture, DDD, CQRS, refactoring, and ADR laboratories.
                </p>
                <Button size="sm" variant="primary" onClick={onOpenSoftwareArchitecture}>
                  Open software architecture
                </Button>
              </div>
            ) : null}
            {onOpenMobileEngineering ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <p className="max-w-[72ch] text-[var(--text-secondary)]">
                  Networking, API, security, and testing lessons stay in the published courses. Open the mobile engineering route for lifecycle, iOS, Android, cross-platform, offline-first, and release laboratories.
                </p>
                <Button size="sm" variant="primary" onClick={onOpenMobileEngineering}>
                  Open mobile engineering
                </Button>
              </div>
            ) : null}
            {onOpenFrontendEngineering ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <p className="max-w-[72ch] text-[var(--text-secondary)]">
                  Browser lessons stay in LES-076, LES-077, and LES-078. Open the frontend engineering route for HTML, CSS, runtime, rendering, networking, frameworks, performance, accessibility, security, and production laboratories.
                </p>
                <Button size="sm" variant="primary" onClick={onOpenFrontendEngineering}>
                  Open frontend engineering
                </Button>
              </div>
            ) : null}
            {onOpenBackendEngineering ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <p className="max-w-[72ch] text-[var(--text-secondary)]">
                  Backend lessons stay in LES-079 through LES-086. Open the backend engineering route for runtime, HTTP internals, API contracts, data access, authentication, jobs, reliability, tenancy, and production laboratories.
                </p>
                <Button size="sm" variant="primary" onClick={onOpenBackendEngineering}>
                  Open backend engineering
                </Button>
              </div>
            ) : null}
            {onOpenMathematicsEngineering ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <p className="max-w-[72ch] text-[var(--text-secondary)]">
                  Discrete mathematics stays in LES-019 through LES-025. Open the mathematics route for proofs, counting, graphs, number theory, linear algebra, automata, complexity, information theory, cryptography mathematics, optimization, numerics, statistics, and formal methods.
                </p>
                <Button size="sm" variant="primary" onClick={onOpenMathematicsEngineering}>
                  Open mathematics
                </Button>
              </div>
            ) : null}
            {onOpenEmbeddedEngineering ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <p className="max-w-[72ch] text-[var(--text-secondary)]">
                  Hardware, programming, operating system, networking, and security lessons stay published. Open the embedded route for microcontrollers, firmware, buses, real-time scheduling, IoT, and device security laboratories.
                </p>
                <Button size="sm" variant="primary" onClick={onOpenEmbeddedEngineering}>
                  Open embedded engineering
                </Button>
              </div>
            ) : null}
            {onOpenGameEngineering ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <p className="max-w-[72ch] text-[var(--text-secondary)]">
                  Hardware, algorithms, operating system, networking, backend, and security lessons stay published. Open the game route for loops, engines, graphics, physics, game AI, multiplayer, and live operations laboratories.
                </p>
                <Button size="sm" variant="primary" onClick={onOpenGameEngineering}>
                  Open game engineering
                </Button>
              </div>
            ) : null}
            {onOpenRoboticsEngineering ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
                <p className="max-w-[72ch] text-[var(--text-secondary)]">
                  Mathematics, embedded, operating system, networking, algorithm, and AI lessons stay published. Open the robotics route for kinematics, sensing, control, ROS 2 concepts, localization, planning, and safety laboratories.
                </p>
                <Button size="sm" variant="primary" onClick={onOpenRoboticsEngineering}>
                  Open robotics engineering
                </Button>
              </div>
            ) : null}
            <div className="flex flex-wrap items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
              <span className="font-semibold text-[var(--text-primary)]">
                Foundation Progress:
              </span>
              <span className="font-mono-tabular text-[var(--accent)]">
                {STRUCTURED_LESSON_IDS.filter((id) => progress[id]?.completed).length}/{STRUCTURED_LESSON_IDS.length} lessons completed
              </span>
              <div className="h-2 w-40 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-200"
                  style={{
                    width: `${Math.round((STRUCTURED_LESSON_IDS.filter((id) => progress[id]?.completed).length / Math.max(1, STRUCTURED_LESSON_IDS.length)) * 100)}%`,
                  }}
                />
              </div>
            </div>
            {STRUCTURED_COURSES.map((course) => {
              const items = structuredMeta.filter((m) => m.courseId === course.courseId);
              const doneInCourse = course.lessonIds.filter((id) => progress[id]?.completed).length;
              return (
                <section
                  key={course.courseId}
                  className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
                >
                  <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="accent" className="font-mono-tabular">{course.courseId}</Badge>
                        <h2 className="text-sm font-semibold text-[var(--text-primary)]">{course.title}</h2>
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">{course.summary}</p>
                    </div>
                    <Badge tone={doneInCourse === course.lessonIds.length ? 'ok' : 'neutral'} className="font-mono-tabular">
                      {course.difficulty} · {doneInCourse}/{course.lessonIds.length} done
                    </Badge>
                  </div>
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {(items.length > 0 ? items : course.lessonIds.map((id) => ({ id, title: 'Loading…', summary: '', difficulty: course.difficulty, estimatedMinutes: 0, prerequisites: [] as string[], codeVerifiedCount: 0, diagramCount: 0, quizCount: 0 }))).map((l) => {
                      const done = progress[l.id]?.completed;
                      return (
                        <div key={l.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <CheckCircle2 className={clsx('h-4 w-4 shrink-0', done ? 'text-[var(--status-ok)]' : 'text-[var(--text-muted)] opacity-40')} />
                              <span className="font-mono-tabular text-[11px] text-[var(--accent)]">{l.id}</span>
                              <span className="text-sm font-medium text-[var(--text-primary)]">{l.title}</span>
                              {l.estimatedMinutes > 0 ? (
                                <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">{l.estimatedMinutes}m</span>
                              ) : null}
                            </div>
                            {l.summary ? (
                              <p className="mt-1 pl-6 text-xs text-[var(--text-secondary)]">{l.summary}</p>
                            ) : null}
                            {l.estimatedMinutes > 0 ? (
                              <div className="mt-1.5 pl-6 flex flex-wrap gap-2 text-[10.5px] text-[var(--text-muted)] font-mono-tabular">
                                <span>{l.codeVerifiedCount} verified code</span>
                                <span>· {l.diagramCount} diagrams</span>
                                <span>· {l.quizCount} quiz Qs</span>
                                {l.prerequisites.length > 0 ? <span>· prereq: {l.prerequisites.join(', ')}</span> : null}
                              </div>
                            ) : null}
                          </div>
                          <Button variant="primary" size="sm" onClick={() => onOpenLesson(l.id)} className="shrink-0 self-start sm:self-center">
                            <span>{done ? 'Review' : 'Read'}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        ) : null}

        {/* TAB 2: Exact 8-Group / 47-Item Master Progress Tracker */}
        {tab === 'tracker' ? (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div>
                <div className="font-mono-tabular text-2xl font-semibold text-[var(--text-primary)]">
                  {masterPct}%
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {masterChecklist.length} of {totalMasterItems} master roadmap topics completed
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-2 w-40 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent-secondary)] transition-[width] duration-200"
                    style={{ width: `${masterPct}%` }}
                  />
                </div>
                <Button variant="secondary" size="sm" onClick={resetMasterTracker}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset progress</span>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MASTER_TRACKER_GROUPS.map((group) => {
                const doneCount = group.items.filter((i) => masterChecklist.includes(i.id)).length;
                return (
                  <section
                    key={group.id}
                    className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                      <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                        {group.number}. {group.title}
                      </h2>
                      <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
                        {doneCount}/{group.items.length} completed
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-col gap-1.5">
                      {group.items.map((item) => {
                        const checked = masterChecklist.includes(item.id);
                        return (
                          <label
                            key={item.id}
                            className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-xs cursor-pointer hover-surface"
                          >
                            <span className="flex items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleMasterItem(item.id)}
                                className="h-4 w-4 accent-[var(--accent-secondary)] cursor-pointer"
                              />
                              <span
                                className={clsx(
                                  checked
                                    ? 'text-[var(--text-muted)] line-through'
                                    : 'text-[var(--text-primary)]',
                                )}
                              >
                                {item.label}
                              </span>
                            </span>
                            <span className="font-mono-tabular text-[10px] text-[var(--text-muted)]">
                              §{item.sectionNumbers.join(',')}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* TAB 3: Full 13-Part Authored Lessons */}
        {tab === 'lessons' ? (
          <div className="flex flex-col gap-5">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {LEARNING_PATHS.map((path) => {
                const active = path.id === activePathId;
                return (
                  <button
                    key={path.id}
                    type="button"
                    onClick={() => setActivePath(path.id)}
                    className={clsx(
                      'pressable flex w-[220px] shrink-0 flex-col gap-1 rounded-[var(--radius-md)] border p-3 text-left cursor-pointer',
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover-border',
                    )}
                  >
                    <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {path.title}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)] line-clamp-2">
                      {path.summary}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col divide-y divide-[var(--border-subtle)] rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
              {ALL_LESSONS.map((lesson) => {
                const done = progress[lesson.id]?.completed;
                return (
                  <div key={lesson.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 text-[var(--status-ok)] shrink-0" />
                        ) : (
                          <BookOpen className="h-4 w-4 text-[var(--accent)] shrink-0" />
                        )}
                        <span className="text-sm font-medium text-[var(--text-primary)]">
                          {lesson.title}
                        </span>
                        <Badge tone="neutral" className="capitalize">{lesson.difficulty}</Badge>
                        <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                          {lesson.estimatedMinutes}m
                        </span>
                      </div>
                      <p className="mt-1 pl-6 text-xs text-[var(--text-secondary)]">
                        {lesson.summary}
                      </p>
                    </div>
                    <Button variant="primary" size="sm" onClick={() => onOpenLesson(lesson.id)} className="shrink-0 self-start sm:self-center">
                      <span>{done ? 'Review' : 'Read'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* TAB 4: Technology Ecosystem, 3-Level Mastery & Role Tracks */}
        {tab === 'guides' ? (
          <div className="flex flex-col gap-8">
            <section className="flex flex-col gap-3">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                How deeply to learn each topic (3-level mastery)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {MASTERY_LEVELS.map((m) => (
                  <div key={m.level} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                    <div className="text-sm font-semibold text-[var(--text-primary)]">{m.label}</div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{m.description}</p>
                    <p className="mt-2 font-mono-tabular text-[11px] text-[var(--accent)]">
                      e.g. {m.example}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Priorities by interview level
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {INTERVIEW_LEVEL_TRACKS.map((track) => (
                  <div key={track.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                    <Badge tone="accent">{track.tier}</Badge>
                    <h3 className="mt-2 text-sm font-semibold text-[var(--text-primary)]">{track.roleTitle}</h3>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {track.focus.map((item) => (
                        <span
                          key={item}
                          className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Modern technology ecosystem reference
              </h2>
              <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]">
                      <th className="py-2.5 px-4 font-medium w-[180px]">Area</th>
                      <th className="py-2.5 px-4 font-medium">Technologies</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {TECH_ECOSYSTEM.map((row) => (
                      <tr key={row.area}>
                        <td className="py-2.5 px-4 font-medium text-[var(--text-primary)]">{row.area}</td>
                        <td className="py-2.5 px-4 font-mono-tabular text-[var(--text-secondary)]">
                          {row.technologies.join(' · ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        ) : null}

        {tab === 'cybersecurity' ? (
          <Suspense fallback={<div className="p-4 text-xs text-[var(--text-muted)]">Loading cybersecurity programme...</div>}>
            <CybersecurityView
              onOpenLesson={onOpenLesson}
              onOpenCyberLabs={onOpenCyberLabs ?? (() => onOpenLab('supply-chain-dora'))}
              onOpenSecurityEngineering={onOpenSecurityEngineering}
            />
          </Suspense>
        ) : null}

        {tab === 'sre' ? (
          <Suspense fallback={<div className="p-4 text-xs text-[var(--text-muted)]">Loading SRE programme...</div>}>
            <SreView
              onOpenLesson={onOpenLesson}
              onOpenSreLabs={() => onOpenLab('capacity-tail-lab')}
              onOpenSreOps={onOpenSreOps}
            />
          </Suspense>
        ) : null}

        {tab === 'data-eng' ? (
          <Suspense fallback={<div className="p-4 text-xs text-[var(--text-muted)]">Loading data engineering programme...</div>}>
            <DataEngineeringView
              onOpenLesson={onOpenLesson}
              onOpenDeLabs={() => onOpenLab('storage-sharding-lab')}
              onOpenDataPlatform={onOpenDataPlatform}
            />
          </Suspense>
        ) : null}

        {tab === 'search-geo' ? (
          <Suspense fallback={<div className="p-4 text-xs text-[var(--text-muted)]">Loading search and geospatial programme...</div>}>
            <SearchIrView
              onOpenLesson={onOpenLesson}
              onOpenSearchLabs={() => onOpenLab('storage-sharding-lab')}
            />
          </Suspense>
        ) : null}

        {tab === 'ai-ml' ? (
          <Suspense fallback={<div className="p-4 text-xs text-[var(--text-muted)]">Loading AI and ML programme...</div>}>
            <AiMlView
              onOpenLesson={onOpenLesson}
              onOpenAiLabs={() => onOpenLab('capacity-tail-lab')}
              onOpenAiEngineering={onOpenAiEngineering}
            />
          </Suspense>
        ) : null}

        {tab === 'testing' ? (
          <Suspense fallback={<div className="p-4 text-xs text-[var(--text-muted)]">Loading software testing programme...</div>}>
            <TestingView
              onOpenLesson={onOpenLesson}
              onOpenTestingLabs={() => (onOpenTestingLabs ? onOpenTestingLabs() : onOpenLab('git-history-cicd'))}
            />
          </Suspense>
        ) : null}

        {tab === 'enterprise-arch' ? (
          <Suspense fallback={<div className="p-4 text-xs text-[var(--text-muted)]">Loading enterprise architecture programme...</div>}>
            <EnterpriseArchView
              onOpenLesson={onOpenLesson}
              onOpenEaLabs={() => onOpenLab('storage-sharding-lab')}
            />
          </Suspense>
        ) : null}

        {tab === 'system-design' ? (
          <Suspense fallback={<div className="p-4 text-xs text-[var(--text-muted)]">Loading system design mastery programme...</div>}>
            <SystemDesignView
              onOpenLesson={onOpenLesson}
              onOpenSdLabs={() => onOpenLab('capacity-tail-lab')}
            />
          </Suspense>
        ) : null}

        {tab === 'real-world-projects' ? (
          <Suspense fallback={<div className="p-4 text-xs text-[var(--text-muted)]">Loading real-world projects & portfolio hub...</div>}>
            <RealWorldProjectsView onOpenLesson={onOpenLesson} />
          </Suspense>
        ) : null}

        {tab === 'advanced-expansion' ? (
          <Suspense fallback={<div className="p-4 text-xs text-[var(--text-muted)]">Loading advanced specializations &amp; research lab...</div>}>
            <AdvancedExpansionView onOpenLesson={onOpenLesson} />
          </Suspense>
        ) : null}
      </div>
    </div>
  );
}
