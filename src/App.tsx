import { lazy, Suspense, useCallback, useState } from 'react';
import { Toaster } from 'sonner';
import { StudyAssistantDrawer } from '@/components/assistant/study-assistant-drawer';
import { HomeView } from '@/components/home/home-view';
import { DataModeToggle } from '@/components/shell/data-mode-toggle';
import { ErrorBoundary } from '@/components/shell/error-boundary';
import {
  GlobalSearchPalette,
  type PlatformRoute,
} from '@/components/shell/global-search-palette';
import { NewBlueprintDialog } from '@/components/shell/new-blueprint-dialog';
import { PlatformHeader, PlatformMobileNav } from '@/components/shell/platform-nav';
import { ThemeProvider, useTheme } from '@/components/theme-provider';
import { ALL_LESSONS } from '@/data/curriculum/lessons';
import type { LabId } from '@/data/curriculum/types';
import { isStructuredLessonId } from '@/data/lessons-v2';
import { ALL_ROADMAP_TOPICS } from '@/data/roadmap';
import { LearningProvider } from '@/state/learning-store';
import { WorkbenchProvider, useWorkbench } from '@/state/workbench-store';

const DashboardView = lazy(() =>
  import('@/components/dashboard/dashboard-view').then((m) => ({ default: m.DashboardView })),
);
const CurriculumView = lazy(() =>
  import('@/components/curriculum/curriculum-view').then((m) => ({ default: m.CurriculumView })),
);
const TopicDetailView = lazy(() =>
  import('@/components/roadmap/topic-detail-view').then((m) => ({ default: m.TopicDetailView })),
);
const LessonReader = lazy(() =>
  import('@/components/curriculum/lesson-reader').then((m) => ({ default: m.LessonReader })),
);
const StructuredLessonReader = lazy(() =>
  import('@/components/curriculum/structured-lesson-reader').then((m) => ({
    default: m.StructuredLessonReader,
  })),
);
const LabsView = lazy(() =>
  import('@/components/labs/labs-view').then((m) => ({ default: m.LabsView })),
);
const PlaygroundView = lazy(() =>
  import('@/components/playground/playground-view').then((m) => ({ default: m.PlaygroundView })),
);
const InterviewsView = lazy(() =>
  import('@/components/interviews/interviews-view').then((m) => ({ default: m.InterviewsView })),
);
const ResourcesView = lazy(() =>
  import('@/components/resources/resources-view').then((m) => ({ default: m.ResourcesView })),
);
const NotesView = lazy(() =>
  import('@/components/notes/notes-view').then((m) => ({ default: m.NotesView })),
);

function ViewFallback() {
  return (
    <div className="flex-1 p-6" aria-busy="true" aria-label="Loading Design for Scale">
      <div className="mx-auto max-w-[1200px] flex flex-col gap-4">
        <div className="h-7 w-56 rounded-[var(--radius-sm)] bg-[var(--bg-elevated)]" />
        <div className="h-32 w-full rounded-[var(--radius-md)] bg-[var(--bg-elevated)]" />
        <div className="h-64 w-full rounded-[var(--radius-md)] bg-[var(--bg-elevated)]" />
      </div>
    </div>
  );
}

function PlatformShell() {
  const { theme } = useTheme();
  const { selectBlueprint, setView } = useWorkbench();

  const [route, setRoute] = useState<PlatformRoute>('home');
  const [activeLessonId, setActiveLessonId] = useState<string>(ALL_LESSONS[0].id);
  const [activeTopicId, setActiveTopicId] = useState<string>(ALL_ROADMAP_TOPICS[0].id);
  const [activeLabId, setActiveLabId] = useState<LabId>('networking');
  const [searchOpen, setSearchOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [newBpOpen, setNewBpOpen] = useState(false);

  const openLesson = useCallback((lessonId: string) => {
    setActiveLessonId(lessonId);
    setRoute('lesson');
  }, []);

  const openTopic = useCallback((topicId: string) => {
    setActiveTopicId(topicId);
    setRoute('topic');
  }, []);

  const openLab = useCallback((labId: LabId) => {
    setActiveLabId(labId);
    setRoute('labs');
  }, []);

  const openCaseStudy = useCallback(
    (presetId: string) => {
      selectBlueprint(presetId);
      setView('topology');
      setRoute('playground');
    },
    [selectBlueprint, setView],
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <PlatformHeader
        route={route}
        onNavigate={setRoute}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenAssistant={() => setAssistantOpen(true)}
      />

      <main className="relative flex min-h-0 flex-1 overflow-hidden">
        {route === 'home' ? (
          <HomeView
            onNavigate={setRoute}
            onOpenLesson={openLesson}
            onOpenLab={openLab}
            onOpenCaseStudy={openCaseStudy}
            onOpenAssistant={() => setAssistantOpen(true)}
          />
        ) : (
          <Suspense fallback={<ViewFallback />}>
            {route === 'dashboard' ? (
              <DashboardView
                onOpenLesson={openLesson}
                onOpenLab={openLab}
                onNavigate={setRoute}
              />
            ) : route === 'curriculum' ? (
              <CurriculumView onOpenLesson={openLesson} onOpenLab={openLab} onOpenTopic={openTopic} />
            ) : route === 'topic' ? (
              <TopicDetailView
                topicId={activeTopicId}
                onBack={() => setRoute('curriculum')}
                onSelectTopic={openTopic}
                onOpenLesson={openLesson}
                onOpenLab={openLab}
                onOpenAssistant={() => setAssistantOpen(true)}
              />
            ) : route === 'lesson' ? (
              isStructuredLessonId(activeLessonId) ? (
                <StructuredLessonReader
                  lessonId={activeLessonId}
                  onSelectLesson={setActiveLessonId}
                  onBackToCurriculum={() => setRoute('curriculum')}
                  onOpenLab={openLab}
                />
              ) : (
                <LessonReader
                  lessonId={activeLessonId}
                  onSelectLesson={setActiveLessonId}
                  onBackToCurriculum={() => setRoute('curriculum')}
                  onOpenLab={openLab}
                  onOpenAssistant={() => setAssistantOpen(true)}
                />
              )
            ) : route === 'labs' ? (
              <LabsView
                activeLabId={activeLabId}
                onSelectLab={setActiveLabId}
                onOpenLesson={openLesson}
              />
            ) : route === 'playground' ? (
              <PlaygroundView onOpenNewBlueprint={() => setNewBpOpen(true)} />
            ) : route === 'interviews' ? (
              <InterviewsView onOpenLesson={openLesson} />
            ) : route === 'notes' ? (
              <NotesView onOpenLesson={openLesson} onOpenTopic={openTopic} />
            ) : (
              <ResourcesView />
            )}
          </Suspense>
        )}
      </main>

      <PlatformMobileNav route={route} onNavigate={setRoute} />
      {route === 'playground' ? <DataModeToggle /> : null}

      <GlobalSearchPalette
        open={searchOpen}
        onOpenChange={setSearchOpen}
        onNavigate={setRoute}
        onOpenLesson={openLesson}
        onOpenTopic={openTopic}
        onOpenLab={openLab}
        onOpenCaseStudy={openCaseStudy}
        onOpenAssistant={() => setAssistantOpen(true)}
      />

      <StudyAssistantDrawer
        open={assistantOpen}
        onOpenChange={setAssistantOpen}
        activeLessonId={route === 'lesson' ? activeLessonId : null}
        onOpenLesson={openLesson}
      />

      <NewBlueprintDialog open={newBpOpen} onOpenChange={setNewBpOpen} />

      <Toaster
        theme={theme}
        position="bottom-right"
        offset={16}
        mobileOffset={72}
        toastOptions={{
          style: {
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
            borderRadius: '8px',
          },
        }}
      />
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LearningProvider>
          <WorkbenchProvider>
            <PlatformShell />
          </WorkbenchProvider>
        </LearningProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
