import clsx from 'clsx';
import {
  BookOpen,
  Command,
  FlaskConical,
  GitBranch,
  Home,
  LayoutDashboard,
  Moon,
  Scale,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useTheme } from '@/components/theme-provider';
import { Button } from '@/components/ui/button';
import { BrandMark } from './brand-mark';
import type { PlatformRoute } from './global-search-palette';

const DESKTOP_NAV: Array<{ id: PlatformRoute; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'curriculum', label: 'Curriculum' },
  { id: 'practice', label: 'Practice' },
  { id: 'cases', label: 'Cases' },
  { id: 'studio', label: 'Studio' },
  { id: 'practices', label: 'Practices' },
  { id: 'collaboration', label: 'Collab' },
  { id: 'labs', label: 'Labs' },
  { id: 'playground', label: 'Playground' },
  { id: 'sre', label: 'SRE' },
  { id: 'data', label: 'Data' },
  { id: 'ai', label: 'AI' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'security', label: 'Security' },
  { id: 'network', label: 'Network' },
  { id: 'database', label: 'Database' },
  { id: 'language', label: 'Language' },
  { id: 'algorithms', label: 'Algorithms' },
  { id: 'hardware', label: 'Hardware' },
  { id: 'distributed', label: 'Distributed' },
  { id: 'testingeng', label: 'Testing' },
  { id: 'softarch', label: 'Design' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'math', label: 'Math' },
  { id: 'embedded', label: 'Embedded' },
  { id: 'game', label: 'Game' },
  { id: 'robotics', label: 'Robotics' },
  { id: 'os', label: 'OS' },
  { id: 'interviews', label: 'Interviews' },
  { id: 'notes', label: 'Notes' },
  { id: 'resources', label: 'Resources' },
  { id: 'developers', label: 'Developers' },
];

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

  return (
    <header className="app-header sticky top-0 z-30 flex items-center justify-between gap-3 px-3 md:px-4 shrink-0">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="pressable flex items-center gap-2.5 shrink-0 cursor-pointer rounded-[var(--radius-sm)] pr-1"
        aria-label="Design for Scale home"
      >
        <BrandMark size={28} />
        <span className="text-[13.5px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] whitespace-nowrap">
          Design for Scale
        </span>
      </button>

      <nav
        aria-label="Primary navigation"
        className="hidden lg:flex items-center gap-0.5"
      >
        {DESKTOP_NAV.map((item) => {
          const active =
            route === item.id ||
            (item.id === 'curriculum' && (route === 'lesson' || route === 'topic')) ||
            (item.id === 'cases' && route === 'case') ||
            (item.id === 'studio' && route === 'studio-project');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={clsx(
                'pressable h-8 rounded-[var(--radius-sm)] px-2.5 text-[13px] font-medium whitespace-nowrap cursor-pointer',
                active
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--text-secondary)] hover-surface hover-text',
              )}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-1.5 shrink-0">
        <Button
          variant="secondary"
          size="sm"
          onClick={onOpenSearch}
          aria-label="Search platform"
          className="h-8 gap-1.5 px-2.5 text-[var(--text-secondary)]"
        >
          <Command className="h-3.5 w-3.5" />
          <span className="hidden sm:inline text-xs font-mono-tabular">K</span>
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

const MOBILE_NAV: Array<{ id: PlatformRoute; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'dashboard', label: 'Dash', icon: LayoutDashboard },
  { id: 'curriculum', label: 'Learn', icon: BookOpen },
  { id: 'practice', label: 'Practice', icon: Scale },
  { id: 'labs', label: 'Labs', icon: FlaskConical },
  { id: 'playground', label: 'Build', icon: GitBranch },
  { id: 'interviews', label: 'Prep', icon: Scale },
];

export function PlatformMobileNav({
  route,
  onNavigate,
}: {
  route: PlatformRoute;
  onNavigate: (route: PlatformRoute) => void;
}) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 pt-1 pb-[calc(6px+env(safe-area-inset-bottom,0px))]"
    >
      <div className="grid grid-cols-7 gap-0.5">
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active =
            route === item.id ||
            (item.id === 'curriculum' &&
              (route === 'lesson' ||
                route === 'topic' ||
                route === 'cases' ||
                route === 'case' ||
                route === 'studio' ||
                route === 'studio-project' ||
                route === 'practices' ||
                route === 'collaboration' ||
                route === 'sre' ||
                route === 'data' ||
                route === 'ai' ||
                route === 'cloud' ||
                route === 'security' ||
                route === 'network' ||
                route === 'os' ||
                route === 'database' ||
                route === 'language' ||
                route === 'algorithms' ||
                route === 'hardware' ||
                route === 'distributed' ||
                route === 'testingeng' ||
                route === 'softarch' ||
                route === 'mobile' ||
                route === 'frontend' ||
                route === 'backend' ||
                route === 'math' ||
                route === 'embedded' ||
                route === 'game' ||
                route === 'robotics'));
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={clsx(
                'pressable flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-[var(--radius-sm)] text-[10px] font-medium cursor-pointer',
                active
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--text-secondary)]',
              )}
            >
              <Icon className="h-4 w-4" strokeWidth={active ? 2 : 1.6} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
