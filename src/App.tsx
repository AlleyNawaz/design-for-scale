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
import { StudySessionTracker } from '@/components/dashboard/study-session-tracker';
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
const KnowledgeWorkspaceView = lazy(() =>
  import('@/components/workspace/knowledge-workspace-view').then((m) => ({ default: m.KnowledgeWorkspaceView })),
);
const PracticeView = lazy(() =>
  import('@/components/practice/practice-view').then((m) => ({ default: m.PracticeView })),
);
const CaseLibraryView = lazy(() =>
  import('@/components/cases/case-library-view').then((m) => ({ default: m.CaseLibraryView })),
);
const CaseReader = lazy(() =>
  import('@/components/cases/case-reader').then((m) => ({ default: m.CaseReader })),
);
const StudioLibraryView = lazy(() =>
  import('@/components/studio/studio-library-view').then((m) => ({ default: m.StudioLibraryView })),
);
const StudioProjectReader = lazy(() =>
  import('@/components/studio/studio-project-reader').then((m) => ({ default: m.StudioProjectReader })),
);
const PracticesView = lazy(() =>
  import('@/components/practices/practices-view').then((m) => ({ default: m.PracticesView })),
);
const CollaborationView = lazy(() =>
  import('@/components/collaboration/collaboration-view').then((m) => ({ default: m.CollaborationView })),
);
const DeveloperPortalView = lazy(() =>
  import('@/components/developers/developer-portal-view').then((m) => ({ default: m.DeveloperPortalView })),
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
  const [practiceLessonId, setPracticeLessonId] = useState<string | null>(null);
  const [practiceDesignLabId, setPracticeDesignLabId] = useState<string | null>(null);
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const [returnCaseId, setReturnCaseId] = useState<string | null>(null);
  const [activeStudioProjectId, setActiveStudioProjectId] = useState<string | null>(null);
  const [returnStudioProjectId, setReturnStudioProjectId] = useState<string | null>(null);
  const [practiceTopicId, setPracticeTopicId] = useState<
    'codebase' | 'git' | 'branching' | 'quality' | 'review' | 'testing' | 'api' | 'docs' | 'debugging' | 'refactoring' | 'dependencies' | 'release' | 'cicd' | 'security' | 'collaboration' | 'decisions' | 'maintenance' | null
  >(null);
  const [collaborationTab, setCollaborationTab] = useState<string | null>(null);
  const [collaborationProjectId, setCollaborationProjectId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [newBpOpen, setNewBpOpen] = useState(false);

  const openLesson = useCallback((lessonId: string) => {
    setReturnCaseId(null);
    setReturnStudioProjectId(null);
    setActiveLessonId(lessonId);
    setRoute('lesson');
  }, []);

  const openLessonFromCase = useCallback((lessonId: string) => {
    setReturnCaseId(activeCaseId);
    setReturnStudioProjectId(null);
    setActiveLessonId(lessonId);
    setRoute('lesson');
  }, [activeCaseId]);

  const openLessonFromStudio = useCallback((lessonId: string) => {
    setReturnStudioProjectId(activeStudioProjectId);
    setReturnCaseId(null);
    setActiveLessonId(lessonId);
    setRoute('lesson');
  }, [activeStudioProjectId]);

  const openEngineeringCase = useCallback((caseId: string) => {
    setActiveCaseId(caseId);
    setReturnCaseId(null);
    setRoute('case');
  }, []);

  const openStudioProject = useCallback((projectId: string) => {
    setActiveStudioProjectId(projectId);
    setReturnStudioProjectId(null);
    setRoute('studio-project');
  }, []);

  const openCollaboration = useCallback((tab?: string, projectId?: string) => {
    setCollaborationTab(tab ?? 'overview');
    setCollaborationProjectId(projectId ?? null);
    setRoute('collaboration');
  }, []);

  const openPracticeTopic = useCallback((topicId: string) => {
    const allowed = [
      'codebase',
      'git',
      'branching',
      'quality',
      'review',
      'testing',
      'api',
      'docs',
      'debugging',
      'refactoring',
      'dependencies',
      'release',
      'cicd',
      'security',
      'collaboration',
      'decisions',
      'maintenance',
    ] as const;
    if ((allowed as readonly string[]).includes(topicId)) {
      setPracticeTopicId(topicId as (typeof allowed)[number]);
    } else {
      setPracticeTopicId(null);
    }
    setRoute('practices');
  }, []);

  const leaveLesson = useCallback(() => {
    if (returnStudioProjectId) {
      setActiveStudioProjectId(returnStudioProjectId);
      setReturnStudioProjectId(null);
      setRoute('studio-project');
      return;
    }
    if (returnCaseId) {
      setActiveCaseId(returnCaseId);
      setReturnCaseId(null);
      setRoute('case');
      return;
    }
    setRoute('curriculum');
  }, [returnCaseId, returnStudioProjectId]);

  const openTopic = useCallback((topicId: string) => {
    setActiveTopicId(topicId);
    setRoute('topic');
  }, []);

  const openLab = useCallback((labId: LabId) => {
    setActiveLabId(labId);
    setRoute('labs');
  }, []);

  const openPractice = useCallback((lessonId?: string) => {
    setPracticeLessonId(lessonId ?? null);
    setPracticeDesignLabId(null);
    setRoute('practice');
  }, []);

  const openPracticeLab = useCallback((labId: string) => {
    setPracticeLessonId(null);
    setPracticeDesignLabId(labId);
    setRoute('practice');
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
      <StudySessionTracker lessonId={route === 'lesson' ? activeLessonId : null} />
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
            onOpenEngineeringLibrary={() => setRoute('cases')}
            onOpenStudio={() => setRoute('studio')}
            onOpenPractices={() => setRoute('practices')}
            onOpenCollaboration={() => openCollaboration()}
            onOpenAssistant={() => setAssistantOpen(true)}
          />
        ) : (
          <Suspense fallback={<ViewFallback />}>
            {route === 'dashboard' ? (
              <DashboardView
                onOpenLesson={openLesson}
                onOpenLab={openLab}
                onOpenPractice={openPractice}
                onOpenStudioProject={openStudioProject}
                onNavigate={setRoute}
              />
            ) : route === 'practice' ? (
              <PracticeView
                lessonId={practiceLessonId}
                designLabId={practiceDesignLabId}
                onOpenLesson={openLesson}
                onOpenLab={openLab}
                onSelectPracticeLesson={setPracticeLessonId}
                onClearLesson={() => {
                  setPracticeLessonId(null);
                  setPracticeDesignLabId(null);
                }}
              />
            ) : route === 'cases' ? (
              <CaseLibraryView onOpenCase={openEngineeringCase} />
            ) : route === 'practices' ? (
              <PracticesView
                onOpenLesson={openLesson}
                onOpenStudioProject={openStudioProject}
                initialTopicId={practiceTopicId}
              />
            ) : route === 'collaboration' ? (
              <CollaborationView
                onOpenLesson={openLesson}
                onOpenStudioProject={openStudioProject}
                initialTab={collaborationTab}
                initialProjectId={collaborationProjectId}
              />
            ) : route === 'studio' ? (
              <StudioLibraryView onOpenProject={openStudioProject} />
            ) : route === 'studio-project' ? (
              activeStudioProjectId ? (
                <StudioProjectReader
                  projectId={activeStudioProjectId}
                  onBack={() => setRoute('studio')}
                  onOpenLesson={openLessonFromStudio}
                  onOpenCase={openEngineeringCase}
                  onOpenCollaborationPlan={(projectId) => openCollaboration('planning', projectId)}
                />
              ) : (
                <StudioLibraryView onOpenProject={openStudioProject} />
              )
            ) : route === 'case' ? (
              activeCaseId ? (
                <CaseReader
                  caseId={activeCaseId}
                  onBack={() => setRoute('cases')}
                  onOpenLesson={openLessonFromCase}
                  onOpenCase={openEngineeringCase}
                  onOpenPracticeLab={openPracticeLab}
                />
              ) : (
                <CaseLibraryView onOpenCase={openEngineeringCase} />
              )
            ) : route === 'curriculum' ? (
              <CurriculumView
                onOpenLesson={openLesson}
                onOpenLab={openLab}
                onOpenTopic={openTopic}
                onOpenCases={() => setRoute('cases')}
                onOpenStudio={() => setRoute('studio')}
                onOpenPractices={() => setRoute('practices')}
                onOpenCollaboration={() => openCollaboration()}
              />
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
                  onBackToCurriculum={leaveLesson}
                  backLabel={
                    returnStudioProjectId
                      ? 'Back to project'
                      : returnCaseId
                        ? 'Back to case study'
                        : 'Back to curriculum'
                  }
                  onOpenLab={openLab}
                  onOpenPractice={openPractice}
                />
              ) : (
                <LessonReader
                  lessonId={activeLessonId}
                  onSelectLesson={setActiveLessonId}
                  onBackToCurriculum={leaveLesson}
                  backLabel={
                    returnStudioProjectId
                      ? 'Back to project'
                      : returnCaseId
                        ? 'Back to case study'
                        : 'Back to curriculum'
                  }
                  onOpenLab={openLab}
                  onOpenAssistant={() => setAssistantOpen(true)}
                  onOpenPractice={openPractice}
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
              <KnowledgeWorkspaceView onOpenLesson={openLesson} onOpenTopic={openTopic} />
            ) : route === 'developers' ? (
              <DeveloperPortalView />
            ) : (
              <ResourcesView onOpenLesson={openLesson} onOpenDevelopers={() => setRoute('developers')} />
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
        onOpenEngineeringCase={openEngineeringCase}
        onOpenStudioProject={openStudioProject}
        onOpenPracticeTopic={openPracticeTopic}
        onOpenCollaboration={openCollaboration}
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
