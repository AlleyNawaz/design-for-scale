import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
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
const SreOpsView = lazy(() =>
  import('@/components/sre-ops/sre-ops-view').then((m) => ({ default: m.SreOpsView })),
);
const DataPlatformView = lazy(() =>
  import('@/components/data-platform/data-platform-view').then((m) => ({ default: m.DataPlatformView })),
);
const AiEngineeringView = lazy(() =>
  import('@/components/ai-engineering/ai-engineering-view').then((m) => ({ default: m.AiEngineeringView })),
);
const CloudNativeView = lazy(() =>
  import('@/components/cloud-native/cloud-native-view').then((m) => ({ default: m.CloudNativeView })),
);
const SecurityEngineeringView = lazy(() =>
  import('@/components/security-engineering/security-engineering-view').then((m) => ({
    default: m.SecurityEngineeringView,
  })),
);
const NetworkingEngineeringView = lazy(() =>
  import('@/components/networking-engineering/networking-engineering-view').then((m) => ({
    default: m.NetworkingEngineeringView,
  })),
);
const OperatingSystemsView = lazy(() =>
  import('@/components/operating-systems/operating-systems-view').then((m) => ({
    default: m.OperatingSystemsView,
  })),
);
const DatabaseEngineeringView = lazy(() =>
  import('@/components/database-engineering/database-engineering-view').then((m) => ({
    default: m.DatabaseEngineeringView,
  })),
);
const LanguageEngineeringView = lazy(() =>
  import('@/components/language-engineering/language-engineering-view').then((m) => ({
    default: m.LanguageEngineeringView,
  })),
);
const AlgorithmEngineeringView = lazy(() =>
  import('@/components/algorithm-engineering/algorithm-engineering-view').then((m) => ({
    default: m.AlgorithmEngineeringView,
  })),
);
const HardwareEngineeringView = lazy(() =>
  import('@/components/hardware-engineering/hardware-engineering-view').then((m) => ({
    default: m.HardwareEngineeringView,
  })),
);
const DistributedEngineeringView = lazy(() =>
  import('@/components/distributed-engineering/distributed-engineering-view').then((m) => ({
    default: m.DistributedEngineeringView,
  })),
);
const TestingEngineeringView = lazy(() =>
  import('@/components/testing-engineering/testing-engineering-view').then((m) => ({
    default: m.TestingEngineeringView,
  })),
);
const SoftwareArchitectureView = lazy(() =>
  import('@/components/software-architecture/software-architecture-view').then((m) => ({
    default: m.SoftwareArchitectureView,
  })),
);
const MobileEngineeringView = lazy(() =>
  import('@/components/mobile-engineering/mobile-engineering-view').then((m) => ({
    default: m.MobileEngineeringView,
  })),
);
const FrontendEngineeringView = lazy(() =>
  import('@/components/frontend-engineering/frontend-engineering-view').then((m) => ({
    default: m.FrontendEngineeringView,
  })),
);
const BackendEngineeringView = lazy(() =>
  import('@/components/backend-engineering/backend-engineering-view').then((m) => ({
    default: m.BackendEngineeringView,
  })),
);
const MathematicsEngineeringView = lazy(() =>
  import('@/components/mathematics-engineering/mathematics-engineering-view').then((m) => ({
    default: m.MathematicsEngineeringView,
  })),
);
const EmbeddedEngineeringView = lazy(() =>
  import('@/components/embedded-engineering/embedded-engineering-view').then((m) => ({
    default: m.EmbeddedEngineeringView,
  })),
);
const GameEngineeringView = lazy(() =>
  import('@/components/game-engineering/game-engineering-view').then((m) => ({
    default: m.GameEngineeringView,
  })),
);
const RoboticsEngineeringView = lazy(() =>
  import('@/components/robotics-engineering/robotics-engineering-view').then((m) => ({
    default: m.RoboticsEngineeringView,
  })),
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

const VALID_ROUTES = new Set<PlatformRoute>([
  'home',
  'dashboard',
  'practice',
  'cases',
  'case',
  'studio',
  'studio-project',
  'practices',
  'collaboration',
  'curriculum',
  'topic',
  'lesson',
  'labs',
  'playground',
  'sre',
  'data',
  'ai',
  'cloud',
  'security',
  'network',
  'os',
  'database',
  'language',
  'algorithms',
  'hardware',
  'distributed',
  'testingeng',
  'softarch',
  'mobile',
  'frontend',
  'backend',
  'math',
  'embedded',
  'game',
  'robotics',
  'interviews',
  'resources',
  'notes',
  'developers',
]);

function readLocationState(): { route: PlatformRoute; id: string | null } {
  if (typeof window === 'undefined') return { route: 'home', id: null };
  const slug = window.location.pathname.replace(/^\/+|\/+$/g, '').split('/')[0] ?? '';
  const route = VALID_ROUTES.has(slug as PlatformRoute) ? (slug as PlatformRoute) : 'home';
  const id = new URLSearchParams(window.location.search).get('id');
  return { route, id };
}

function buildLocationUrl(route: PlatformRoute, id?: string | null): string {
  const path = route === 'home' ? '/' : `/${route}`;
  if (id && (route === 'lesson' || route === 'topic' || route === 'case' || route === 'studio-project')) {
    return `${path}?id=${encodeURIComponent(id)}`;
  }
  return path;
}

function PlatformShell() {
  const { theme } = useTheme();
  const { selectBlueprint, setView, importBlueprint } = useWorkbench();

  const initialLocation = readLocationState();
  const [route, setRoute] = useState<PlatformRoute>(initialLocation.route);
  const [activeLessonId, setActiveLessonId] = useState<string>(
    initialLocation.route === 'lesson' && initialLocation.id ? initialLocation.id : ALL_LESSONS[0].id,
  );
  const [activeTopicId, setActiveTopicId] = useState<string>(
    initialLocation.route === 'topic' && initialLocation.id ? initialLocation.id : ALL_ROADMAP_TOPICS[0].id,
  );
  const [activeLabId, setActiveLabId] = useState<LabId>('networking');
  const [labsTrack, setLabsTrack] = useState<'core' | 'cyber' | 'qa'>('core');
  const [practiceLessonId, setPracticeLessonId] = useState<string | null>(null);
  const [practiceDesignLabId, setPracticeDesignLabId] = useState<string | null>(null);
  const [activeCaseId, setActiveCaseId] = useState<string | null>(
    initialLocation.route === 'case' ? initialLocation.id : null,
  );
  const [returnCaseId, setReturnCaseId] = useState<string | null>(null);
  const [activeStudioProjectId, setActiveStudioProjectId] = useState<string | null>(
    initialLocation.route === 'studio-project' ? initialLocation.id : null,
  );
  const [returnStudioProjectId, setReturnStudioProjectId] = useState<string | null>(null);

  useEffect(() => {
    const id =
      route === 'lesson'
        ? activeLessonId
        : route === 'topic'
          ? activeTopicId
          : route === 'case'
            ? activeCaseId
            : route === 'studio-project'
              ? activeStudioProjectId
              : null;
    const nextUrl = buildLocationUrl(route, id);
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (currentUrl !== nextUrl) {
      window.history.pushState(null, '', nextUrl);
    }
  }, [route, activeLessonId, activeTopicId, activeCaseId, activeStudioProjectId]);

  useEffect(() => {
    const onPopState = () => {
      const { route: nextRoute, id } = readLocationState();
      setRoute(nextRoute);
      if (nextRoute === 'lesson' && id) setActiveLessonId(id);
      if (nextRoute === 'topic' && id) setActiveTopicId(id);
      if (nextRoute === 'case') setActiveCaseId(id);
      if (nextRoute === 'studio-project') setActiveStudioProjectId(id);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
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
    setLabsTrack('core');
    setRoute('labs');
  }, []);

  const openCyberLabs = useCallback(() => {
    setLabsTrack('cyber');
    setRoute('labs');
  }, []);

  const openTestingLabs = useCallback(() => {
    setLabsTrack('qa');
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

  const openWorkbenchDesign = useCallback(
    (blueprint: Parameters<typeof importBlueprint>[0]) => {
      importBlueprint(blueprint);
      setView('simulate');
      setRoute('playground');
    },
    [importBlueprint, setView],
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
                  onOpenWorkbench={openWorkbenchDesign}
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
                  onOpenWorkbench={openWorkbenchDesign}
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
                onOpenSreOps={() => setRoute('sre')}
                onOpenDataPlatform={() => setRoute('data')}
                onOpenAiEngineering={() => setRoute('ai')}
                onOpenCloudNative={() => setRoute('cloud')}
                onOpenSecurityEngineering={() => setRoute('security')}
                onOpenNetworkingEngineering={() => setRoute('network')}
                onOpenOperatingSystems={() => setRoute('os')}
                onOpenDatabaseEngineering={() => setRoute('database')}
                onOpenLanguageEngineering={() => setRoute('language')}
                onOpenAlgorithmEngineering={() => setRoute('algorithms')}
                onOpenHardwareEngineering={() => setRoute('hardware')}
                onOpenDistributedEngineering={() => setRoute('distributed')}
                onOpenTestingEngineering={() => setRoute('testingeng')}
                onOpenSoftwareArchitecture={() => setRoute('softarch')}
                onOpenMobileEngineering={() => setRoute('mobile')}
                onOpenFrontendEngineering={() => setRoute('frontend')}
                onOpenBackendEngineering={() => setRoute('backend')}
                onOpenMathematicsEngineering={() => setRoute('math')}
                onOpenEmbeddedEngineering={() => setRoute('embedded')}
                onOpenGameEngineering={() => setRoute('game')}
                onOpenRoboticsEngineering={() => setRoute('robotics')}
                onOpenTestingLabs={openTestingLabs}
                onOpenCyberLabs={openCyberLabs}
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
                initialTrack={labsTrack}
              />
            ) : route === 'playground' ? (
              <PlaygroundView
                onOpenNewBlueprint={() => setNewBpOpen(true)}
                onOpenLesson={openLesson}
                onOpenLab={(labId) => openLab(labId as LabId)}
              />
            ) : route === 'sre' ? (
              <SreOpsView
                onOpenLesson={openLesson}
                onOpenLab={() => openLab('capacity-tail-lab')}
                onOpenCase={openEngineeringCase}
                onOpenPlayground={() => setRoute('playground')}
                onOpenInterviews={() => setRoute('interviews')}
              />
            ) : route === 'data' ? (
              <DataPlatformView
                onOpenLesson={openLesson}
                onOpenLab={() => openLab('storage-sharding-lab')}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenSre={() => setRoute('sre')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
              />
            ) : route === 'ai' ? (
              <AiEngineeringView
                onOpenLesson={openLesson}
                onOpenLab={() => openLab('capacity-tail-lab')}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenSre={() => setRoute('sre')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
              />
            ) : route === 'cloud' ? (
              <CloudNativeView
                onOpenLesson={openLesson}
                onOpenLab={() => openLab('docker-layers-cgroups')}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenSre={() => setRoute('sre')}
                onOpenPlayground={() => setRoute('playground')}
                onOpenPractices={() => setRoute('practices')}
                onOpenDevelopers={() => setRoute('developers')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
              />
            ) : route === 'security' ? (
              <SecurityEngineeringView
                onOpenLesson={openLesson}
                onOpenLab={openCyberLabs}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenSre={() => setRoute('sre')}
                onOpenPlayground={() => setRoute('playground')}
                onOpenCloud={() => setRoute('cloud')}
                onOpenAi={() => setRoute('ai')}
                onOpenNotes={() => setRoute('notes')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
              />
            ) : route === 'network' ? (
              <NetworkingEngineeringView
                onOpenLesson={openLesson}
                onOpenLab={openLab}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenSre={() => setRoute('sre')}
                onOpenPlayground={() => setRoute('playground')}
                onOpenCloud={() => setRoute('cloud')}
                onOpenSecurity={() => setRoute('security')}
                onOpenNotes={() => setRoute('notes')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
              />
            ) : route === 'testingeng' ? (
              <TestingEngineeringView
                onOpenLesson={openLesson}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenTestingLabs={openTestingLabs}
                onOpenDatabase={() => setRoute('database')}
                onOpenDistributed={() => setRoute('distributed')}
                onOpenSre={() => setRoute('sre')}
                onOpenSecurity={() => setRoute('security')}
                onOpenNotes={() => setRoute('notes')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
              />
            ) : route === 'softarch' ? (
              <SoftwareArchitectureView
                onOpenLesson={openLesson}
                onOpenLab={(labId) => openLab(labId as LabId)}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenPlayground={() => setRoute('playground')}
                onOpenDistributed={() => setRoute('distributed')}
                onOpenTesting={() => setRoute('testingeng')}
                onOpenNotes={() => setRoute('notes')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
              />
            ) : route === 'mobile' ? (
              <MobileEngineeringView
                onOpenLesson={openLesson}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenNetwork={() => setRoute('network')}
                onOpenSecurity={() => setRoute('security')}
                onOpenTesting={() => setRoute('testingeng')}
                onOpenNotes={() => setRoute('notes')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
              />
            ) : route === 'frontend' ? (
              <FrontendEngineeringView
                onOpenLesson={openLesson}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenNetwork={() => setRoute('network')}
                onOpenSecurity={() => setRoute('security')}
                onOpenTesting={() => setRoute('testingeng')}
                onOpenNotes={() => setRoute('notes')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
              />
            ) : route === 'backend' ? (
              <BackendEngineeringView
                onOpenLesson={openLesson}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenDatabase={() => setRoute('database')}
                onOpenSecurity={() => setRoute('security')}
                onOpenTesting={() => setRoute('testingeng')}
                onOpenNotes={() => setRoute('notes')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
              />
            ) : route === 'math' ? (
              <MathematicsEngineeringView
                onOpenLesson={openLesson}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenAlgorithms={() => setRoute('algorithms')}
                onOpenLanguage={() => setRoute('language')}
                onOpenSecurity={() => setRoute('security')}
                onOpenNotes={() => setRoute('notes')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
              />
            ) : route === 'embedded' ? (
              <EmbeddedEngineeringView
                onOpenLesson={openLesson}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenHardware={() => setRoute('hardware')}
                onOpenOs={() => setRoute('os')}
                onOpenNetwork={() => setRoute('network')}
                onOpenSecurity={() => setRoute('security')}
                onOpenNotes={() => setRoute('notes')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
              />
            ) : route === 'game' ? (
              <GameEngineeringView
                onOpenLesson={openLesson}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenHardware={() => setRoute('hardware')}
                onOpenOs={() => setRoute('os')}
                onOpenNetwork={() => setRoute('network')}
                onOpenAlgorithms={() => setRoute('algorithms')}
                onOpenSecurity={() => setRoute('security')}
                onOpenBackend={() => setRoute('backend')}
                onOpenNotes={() => setRoute('notes')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
              />
            ) : route === 'robotics' ? (
              <RoboticsEngineeringView
                onOpenLesson={openLesson}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenHardware={() => setRoute('hardware')}
                onOpenOs={() => setRoute('os')}
                onOpenNetwork={() => setRoute('network')}
                onOpenAlgorithms={() => setRoute('algorithms')}
                onOpenEmbedded={() => setRoute('embedded')}
                onOpenMath={() => setRoute('math')}
                onOpenAi={() => setRoute('ai')}
                onOpenSecurity={() => setRoute('security')}
                onOpenNotes={() => setRoute('notes')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
              />
            ) : route === 'distributed' ? (
              <DistributedEngineeringView
                onOpenLesson={openLesson}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenLab={(labId) => openLab(labId as LabId)}
                onOpenDatabase={() => setRoute('database')}
                onOpenNetwork={() => setRoute('network')}
                onOpenSre={() => setRoute('sre')}
                onOpenNotes={() => setRoute('notes')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
                onOpenPlayground={() => setRoute('playground')}
              />
            ) : route === 'hardware' ? (
              <HardwareEngineeringView
                onOpenLesson={openLesson}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenLab={(labId) => openLab(labId as LabId)}
                onOpenOs={() => setRoute('os')}
                onOpenLanguage={() => setRoute('language')}
                onOpenNotes={() => setRoute('notes')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
              />
            ) : route === 'algorithms' ? (
              <AlgorithmEngineeringView
                onOpenLesson={openLesson}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenLab={(labId) => openLab(labId as LabId)}
                onOpenDatabase={() => setRoute('database')}
                onOpenLanguage={() => setRoute('language')}
                onOpenNotes={() => setRoute('notes')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
              />
            ) : route === 'language' ? (
              <LanguageEngineeringView
                onOpenLesson={openLesson}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenOs={() => setRoute('os')}
                onOpenDatabase={() => setRoute('database')}
                onOpenNotes={() => setRoute('notes')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
                onOpenPlayground={() => setRoute('playground')}
              />
            ) : route === 'database' ? (
              <DatabaseEngineeringView
                onOpenLesson={openLesson}
                onOpenLab={openLab}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenData={() => setRoute('data')}
                onOpenSre={() => setRoute('sre')}
                onOpenSecurity={() => setRoute('security')}
                onOpenNotes={() => setRoute('notes')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
                onOpenPlayground={() => setRoute('playground')}
              />
            ) : route === 'os' ? (
              <OperatingSystemsView
                onOpenLesson={openLesson}
                onOpenLab={openLab}
                onOpenCase={openEngineeringCase}
                onOpenStudio={() => setRoute('studio')}
                onOpenSre={() => setRoute('sre')}
                onOpenPlayground={() => setRoute('playground')}
                onOpenCloud={() => setRoute('cloud')}
                onOpenSecurity={() => setRoute('security')}
                onOpenNetwork={() => setRoute('network')}
                onOpenNotes={() => setRoute('notes')}
                onOpenCurriculum={() => setRoute('curriculum')}
                onOpenInterviews={() => setRoute('interviews')}
              />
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
        onOpenTestingLabs={openTestingLabs}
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
