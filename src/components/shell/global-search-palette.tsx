import { Command } from 'cmdk';
import {
  BookOpen,
  FlaskConical,
  GitBranch,
  Home,
  LayoutDashboard,
  Moon,
  NotebookPen,
  Scale,
  Search,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTheme } from '@/components/theme-provider';
import type { LabId } from '@/data/curriculum/types';
import { searchPlatform } from '@/domain/search';

export type PlatformRoute =
  | 'home'
  | 'dashboard'
  | 'practice'
  | 'cases'
  | 'case'
  | 'studio'
  | 'studio-project'
  | 'practices'
  | 'collaboration'
  | 'curriculum'
  | 'topic'
  | 'lesson'
  | 'labs'
  | 'playground'
  | 'sre'
  | 'data'
  | 'ai'
  | 'cloud'
  | 'security'
  | 'network'
  | 'os'
  | 'database'
  | 'language'
  | 'algorithms'
  | 'hardware'
  | 'distributed'
  | 'testingeng'
  | 'softarch'
  | 'mobile'
  | 'frontend'
  | 'backend'
  | 'math'
  | 'embedded'
  | 'game'
  | 'robotics'
  | 'interviews'
  | 'resources'
  | 'notes'
  | 'developers';

/**
 * Zero-animation keyboard global search & command launcher (⌘K / Ctrl+K).
 */
export function GlobalSearchPalette({
  open,
  onOpenChange,
  onNavigate,
  onOpenLesson,
  onOpenTopic,
  onOpenLab,
  onOpenTestingLabs,
  onOpenCaseStudy,
  onOpenEngineeringCase,
  onOpenStudioProject,
  onOpenPracticeTopic,
  onOpenCollaboration,
  onOpenAssistant,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate: (route: PlatformRoute) => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenTopic: (topicId: string) => void;
  onOpenLab: (labId: LabId) => void;
  onOpenTestingLabs?: () => void;
  onOpenCaseStudy: (presetId: string) => void;
  onOpenEngineeringCase: (caseId: string) => void;
  onOpenStudioProject: (projectId: string) => void;
  onOpenPracticeTopic: (topicId: string) => void;
  onOpenCollaboration: (tab?: string) => void;
  onOpenAssistant: () => void;
}) {
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onOpenChange]);

  const matches = useMemo(() => searchPlatform(query, 14), [query]);

  if (!open) return null;

  const run = (fn: () => void) => {
    fn();
    setQuery('');
    onOpenChange(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[var(--scrim)] px-3 pt-[12vh]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
    >
      <Command
        shouldFilter={false}
        className="w-full max-w-[580px] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-dialog)]"
        label="Global search"
      >
        <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] px-3.5">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
          <Command.Input
            autoFocus
            value={query}
            onValueChange={setQuery}
            placeholder="Search Redis, B-Tree, Raft, HTTP/3, lessons, labs, RFCs…"
            className="h-12 w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <kbd className="hidden sm:inline-flex rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono-tabular text-[11px] text-[var(--text-muted)]">
            Esc
          </kbd>
        </div>

        <Command.List className="max-h-[380px] overflow-y-auto overscroll-contain p-1.5">
          {query.trim().length >= 2 ? (
            matches.length === 0 ? (
              <div className="py-8 text-center text-sm text-[var(--text-muted)]">
                No matching lessons, labs, case studies, or resources.
              </div>
            ) : (
              <Command.Group
                heading={`Results (${matches.length})`}
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[var(--text-muted)]"
              >
                {matches.map((item) => (
                  <Command.Item
                    key={item.id}
                    value={item.id}
                    onSelect={() =>
                      run(() => {
                        if (item.kind === 'lesson' || item.kind === 'concept' || item.kind === 'glossary') onOpenLesson(item.targetId);
                        else if (item.kind === 'topic') onOpenTopic(item.targetId);
                        else if (item.kind === 'lab') {
                          if (item.id.startsWith('qalab:') && onOpenTestingLabs) onOpenTestingLabs();
                          else onOpenLab(item.targetId as LabId);
                        }
                        else if (item.kind === 'case-study') {
                          if (item.targetId.startsWith('ecs-')) onOpenEngineeringCase(item.targetId);
                          else if (item.targetId.startsWith('stu-')) onOpenStudioProject(item.targetId);
                          else if (item.targetId.startsWith('LES-')) onOpenLesson(item.targetId);
                          else if (item.targetId.startsWith('p-')) onNavigate('playground');
                          else onOpenCaseStudy(item.targetId);
                        } else if (item.kind === 'practice') onOpenPracticeTopic(item.targetId);
                        else if (item.kind === 'collaboration') onOpenCollaboration(item.targetId);
                        else if (item.kind === 'interview') onNavigate('interviews');
                        else onNavigate('resources');
                      })
                    }
                    className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-[var(--text-primary)] cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium">{item.title}</div>
                      <div className="truncate text-[11px] text-[var(--text-muted)]">{item.subtitle}</div>
                    </div>
                    <span className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 text-[10px] capitalize text-[var(--text-secondary)]">
                      {item.kind}
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>
            )
          ) : (
            <Command.Group
              heading="Jump to"
              className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[var(--text-muted)]"
            >
              <Command.Item onSelect={() => run(() => onNavigate('home'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <Home className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Home</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('dashboard'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <LayoutDashboard className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Learning dashboard</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('curriculum'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <BookOpen className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Curriculum explorer</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('practice'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <Scale className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Practice and review</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('cases'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <BookOpen className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Engineering case studies</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('practices'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <BookOpen className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Professional practices</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('labs'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Interactive visual labs</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('playground'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <GitBranch className="h-4 w-4 text-[var(--text-muted)]" />
                <span>System design playground</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('sre'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>SRE operations</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('data'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Data platform</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('ai'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>AI engineering</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('cloud'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Cloud native engineering</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('security'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Security engineering</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('network'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Networking engineering</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('os'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Operating systems engineering</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('database'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Database engineering</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('language'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Language and compiler engineering</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('algorithms'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Algorithm engineering</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('hardware'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Computer architecture</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('distributed'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Distributed systems engineering</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('testingeng'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Software testing engineering</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('softarch'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Software architecture</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('mobile'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Mobile engineering</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('frontend'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Frontend engineering</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('backend'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Backend engineering</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('math'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Mathematics and theoretical computer science</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('embedded'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Embedded systems engineering</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('game'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Game development engineering</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('robotics'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <FlaskConical className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Robotics engineering</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('notes'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <NotebookPen className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Notes &amp; bookmarks</span>
              </Command.Item>
              <Command.Item onSelect={() => run(() => onNavigate('developers'))} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <BookOpen className="h-4 w-4 text-[var(--text-muted)]" />
                <span>Developer platform</span>
              </Command.Item>
              <Command.Item onSelect={() => run(onOpenAssistant)} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                <Sparkles className="h-4 w-4 text-[var(--accent)]" />
                <span>Open study tutor</span>
              </Command.Item>
              <Command.Item onSelect={() => run(toggleTheme)} className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm cursor-pointer data-[selected=true]:bg-[var(--bg-elevated)]">
                {theme === 'dark' ? <Sun className="h-4 w-4 text-[var(--text-muted)]" /> : <Moon className="h-4 w-4 text-[var(--text-muted)]" />}
                <span>Switch to {theme === 'dark' ? 'light' : 'dark'} theme</span>
              </Command.Item>
            </Command.Group>
          )}
        </Command.List>
      </Command>
    </div>
  );
}
