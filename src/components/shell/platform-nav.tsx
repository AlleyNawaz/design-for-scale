import clsx from 'clsx';
import {
  BookOpen,
  ChevronDown,
  Code2,
  FlaskConical,
  GitBranch,
  Home,
  LayoutDashboard,
  Menu,
  Moon,
  Scale,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTheme } from '@/components/theme-provider';
import { Button } from '@/components/ui/button';
import { BrandMark } from './brand-mark';
import type { PlatformRoute } from './global-search-palette';

interface NavLinkItem {
  id: PlatformRoute;
  label: string;
  description?: string;
}

interface NavGroup {
  id: 'learn' | 'practice' | 'explore' | 'studio';
  label: string;
  items: NavLinkItem[];
  matches: PlatformRoute[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: 'learn',
    label: 'Learn',
    matches: ['dashboard', 'curriculum', 'lesson', 'topic', 'notes', 'resources'],
    items: [
      { id: 'dashboard', label: 'Dashboard', description: 'Continue learning & personal progress' },
      { id: 'curriculum', label: 'Curriculum', description: 'Domains, learning paths, and lessons' },
      { id: 'notes', label: 'Knowledge Workspace', description: 'Notes, flashcards, and bookmarks' },
      { id: 'resources', label: 'Resources', description: 'Curated references & documentation' },
    ],
  },
  {
    id: 'practice',
    label: 'Practice',
    matches: ['practice', 'interviews', 'practices'],
    items: [
      { id: 'practice', label: 'Practice Hub', description: 'Challenges, labs, and assessments' },
      { id: 'interviews', label: 'Interview Prep', description: 'Mock scenarios & rubrics' },
      { id: 'practices', label: 'Engineering Practices', description: 'Git, testing, reviews & delivery' },
    ],
  },
  {
    id: 'explore',
    label: 'Explore',
    matches: ['cases', 'case', 'labs', 'collaboration', 'developers'],
    items: [
      { id: 'cases', label: 'Case Studies', description: 'Real-world architecture investigations' },
      { id: 'labs', label: 'Interactive Labs', description: 'Hands-on system simulations' },
      { id: 'collaboration', label: 'Collaboration', description: 'Team reviews & shared workflows' },
      { id: 'developers', label: 'Developer Portal', description: 'OpenAPI, local API & webhooks' },
    ],
  },
  {
    id: 'studio',
    label: 'Studio',
    matches: ['playground', 'studio', 'studio-project'],
    items: [
      { id: 'playground', label: 'Architecture Workbench', description: 'Topology canvas, capacity & ADRs' },
      { id: 'studio', label: 'Project Studio', description: 'Guided engineering builds' },
    ],
  },
];

const ENGINEERING_COLUMNS: Array<{ heading: string; items: NavLinkItem[] }> = [
  {
    heading: 'Systems & Core',
    items: [
      { id: 'algorithms', label: 'Algorithms' },
      { id: 'hardware', label: 'Computer Architecture' },
      { id: 'os', label: 'Operating Systems' },
      { id: 'language', label: 'Compilers & Languages' },
      { id: 'math', label: 'Mathematics & Theory' },
    ],
  },
  {
    heading: 'Infrastructure & Data',
    items: [
      { id: 'distributed', label: 'Distributed Systems' },
      { id: 'database', label: 'Databases' },
      { id: 'network', label: 'Networking' },
      { id: 'cloud', label: 'Cloud Native' },
      { id: 'sre', label: 'SRE Operations' },
      { id: 'data', label: 'Data Platform' },
    ],
  },
  {
    heading: 'Application & Quality',
    items: [
      { id: 'backend', label: 'Backend Engineering' },
      { id: 'frontend', label: 'Frontend Engineering' },
      { id: 'mobile', label: 'Mobile Engineering' },
      { id: 'softarch', label: 'Software Architecture' },
      { id: 'testingeng', label: 'Testing Engineering' },
    ],
  },
  {
    heading: 'Specialized Domains',
    items: [
      { id: 'ai', label: 'AI Engineering' },
      { id: 'security', label: 'Cybersecurity' },
      { id: 'embedded', label: 'Embedded Systems' },
      { id: 'game', label: 'Game Engineering' },
      { id: 'robotics', label: 'Robotics Engineering' },
    ],
  },
];

const ALL_ENGINEERING_ROUTES: PlatformRoute[] = ENGINEERING_COLUMNS.flatMap((c) =>
  c.items.map((i) => i.id),
);

type OpenMenuId = NavGroup['id'] | 'engineering' | null;

export function PlatformHeader({
  route,
  onNavigate,
  onOpenSearch,
  onOpenAssistant,
}: {
  route: PlatformRoute;
  onNavigate: (route: PlatformRoute) => void;
  onOpenSearch: () => void;
  onOpenAssistant: () => void;
}) {
  const { theme, toggleTheme } = useTheme();
  const [openMenu, setOpenMenu] = useState<OpenMenuId>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openMenu]);

  const handleSelect = (target: PlatformRoute) => {
    setOpenMenu(null);
    onNavigate(target);
  };

  const isEngineeringActive = ALL_ENGINEERING_ROUTES.includes(route);

  return (
    <header className="app-header sticky top-0 z-30 flex items-center justify-between gap-4 px-4 md:px-6 shrink-0">
      <div className="flex items-center gap-6 min-w-0">
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="pressable flex items-center gap-2.5 shrink-0 cursor-pointer rounded-[var(--radius-sm)] pr-1"
          aria-label="Design for Scale home"
        >
          <BrandMark size={28} />
          <span className="text-[14px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] whitespace-nowrap">
            Design for Scale
          </span>
        </button>

        <nav
          ref={navRef}
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1 relative"
        >
          <button
            type="button"
            onClick={() => handleSelect('home')}
            aria-current={route === 'home' ? 'page' : undefined}
            className={clsx(
              'pressable h-8 rounded-[var(--radius-sm)] px-2.5 text-[13px] font-medium whitespace-nowrap cursor-pointer',
              route === 'home'
                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'text-[var(--text-secondary)] hover-surface hover-text',
            )}
          >
            Home
          </button>

          {NAV_GROUPS.map((group) => {
            const active = group.matches.includes(route);
            const expanded = openMenu === group.id;
            return (
              <div key={group.id} className="relative">
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-haspopup="menu"
                  onClick={() => setOpenMenu(expanded ? null : group.id)}
                  className={clsx(
                    'pressable inline-flex h-8 items-center gap-1 rounded-[var(--radius-sm)] px-2.5 text-[13px] font-medium whitespace-nowrap cursor-pointer',
                    active || expanded
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover-surface hover-text',
                  )}
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    className={clsx(
                      'h-3.5 w-3.5 transition-transform duration-150',
                      expanded && 'rotate-180',
                    )}
                  />
                </button>

                {expanded && (
                  <div
                    role="menu"
                    className="dfs-menu-panel absolute left-0 top-[calc(100%+8px)] z-50 w-72 p-1.5"
                  >
                    {group.items.map((item) => {
                      const itemActive = route === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="menuitem"
                          onClick={() => handleSelect(item.id)}
                          aria-current={itemActive ? 'page' : undefined}
                          className={clsx(
                            'pressable flex w-full flex-col items-start rounded-[var(--radius-sm)] px-3 py-2 text-left cursor-pointer',
                            itemActive
                              ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'hover-surface text-[var(--text-primary)]',
                          )}
                        >
                          <span className="text-[13px] font-medium">{item.label}</span>
                          {item.description && (
                            <span className="mt-0.5 text-[11.5px] leading-snug text-[var(--text-muted)]">
                              {item.description}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === 'engineering'}
              aria-haspopup="menu"
              onClick={() =>
                setOpenMenu(openMenu === 'engineering' ? null : 'engineering')
              }
              className={clsx(
                'pressable inline-flex h-8 items-center gap-1 rounded-[var(--radius-sm)] px-2.5 text-[13px] font-medium whitespace-nowrap cursor-pointer',
                isEngineeringActive || openMenu === 'engineering'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--text-secondary)] hover-surface hover-text',
              )}
            >
              <span>Engineering</span>
              <ChevronDown
                className={clsx(
                  'h-3.5 w-3.5 transition-transform duration-150',
                  openMenu === 'engineering' && 'rotate-180',
                )}
              />
            </button>

            {openMenu === 'engineering' && (
              <div
                role="menu"
                className="dfs-menu-panel absolute left-1/2 -translate-x-1/2 top-[calc(100%+8px)] z-50 w-[680px] max-w-[calc(100vw-2rem)] p-4"
              >
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                  {ENGINEERING_COLUMNS.map((col) => (
                    <div key={col.heading} className="flex flex-col gap-1.5">
                      <div className="px-2 text-[10.5px] font-mono-tabular uppercase tracking-[0.08em] text-[var(--text-muted)]">
                        {col.heading}
                      </div>
                      {col.items.map((item) => {
                        const itemActive = route === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="menuitem"
                            onClick={() => handleSelect(item.id)}
                            aria-current={itemActive ? 'page' : undefined}
                            className={clsx(
                              'pressable w-full rounded-[var(--radius-sm)] px-2 py-1.5 text-left text-[12.5px] font-medium cursor-pointer',
                              itemActive
                                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                                : 'text-[var(--text-secondary)] hover-surface hover-text',
                            )}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <Button
          variant="secondary"
          size="sm"
          onClick={onOpenSearch}
          aria-label="Search platform"
          className="h-8 gap-2 px-2.5 text-[var(--text-secondary)]"
        >
          <span className="hidden md:inline text-[12px] text-[var(--text-muted)]">Search...</span>
          <span className="font-mono-tabular text-[11px] rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[var(--text-secondary)]">
            ⌘K
          </span>
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenAssistant}
          aria-label="Open study tutor"
          title="Study tutor"
        >
          <Sparkles className="h-4 w-4 text-[var(--accent)]" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </div>
    </header>
  );
}

const MOBILE_PRIMARY: Array<{ id: PlatformRoute; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'curriculum', label: 'Learn', icon: BookOpen },
  { id: 'practice', label: 'Practice', icon: Scale },
  { id: 'playground', label: 'Studio', icon: GitBranch },
];

export function PlatformMobileNav({
  route,
  onNavigate,
}: {
  route: PlatformRoute;
  onNavigate: (route: PlatformRoute) => void;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const navigateAndClose = (target: PlatformRoute) => {
    setDrawerOpen(false);
    onNavigate(target);
  };

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 pt-1 pb-[calc(6px+env(safe-area-inset-bottom,0px))]"
      >
        <div className="grid grid-cols-5 gap-1">
          {MOBILE_PRIMARY.map((item) => {
            const Icon = item.icon;
            const active =
              route === item.id ||
              (item.id === 'curriculum' && (route === 'lesson' || route === 'topic')) ||
              (item.id === 'playground' && (route === 'studio' || route === 'studio-project'));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateAndClose(item.id)}
                aria-current={active ? 'page' : undefined}
                className={clsx(
                  'pressable flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-[var(--radius-sm)] text-[10.5px] font-medium cursor-pointer',
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--text-secondary)]',
                )}
              >
                <Icon className="h-4 w-4" strokeWidth={active ? 2 : 1.6} />
                <span>{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-expanded={drawerOpen}
            aria-label="Open full navigation menu"
            className={clsx(
              'pressable flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-[var(--radius-sm)] text-[10.5px] font-medium cursor-pointer',
              drawerOpen
                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'text-[var(--text-secondary)]',
            )}
          >
            <Menu className="h-4 w-4" strokeWidth={1.6} />
            <span>More</span>
          </button>
        </div>
      </nav>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-[var(--scrim)]"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="All navigation destinations"
            className="relative z-10 flex h-full w-[min(340px,90vw)] flex-col bg-[var(--bg-surface)] border-l border-[var(--border-subtle)] shadow-[var(--shadow-dialog)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
              <div className="flex items-center gap-2">
                <BrandMark size={24} />
                <span className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                  Navigate
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="scroll-pane flex-1 p-4 flex flex-col gap-6">
              {NAV_GROUPS.map((group) => (
                <div key={group.id} className="flex flex-col gap-1">
                  <div className="px-2 pb-1 text-[10.5px] font-mono-tabular uppercase tracking-[0.08em] text-[var(--text-muted)]">
                    {group.label}
                  </div>
                  {group.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateAndClose(item.id)}
                      aria-current={route === item.id ? 'page' : undefined}
                      className={clsx(
                        'pressable flex min-h-[44px] w-full items-center justify-between rounded-[var(--radius-sm)] px-2.5 text-left text-[13.5px] font-medium cursor-pointer',
                        route === item.id
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'text-[var(--text-primary)] hover-surface',
                      )}
                    >
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              ))}

              <div className="flex flex-col gap-4 border-t border-[var(--border-subtle)] pt-4">
                <div className="flex items-center gap-2 px-2 text-[10.5px] font-mono-tabular uppercase tracking-[0.08em] text-[var(--text-muted)]">
                  <Code2 className="h-3.5 w-3.5" />
                  <span>Engineering Domains</span>
                </div>
                {ENGINEERING_COLUMNS.map((col) => (
                  <div key={col.heading} className="flex flex-col gap-1">
                    <div className="px-2 text-[11px] font-medium text-[var(--text-muted)]">
                      {col.heading}
                    </div>
                    {col.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigateAndClose(item.id)}
                        aria-current={route === item.id ? 'page' : undefined}
                        className={clsx(
                          'pressable flex min-h-[40px] w-full items-center rounded-[var(--radius-sm)] px-2.5 text-left text-[13px] font-medium cursor-pointer',
                          route === item.id
                            ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'text-[var(--text-secondary)] hover-surface hover-text',
                        )}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-[var(--border-subtle)] px-4 py-3 flex items-center justify-between text-xs text-[var(--text-muted)]">
              <button
                type="button"
                onClick={() => navigateAndClose('dashboard')}
                className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] hover-text cursor-pointer"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>Dashboard</span>
              </button>
              <button
                type="button"
                onClick={() => navigateAndClose('labs')}
                className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] hover-text cursor-pointer"
              >
                <FlaskConical className="h-3.5 w-3.5" />
                <span>Labs</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
