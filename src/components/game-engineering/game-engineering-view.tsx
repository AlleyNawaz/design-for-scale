import { useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  GAME_CHALLENGES,
  GAME_COURSE_MODULES,
  GAME_ENGINEERING_SIMULATION_LABEL,
  GAME_JOURNEY,
  GAME_LABS,
  GAME_LESSON_LINKS,
  GAME_PATHS,
  analyzeBottleneck,
  analyzeDrawCalls,
  analyzeFrameTime,
  attenuateAudio,
  calculateCapacity,
  calculateFrameBudget,
  calculateMemoryBudget,
  compareBroadNarrow,
  demonstrateShader,
  depthTest,
  detectCollision,
  estimateSnapshotBandwidth,
  exploreAnimation,
  exploreBackend,
  exploreEcs,
  exploreLighting,
  exploreNpcFsm,
  explorePipeline,
  exploreSceneGraph,
  exploreTelemetry,
  findPathAstar,
  generateWorld,
  loadGameEngineeringProgress,
  manageInterest,
  mapTexture,
  markGameLab,
  masteryFromGameEngineering,
  predictClient,
  projectPoint,
  reconcileServer,
  saveGameEngineeringProgress,
  simulateBehaviorTree,
  simulateLatency,
  simulateMatchmaking,
  simulatePacketLoss,
  simulateRigidBody,
  simulateRollback,
  simulateStreaming,
  simulateTimestep,
  spatialHash,
  transform2d,
  transform3d,
  visualizeGameLoop,
  type GameEngineeringProgress,
  type GameLabId,
  type GameLabResult,
} from '@/domain/game-engineering';

const SECTIONS = [
  'Learn',
  'Loop',
  'Engine',
  'Graphics',
  'Sim',
  'AI',
  'Net',
  'Online',
  'Perf',
  'Paths',
  'Interview',
  'Sources',
] as const;

type Section = (typeof SECTIONS)[number];

function LabFrame({
  title,
  objective,
  expected,
  children,
  result,
  onReset,
}: {
  title: string;
  objective: string;
  expected: string;
  children: ReactNode;
  result: GameLabResult | null;
  onReset: () => void;
}) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="mt-1 max-w-[72ch] text-xs text-[var(--text-secondary)]">{objective}</p>
          <p className="mt-1 max-w-[72ch] text-xs text-[var(--text-muted)]">Expected: {expected}</p>
        </div>
        <Button size="sm" variant="secondary" onClick={onReset} aria-label={`Reset ${title}`}>
          Reset
        </Button>
      </div>
      <p className="mt-2 text-xs text-[var(--text-muted)]">{GAME_ENGINEERING_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
      {result ? (
        <div className="mt-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3 text-xs" role="status">
          <p className="font-medium">{result.ok ? result.output : result.error}</p>
          <p className="mt-1 text-[var(--text-muted)]">{result.exact ? 'Exact teaching result.' : 'Approximate or derived teaching result. Not a measured engine or network capture.'}</p>
          <ol className="mt-2 list-decimal pl-4">
            {result.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      ) : null}
    </section>
  );
}

function readInput(id: string, fallback: string): string {
  return (document.getElementById(id) as HTMLInputElement | HTMLSelectElement | null)?.value ?? fallback;
}

function num(id: string, fallback: string): number {
  return Number(readInput(id, fallback));
}

export function GameEngineeringView({
  onOpenLesson,
  onOpenCase,
  onOpenStudio,
  onOpenHardware,
  onOpenOs,
  onOpenNetwork,
  onOpenAlgorithms,
  onOpenSecurity,
  onOpenBackend,
  onOpenNotes,
  onOpenCurriculum,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenHardware: () => void;
  onOpenOs: () => void;
  onOpenNetwork: () => void;
  onOpenAlgorithms: () => void;
  onOpenSecurity: () => void;
  onOpenBackend: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [moduleId, setModuleId] = useState(GAME_COURSE_MODULES[0].id);
  const [progress, setProgress] = useState<GameEngineeringProgress>(() => loadGameEngineeringProgress());
  const mastery = masteryFromGameEngineering(progress);
  const persist = (next: GameEngineeringProgress) => {
    setProgress(next);
    saveGameEngineeringProgress(next);
  };
  const complete = (id: GameLabId) => persist(markGameLab(progress, id));
  const active = GAME_COURSE_MODULES.find((item) => item.id === moduleId) ?? GAME_COURSE_MODULES[0];

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Game Development Engineering: From Game Loops to Multiplayer Game Infrastructure</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Study game loops, engines, graphics, physics, game AI, multiplayer networking, and live operations. {GAME_ENGINEERING_SIMULATION_LABEL}
            </p>
          </div>
          <Badge tone="neutral">Local evidence {mastery.score}/{mastery.max} {mastery.label}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Game sections">
          {SECTIONS.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={section === item}
              onClick={() => setSection(item)}
              className={`pressable rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-medium ${
                section === item
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-4 text-sm">
          {section === 'Learn' ? (
            <>
              <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                <h2 className="text-sm font-semibold">Learning journey</h2>
                <ul className="mt-2 list-disc pl-5 text-xs text-[var(--text-secondary)]">
                  {GAME_JOURNEY.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap gap-2">
                  {GAME_COURSE_MODULES.map((item) => (
                    <Button key={item.id} size="sm" variant={item.id === moduleId ? 'primary' : 'secondary'} onClick={() => setModuleId(item.id)}>
                      {item.title}
                    </Button>
                  ))}
                </div>
              </section>
              <article className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                <h2 className="text-base font-semibold">{active.title}</h2>
                <p className="mt-2 text-[var(--text-secondary)]">{active.simple}</p>
                {active.technical.split('\n\n').map((paragraph) => (
                  <p key={paragraph} className="mt-2 max-w-[80ch] text-[var(--text-secondary)]">{paragraph}</p>
                ))}
                <p className="mt-3 text-xs font-medium">Teaching diagram</p>
                <ol className="mt-1 flex flex-wrap gap-2" aria-label={`${active.title} diagram`}>
                  {active.diagram.map((step, index) => (
                    <li key={`${step}-${index}`} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-2 py-1 font-mono text-xs">
                      {index + 1}. {step}
                    </li>
                  ))}
                </ol>
                <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{active.code}</pre>
                <p className="mt-2 text-xs">Example: {active.example}</p>
                <p className="mt-1 text-xs">Use case: {active.useCase}</p>
                <p className="mt-2 text-xs font-medium">Worked steps</p>
                <ol className="mt-1 list-decimal pl-5 text-xs text-[var(--text-secondary)]">
                  {active.steps.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
                <p className="mt-2 text-xs">Exercise: {active.exercise}</p>
                <p className="mt-1 text-xs">Check: {active.assessment}</p>
                <p className="mt-1 text-xs">Interview: {active.interview}</p>
                <p className="mt-1 text-xs">Reading: {active.reading}</p>
                <p className="mt-1 text-xs">Connections: {active.connections}</p>
                <ul className="mt-2 list-disc pl-5 text-xs text-[var(--text-secondary)]">
                  {active.objectives.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <ul className="mt-2 list-disc pl-5 text-xs text-[var(--text-secondary)]">
                  {active.terms.map((item) => (
                    <li key={item.term}>{item.term}: {item.meaning}</li>
                  ))}
                </ul>
                <ul className="mt-2 list-disc pl-5 text-xs text-[var(--text-secondary)]">
                  {active.mistakes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap gap-2">
                  {active.prerequisites.map((id) => (
                    <Button key={id} size="sm" variant="secondary" onClick={() => onOpenLesson(id)}>{id}</Button>
                  ))}
                </div>
              </article>
              <div className="flex flex-wrap gap-2">
                {GAME_LESSON_LINKS.map((lesson) => (
                  <Button key={lesson.id} size="sm" variant="secondary" onClick={() => onOpenLesson(lesson.id)}>
                    {lesson.id} {lesson.title}
                  </Button>
                ))}
                <Button size="sm" variant="secondary" onClick={onOpenHardware}>Hardware route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenOs}>OS route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenNetwork}>Network route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenAlgorithms}>Algorithms route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenSecurity}>Security route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenBackend}>Backend route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenCurriculum}>Curriculum</Button>
                <Button size="sm" variant="secondary" onClick={onOpenNotes}>Notes</Button>
              </div>
            </>
          ) : null}
          {section === 'Loop' ? <LoopLabs onComplete={complete} /> : null}
          {section === 'Engine' ? <EngineLabs onComplete={complete} /> : null}
          {section === 'Graphics' ? <GraphicsLabs onComplete={complete} /> : null}
          {section === 'Sim' ? <SimLabs onComplete={complete} /> : null}
          {section === 'AI' ? <AiLabs onComplete={complete} /> : null}
          {section === 'Net' ? <NetLabs onComplete={complete} /> : null}
          {section === 'Online' ? <OnlineLabs onComplete={complete} /> : null}
          {section === 'Perf' ? <PerfLabs onComplete={complete} /> : null}
          {section === 'Paths' ? (
            <ul className="grid gap-2">
              {GAME_PATHS.map((path) => (
                <li key={path.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3 text-xs">
                  <p className="font-medium">{path.title}</p>
                  <p>{path.lessonIds.join(', ')}</p>
                </li>
              ))}
            </ul>
          ) : null}
          {section === 'Interview' ? (
            <div className="grid gap-3">
              {GAME_CHALLENGES.map((challenge) => (
                <section key={challenge.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                  <h2 className="text-sm font-semibold">{challenge.title}</h2>
                  <ul className="mt-2 list-disc pl-5 text-xs">{challenge.requirements.map((item) => <li key={item}>{item}</li>)}</ul>
                </section>
              ))}
              <Button size="sm" variant="secondary" onClick={onOpenInterviews}>Open interviews</Button>
              <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-game-shooter-hypothetical')}>Open a game case</Button>
              <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Studio</Button>
            </div>
          ) : null}
          {section === 'Sources' ? (
            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4 text-xs">
              <h2 className="text-sm font-semibold">Sources and limits</h2>
              <p className="mt-2">Published lessons LES-001, LES-010, LES-016, LES-018, LES-021, LES-022, LES-025, LES-026, LES-032, LES-036, LES-071, LES-073, LES-079, LES-086, LES-096, LES-110, and LES-114 remain the canonical hardware, programming, mathematics, algorithm, OS, networking, backend, HLD, SRE, and security lessons. The hardware, OS, network, algorithm, security, and backend routes stay in place.</p>
              <p className="mt-2">Laboratories do not run Unity, Unreal Engine, Godot, Vulkan, Direct3D, Metal, a native GPU, a live multiplayer server, or a measured game benchmark. Educational content is not certification. Security teaching stays defensive and does not include bypass instructions.</p>
              <p className="mt-2">Implemented laboratories: {GAME_LABS.length}.</p>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function LoopLabs({ onComplete }: { onComplete: (id: GameLabId) => void }) {
  const [loop, setLoop] = useState<GameLabResult | null>(null);
  const [step, setStep] = useState<GameLabResult | null>(null);
  const [frame, setFrame] = useState<GameLabResult | null>(null);
  return (
    <>
      <LabFrame title="Game Loop Visualizer" objective="Walk input, update, and render for a chosen frame rate. This does not present a real swapchain." expected="60 FPS produces a 16.6667 ms teaching budget. A paused loop is rejected." result={loop} onReset={() => setLoop(null)}>
        <label className="text-xs">FPS<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="60" id="game-loop-fps" aria-label="Game loop frame rate" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setLoop(visualizeGameLoop(num('game-loop-fps', '60'), false)); onComplete('game-loop'); }}>Run game loop</Button>
        <Button size="sm" onClick={() => { setLoop(visualizeGameLoop(60, false)); onComplete('game-loop'); }}>Run 60 FPS loop</Button>
        <Button size="sm" variant="secondary" onClick={() => setLoop(visualizeGameLoop(60, true))}>Pause the loop</Button>
      </LabFrame>
      <LabFrame title="Fixed versus Variable Timestep Simulator" objective="Separate render rate from simulation rate." expected="A 120 FPS render with 60 Hz simulation and an 8.333 ms frame runs 0 simulation steps and keeps leftover time. A hitch uses a large variable step." result={step} onReset={() => setStep(null)}>
        <label className="text-xs">Mode<select className="ml-2 rounded border px-2 py-1" defaultValue="fixed" id="game-step-mode" aria-label="Timestep mode"><option value="fixed">fixed</option><option value="variable">variable</option></select></label>
        <label className="text-xs">Render FPS<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="120" id="game-step-fps" aria-label="Render frames per second" /></label>
        <label className="text-xs">Sim Hz<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="60" id="game-step-hz" aria-label="Simulation hertz" /></label>
        <label className="text-xs">Frame ms<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="8.333" id="game-step-ms" aria-label="Frame time milliseconds" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setStep(simulateTimestep(readInput('game-step-mode', 'fixed') as 'fixed' | 'variable', num('game-step-fps', '120'), num('game-step-hz', '60'), num('game-step-ms', '8.333'))); onComplete('timestep'); }}>Simulate timestep</Button>
        <Button size="sm" onClick={() => { setStep(simulateTimestep('fixed', 120, 60, 16.667)); onComplete('timestep'); }}>Fixed 16.667 ms frame</Button>
        <Button size="sm" variant="secondary" onClick={() => setStep(simulateTimestep('variable', 30, 60, 80))}>Show variable hitch</Button>
      </LabFrame>
      <LabFrame title="Frame-Time Analyzer" objective="Compare overlapped CPU and GPU teaching times with a frame budget." expected="8 ms CPU and 12 ms GPU at 60 FPS fit the 16.6667 ms budget. 20 ms GPU exceeds it." result={frame} onReset={() => setFrame(null)}>
        <label className="text-xs">CPU ms<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="8" id="game-frame-cpu" aria-label="CPU frame milliseconds" /></label>
        <label className="text-xs">GPU ms<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="12" id="game-frame-gpu" aria-label="GPU frame milliseconds" /></label>
        <label className="text-xs">Target FPS<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="60" id="game-frame-fps" aria-label="Target frames per second" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setFrame(analyzeFrameTime(num('game-frame-cpu', '8'), num('game-frame-gpu', '12'), num('game-frame-fps', '60'))); onComplete('frame-time'); }}>Analyze frame time</Button>
        <Button size="sm" onClick={() => { setFrame(analyzeFrameTime(8, 12, 60)); onComplete('frame-time'); }}>Analyze 8 and 12 ms</Button>
        <Button size="sm" variant="secondary" onClick={() => setFrame(analyzeFrameTime(8, 20, 60))}>Reject over-budget frame</Button>
      </LabFrame>
    </>
  );
}

function EngineLabs({ onComplete }: { onComplete: (id: GameLabId) => void }) {
  const [ecs, setEcs] = useState<GameLabResult | null>(null);
  const [scene, setScene] = useState<GameLabResult | null>(null);
  return (
    <>
      <LabFrame title="Entity Component System Explorer" objective="Count entities that have both position and velocity." expected="10 entities with 8 positions and 6 velocities yield 6 movers. A component count above the entity count is rejected." result={ecs} onReset={() => setEcs(null)}>
        <label className="text-xs">Entities<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="10" id="game-ecs-entities" aria-label="ECS entity count" /></label>
        <label className="text-xs">Positions<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="8" id="game-ecs-pos" aria-label="Position component count" /></label>
        <label className="text-xs">Velocities<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="6" id="game-ecs-vel" aria-label="Velocity component count" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setEcs(exploreEcs(num('game-ecs-entities', '10'), num('game-ecs-pos', '8'), num('game-ecs-vel', '6'))); onComplete('ecs'); }}>Explore ECS</Button>
        <Button size="sm" onClick={() => { setEcs(exploreEcs(10, 8, 6)); onComplete('ecs'); }}>Count 6 movers</Button>
        <Button size="sm" variant="secondary" onClick={() => setEcs(exploreEcs(4, 5, 2))}>Reject extra components</Button>
      </LabFrame>
      <LabFrame title="Scene Graph Explorer" objective="Add a child local X to a parent X." expected="Parent 10 and local 3 produce world X 13." result={scene} onReset={() => setScene(null)}>
        <label className="text-xs">Parent X<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="10" id="game-scene-parent" aria-label="Scene parent X" /></label>
        <label className="text-xs">Child local X<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="3" id="game-scene-child" aria-label="Scene child local X" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setScene(exploreSceneGraph(num('game-scene-parent', '10'), num('game-scene-child', '3'))); onComplete('scene-graph'); }}>Compose scene X</Button>
        <Button size="sm" onClick={() => { setScene(exploreSceneGraph(10, 3)); onComplete('scene-graph'); }}>Compose 10 and 3</Button>
        <Button size="sm" variant="secondary" onClick={() => setScene(exploreSceneGraph(2000, 1))}>Reject out-of-range parent</Button>
      </LabFrame>
    </>
  );
}

function GraphicsLabs({ onComplete }: { onComplete: (id: GameLabId) => void }) {
  const [two, setTwo] = useState<GameLabResult | null>(null);
  const [three, setThree] = useState<GameLabResult | null>(null);
  const [proj, setProj] = useState<GameLabResult | null>(null);
  const [pipe, setPipe] = useState<GameLabResult | null>(null);
  const [shader, setShader] = useState<GameLabResult | null>(null);
  const [depth, setDepth] = useState<GameLabResult | null>(null);
  const [draws, setDraws] = useState<GameLabResult | null>(null);
  const [light, setLight] = useState<GameLabResult | null>(null);
  const [tex, setTex] = useState<GameLabResult | null>(null);
  return (
    <>
      <LabFrame title="2D Coordinate Transformation Lab" objective="Scale, rotate, then translate a 2D point." expected="Point (1, 0) scaled by 2, rotated 90 degrees, and translated by (3, 4) becomes (3, 6)." result={two} onReset={() => setTwo(null)}>
        <label className="text-xs">X<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="1" id="game-2d-x" aria-label="2D point X" /></label>
        <label className="text-xs">Y<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0" id="game-2d-y" aria-label="2D point Y" /></label>
        <label className="text-xs">TX<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="3" id="game-2d-tx" aria-label="2D translate X" /></label>
        <label className="text-xs">TY<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="4" id="game-2d-ty" aria-label="2D translate Y" /></label>
        <label className="text-xs">Degrees<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="90" id="game-2d-deg" aria-label="2D rotation degrees" /></label>
        <label className="text-xs">Scale<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="2" id="game-2d-scale" aria-label="2D scale" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setTwo(transform2d(num('game-2d-x', '1'), num('game-2d-y', '0'), num('game-2d-tx', '3'), num('game-2d-ty', '4'), num('game-2d-deg', '90'), num('game-2d-scale', '2'))); onComplete('transform-2d'); }}>Transform 2D point</Button>
        <Button size="sm" onClick={() => { setTwo(transform2d(1, 0, 3, 4, 90, 2)); onComplete('transform-2d'); }}>Transform worked example</Button>
        <Button size="sm" variant="secondary" onClick={() => setTwo(transform2d(1, 0, 0, 0, 0, 0))}>Reject zero scale</Button>
      </LabFrame>
      <LabFrame title="3D Transformation Workbench" objective="Scale, yaw around Y, then translate a 3D point." expected="Point (1, 0, 0) with no scale or yaw and translation (0, 2, 0) becomes (1, 2, 0). A yaw of 90 degrees is also available." result={three} onReset={() => setThree(null)}>
        <label className="text-xs">X<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="1" id="game-3d-x" aria-label="3D point X" /></label>
        <label className="text-xs">Y<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0" id="game-3d-y" aria-label="3D point Y" /></label>
        <label className="text-xs">Z<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0" id="game-3d-z" aria-label="3D point Z" /></label>
        <label className="text-xs">TX<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0" id="game-3d-tx" aria-label="3D translate X" /></label>
        <label className="text-xs">TY<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="2" id="game-3d-ty" aria-label="3D translate Y" /></label>
        <label className="text-xs">TZ<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0" id="game-3d-tz" aria-label="3D translate Z" /></label>
        <label className="text-xs">Yaw<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0" id="game-3d-yaw" aria-label="3D yaw degrees" /></label>
        <label className="text-xs">Scale<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="1" id="game-3d-scale" aria-label="3D scale" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setThree(transform3d(num('game-3d-x', '1'), num('game-3d-y', '0'), num('game-3d-z', '0'), num('game-3d-tx', '0'), num('game-3d-ty', '2'), num('game-3d-tz', '0'), num('game-3d-yaw', '0'), num('game-3d-scale', '1'))); onComplete('transform-3d'); }}>Transform 3D point</Button>
        <Button size="sm" onClick={() => { setThree(transform3d(1, 0, 0, 0, 2, 0, 0, 1)); onComplete('transform-3d'); }}>Translate by Y 2</Button>
        <Button size="sm" variant="secondary" onClick={() => setThree(transform3d(1, 0, 0, 0, 0, 0, 90, 1))}>Yaw 90 degrees</Button>
      </LabFrame>
      <LabFrame title="Camera Projection Simulator" objective="Project a view-space point with a teaching perspective divide." expected="(0, 0, 1) with 90 degree FOV and aspect 1 maps to NDC (0, 0). A point behind the camera is rejected." result={proj} onReset={() => setProj(null)}>
        <label className="text-xs">X<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0" id="game-proj-x" aria-label="Projection X" /></label>
        <label className="text-xs">Y<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0" id="game-proj-y" aria-label="Projection Y" /></label>
        <label className="text-xs">Z<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="1" id="game-proj-z" aria-label="Projection Z" /></label>
        <label className="text-xs">FOV<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="90" id="game-proj-fov" aria-label="Projection field of view" /></label>
        <label className="text-xs">Aspect<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="1" id="game-proj-aspect" aria-label="Projection aspect" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setProj(projectPoint(num('game-proj-x', '0'), num('game-proj-y', '0'), num('game-proj-z', '1'), num('game-proj-fov', '90'), num('game-proj-aspect', '1'))); onComplete('projection'); }}>Project point</Button>
        <Button size="sm" onClick={() => { setProj(projectPoint(0, 0, 1, 90, 1)); onComplete('projection'); }}>Project origin depth</Button>
        <Button size="sm" variant="secondary" onClick={() => setProj(projectPoint(0, 0, 0.05, 90, 1))}>Reject near-zero Z</Button>
      </LabFrame>
      <LabFrame title="Rendering Pipeline Explorer" objective="Walk teaching pipeline stages from vertex to present." expected="The fragment stage follows vertex, assemble, and rasterize. An unknown stage is rejected." result={pipe} onReset={() => setPipe(null)}>
        <label className="text-xs">Stage<select className="ml-2 rounded border px-2 py-1" defaultValue="fragment" id="game-pipe-stage" aria-label="Pipeline stage"><option value="vertex">vertex</option><option value="assemble">assemble</option><option value="rasterize">rasterize</option><option value="fragment">fragment</option><option value="depth">depth</option><option value="blend">blend</option><option value="present">present</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setPipe(explorePipeline(readInput('game-pipe-stage', 'fragment'))); onComplete('pipeline'); }}>Walk pipeline</Button>
        <Button size="sm" onClick={() => { setPipe(explorePipeline('fragment')); onComplete('pipeline'); }}>Walk to fragment</Button>
        <Button size="sm" variant="secondary" onClick={() => setPipe(explorePipeline('mesh-shader-magic'))}>Reject unknown stage</Button>
      </LabFrame>
      <LabFrame title="Vertex and Fragment Shader Demonstrator" objective="Pass a clip X and write a constant tint." expected="Vertex X 0.5 and tint 0.25 produce clip X 0.5 and fragment 0.25. A tint outside 0 to 1 is rejected." result={shader} onReset={() => setShader(null)}>
        <label className="text-xs">Vertex X<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0.5" id="game-shader-x" aria-label="Shader vertex X" /></label>
        <label className="text-xs">Tint<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0.25" id="game-shader-tint" aria-label="Shader tint" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setShader(demonstrateShader(num('game-shader-x', '0.5'), num('game-shader-tint', '0.25'))); onComplete('shader'); }}>Run teaching shader</Button>
        <Button size="sm" onClick={() => { setShader(demonstrateShader(0.5, 0.25)); onComplete('shader'); }}>Shade 0.5 and 0.25</Button>
        <Button size="sm" variant="secondary" onClick={() => setShader(demonstrateShader(0.5, 1.5))}>Reject invalid tint</Button>
      </LabFrame>
      <LabFrame title="Depth Buffer Simulator" objective="Keep the nearer fragment under a less-than test." expected="Incoming 0.2 against stored 0.6 keeps 0.2. Equal depths fail the test." result={depth} onReset={() => setDepth(null)}>
        <label className="text-xs">Stored<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0.6" id="game-depth-stored" aria-label="Stored depth" /></label>
        <label className="text-xs">Incoming<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0.2" id="game-depth-in" aria-label="Incoming depth" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setDepth(depthTest(num('game-depth-stored', '0.6'), num('game-depth-in', '0.2'))); onComplete('depth'); }}>Run depth test</Button>
        <Button size="sm" onClick={() => { setDepth(depthTest(0.6, 0.2)); onComplete('depth'); }}>Keep nearer 0.2</Button>
        <Button size="sm" variant="secondary" onClick={() => setDepth(depthTest(0.4, 0.4))}>Reject equal depth</Button>
      </LabFrame>
      <LabFrame title="Draw Call and Batching Analyzer" objective="Count teaching draw calls with and without batching." expected="200 batched objects produce 2 draw calls. 5001 unbatched objects exceed the teaching budget." result={draws} onReset={() => setDraws(null)}>
        <label className="text-xs">Objects<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="200" id="game-draw-objects" aria-label="Draw object count" /></label>
        <label className="text-xs">Batched<select className="ml-2 rounded border px-2 py-1" defaultValue="yes" id="game-draw-batch" aria-label="Draw batching"><option value="yes">yes</option><option value="no">no</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setDraws(analyzeDrawCalls(num('game-draw-objects', '200'), readInput('game-draw-batch', 'yes') === 'yes')); onComplete('draw-calls'); }}>Count draw calls</Button>
        <Button size="sm" onClick={() => { setDraws(analyzeDrawCalls(200, true)); onComplete('draw-calls'); }}>Batch 200 objects</Button>
        <Button size="sm" variant="secondary" onClick={() => setDraws(analyzeDrawCalls(5001, false))}>Reject unbatched flood</Button>
      </LabFrame>
      <LabFrame title="Lighting and Material Explorer" objective="Compute Lambert diffuse from N dot L and albedo." expected="N dot L 0.5 and albedo 0.8 produce Lambert 0.4. A negative dot product contributes zero." result={light} onReset={() => setLight(null)}>
        <label className="text-xs">N dot L<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0.5" id="game-light-n" aria-label="Lighting N dot L" /></label>
        <label className="text-xs">Albedo<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0.8" id="game-light-a" aria-label="Lighting albedo" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setLight(exploreLighting(num('game-light-n', '0.5'), num('game-light-a', '0.8'))); onComplete('lighting'); }}>Compute Lambert</Button>
        <Button size="sm" onClick={() => { setLight(exploreLighting(0.5, 0.8)); onComplete('lighting'); }}>Light 0.5 and 0.8</Button>
        <Button size="sm" variant="secondary" onClick={() => setLight(exploreLighting(-0.4, 0.8))}>Face away from light</Button>
      </LabFrame>
      <LabFrame title="Texture Mapping Demonstrator" objective="Sample a UV inside the 0 to 1 teaching range." expected="UV (0.25, 0.75) samples. UV (1.2, 0.5) is rejected until a wrap mode is chosen." result={tex} onReset={() => setTex(null)}>
        <label className="text-xs">U<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0.25" id="game-tex-u" aria-label="Texture U" /></label>
        <label className="text-xs">V<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0.75" id="game-tex-v" aria-label="Texture V" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setTex(mapTexture(num('game-tex-u', '0.25'), num('game-tex-v', '0.75'))); onComplete('texture'); }}>Sample UV</Button>
        <Button size="sm" onClick={() => { setTex(mapTexture(0.25, 0.75)); onComplete('texture'); }}>Sample 0.25, 0.75</Button>
        <Button size="sm" variant="secondary" onClick={() => setTex(mapTexture(1.2, 0.5))}>Reject UV outside range</Button>
      </LabFrame>
    </>
  );
}

function SimLabs({ onComplete }: { onComplete: (id: GameLabId) => void }) {
  const [anim, setAnim] = useState<GameLabResult | null>(null);
  const [phys, setPhys] = useState<GameLabResult | null>(null);
  const [hit, setHit] = useState<GameLabResult | null>(null);
  const [phase, setPhase] = useState<GameLabResult | null>(null);
  const [hash, setHash] = useState<GameLabResult | null>(null);
  return (
    <>
      <LabFrame title="Skeletal Animation State Explorer" objective="Apply a gameplay event to an animation state." expected="idle plus move becomes walk. jump from idle is valid. stop from idle is rejected." result={anim} onReset={() => setAnim(null)}>
        <label className="text-xs">State<select className="ml-2 rounded border px-2 py-1" defaultValue="idle" id="game-anim-state" aria-label="Animation state"><option value="idle">idle</option><option value="walk">walk</option><option value="jump">jump</option></select></label>
        <label className="text-xs">Event<select className="ml-2 rounded border px-2 py-1" defaultValue="move" id="game-anim-event" aria-label="Animation event"><option value="move">move</option><option value="jump">jump</option><option value="stop">stop</option><option value="land">land</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setAnim(exploreAnimation(readInput('game-anim-state', 'idle'), readInput('game-anim-event', 'move'))); onComplete('animation'); }}>Apply animation event</Button>
        <Button size="sm" onClick={() => { setAnim(exploreAnimation('idle', 'move')); onComplete('animation'); }}>Idle to walk</Button>
        <Button size="sm" variant="secondary" onClick={() => setAnim(exploreAnimation('idle', 'stop'))}>Reject stop from idle</Button>
      </LabFrame>
      <LabFrame title="Rigid Body Physics Simulator" objective="Integrate gravity with semi-implicit Euler." expected="Y 10, velocity 0, gravity -10, and dt 0.02 produce y 9.996 and v -0.2. A dt above 0.05 is rejected." result={phys} onReset={() => setPhys(null)}>
        <label className="text-xs">Y<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="10" id="game-phys-y" aria-label="Physics Y" /></label>
        <label className="text-xs">Velocity<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0" id="game-phys-v" aria-label="Physics velocity" /></label>
        <label className="text-xs">Gravity<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="-10" id="game-phys-g" aria-label="Physics gravity" /></label>
        <label className="text-xs">dt<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0.02" id="game-phys-dt" aria-label="Physics timestep" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setPhys(simulateRigidBody(num('game-phys-y', '10'), num('game-phys-v', '0'), num('game-phys-g', '-10'), num('game-phys-dt', '0.02'))); onComplete('physics'); }}>Integrate body</Button>
        <Button size="sm" onClick={() => { setPhys(simulateRigidBody(10, 0, -10, 0.02)); onComplete('physics'); }}>Integrate worked example</Button>
        <Button size="sm" variant="secondary" onClick={() => setPhys(simulateRigidBody(10, 0, -10, 0.08))}>Reject unstable dt</Button>
      </LabFrame>
      <LabFrame title="Collision Detection Explorer" objective="Test two axis-aligned boxes." expected="Boxes at (0,0,2,2) and (1,1,2,2) overlap. Boxes at (0,0,1,1) and (3,3,1,1) do not." result={hit} onReset={() => setHit(null)}>
        <label className="text-xs">AX<input className="ml-2 w-12 rounded border px-2 py-1" defaultValue="0" id="game-hit-ax" aria-label="Box A X" /></label>
        <label className="text-xs">AY<input className="ml-2 w-12 rounded border px-2 py-1" defaultValue="0" id="game-hit-ay" aria-label="Box A Y" /></label>
        <label className="text-xs">AW<input className="ml-2 w-12 rounded border px-2 py-1" defaultValue="2" id="game-hit-aw" aria-label="Box A width" /></label>
        <label className="text-xs">AH<input className="ml-2 w-12 rounded border px-2 py-1" defaultValue="2" id="game-hit-ah" aria-label="Box A height" /></label>
        <label className="text-xs">BX<input className="ml-2 w-12 rounded border px-2 py-1" defaultValue="1" id="game-hit-bx" aria-label="Box B X" /></label>
        <label className="text-xs">BY<input className="ml-2 w-12 rounded border px-2 py-1" defaultValue="1" id="game-hit-by" aria-label="Box B Y" /></label>
        <label className="text-xs">BW<input className="ml-2 w-12 rounded border px-2 py-1" defaultValue="2" id="game-hit-bw" aria-label="Box B width" /></label>
        <label className="text-xs">BH<input className="ml-2 w-12 rounded border px-2 py-1" defaultValue="2" id="game-hit-bh" aria-label="Box B height" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setHit(detectCollision(num('game-hit-ax', '0'), num('game-hit-ay', '0'), num('game-hit-aw', '2'), num('game-hit-ah', '2'), num('game-hit-bx', '1'), num('game-hit-by', '1'), num('game-hit-bw', '2'), num('game-hit-bh', '2'))); onComplete('collision'); }}>Test AABB overlap</Button>
        <Button size="sm" onClick={() => { setHit(detectCollision(0, 0, 2, 2, 1, 1, 2, 2)); onComplete('collision'); }}>Detect overlap</Button>
        <Button size="sm" variant="secondary" onClick={() => setHit(detectCollision(0, 0, 1, 1, 3, 3, 1, 1))}>Show separated boxes</Button>
      </LabFrame>
      <LabFrame title="Broad-Phase and Narrow-Phase Comparison" objective="Compare naive pair counts with a teaching broad phase." expected="10 objects produce 45 naive pairs and 10 broad candidates." result={phase} onReset={() => setPhase(null)}>
        <label className="text-xs">Objects<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="10" id="game-phase-n" aria-label="Broad phase object count" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setPhase(compareBroadNarrow(num('game-phase-n', '10'))); onComplete('broad-narrow'); }}>Compare phases</Button>
        <Button size="sm" onClick={() => { setPhase(compareBroadNarrow(10)); onComplete('broad-narrow'); }}>Compare 10 objects</Button>
        <Button size="sm" variant="secondary" onClick={() => setPhase(compareBroadNarrow(1))}>Reject one object</Button>
      </LabFrame>
      <LabFrame title="Spatial Hashing Simulator" objective="Map a position to a cell." expected="Point (5.2, 3.1) with cell size 2 maps to cell (2, 1)." result={hash} onReset={() => setHash(null)}>
        <label className="text-xs">X<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="5.2" id="game-hash-x" aria-label="Spatial hash X" /></label>
        <label className="text-xs">Y<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="3.1" id="game-hash-y" aria-label="Spatial hash Y" /></label>
        <label className="text-xs">Cell<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="2" id="game-hash-cell" aria-label="Spatial hash cell size" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setHash(spatialHash(num('game-hash-x', '5.2'), num('game-hash-y', '3.1'), num('game-hash-cell', '2'))); onComplete('spatial-hash'); }}>Hash position</Button>
        <Button size="sm" onClick={() => { setHash(spatialHash(5.2, 3.1, 2)); onComplete('spatial-hash'); }}>Hash worked example</Button>
        <Button size="sm" variant="secondary" onClick={() => setHash(spatialHash(1, 1, 0))}>Reject zero cell</Button>
      </LabFrame>
    </>
  );
}

function AiLabs({ onComplete }: { onComplete: (id: GameLabId) => void }) {
  const [path, setPath] = useState<GameLabResult | null>(null);
  const [tree, setTree] = useState<GameLabResult | null>(null);
  const [fsm, setFsm] = useState<GameLabResult | null>(null);
  const [audio, setAudio] = useState<GameLabResult | null>(null);
  return (
    <>
      <LabFrame title="A* Pathfinding Workbench" objective="Search a 4 by 4 teaching grid with three blocked cells." expected="From (0,0) to (0,3) the path cost is 3. A start on a wall is rejected." result={path} onReset={() => setPath(null)}>
        <label className="text-xs">Start X<input className="ml-2 w-12 rounded border px-2 py-1" defaultValue="0" id="game-astar-sx" aria-label="A star start X" /></label>
        <label className="text-xs">Start Y<input className="ml-2 w-12 rounded border px-2 py-1" defaultValue="0" id="game-astar-sy" aria-label="A star start Y" /></label>
        <label className="text-xs">Goal X<input className="ml-2 w-12 rounded border px-2 py-1" defaultValue="0" id="game-astar-gx" aria-label="A star goal X" /></label>
        <label className="text-xs">Goal Y<input className="ml-2 w-12 rounded border px-2 py-1" defaultValue="3" id="game-astar-gy" aria-label="A star goal Y" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setPath(findPathAstar(num('game-astar-sx', '0'), num('game-astar-sy', '0'), num('game-astar-gx', '0'), num('game-astar-gy', '3'))); onComplete('astar'); }}>Find path</Button>
        <Button size="sm" onClick={() => { setPath(findPathAstar(0, 0, 0, 3)); onComplete('astar'); }}>Path to 0,3</Button>
        <Button size="sm" variant="secondary" onClick={() => setPath(findPathAstar(1, 1, 0, 3))}>Reject blocked start</Button>
      </LabFrame>
      <LabFrame title="Behavior Tree Simulator" objective="Select flee, attack, or patrol from health and visibility." expected="Health 80 with a visible enemy attacks. Health 0 is rejected." result={tree} onReset={() => setTree(null)}>
        <label className="text-xs">Sees enemy<select className="ml-2 rounded border px-2 py-1" defaultValue="yes" id="game-bt-see" aria-label="Behavior tree sees enemy"><option value="yes">yes</option><option value="no">no</option></select></label>
        <label className="text-xs">Health<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="80" id="game-bt-hp" aria-label="Behavior tree health" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setTree(simulateBehaviorTree(readInput('game-bt-see', 'yes') === 'yes', num('game-bt-hp', '80'))); onComplete('behavior-tree'); }}>Select action</Button>
        <Button size="sm" onClick={() => { setTree(simulateBehaviorTree(true, 80)); onComplete('behavior-tree'); }}>Attack visible enemy</Button>
        <Button size="sm" variant="secondary" onClick={() => setTree(simulateBehaviorTree(true, 0))}>Reject dead NPC</Button>
      </LabFrame>
      <LabFrame title="NPC State Machine Explorer" objective="Apply a declared NPC transition." expected="patrol plus see becomes chase. lose from patrol is rejected." result={fsm} onReset={() => setFsm(null)}>
        <label className="text-xs">State<select className="ml-2 rounded border px-2 py-1" defaultValue="patrol" id="game-fsm-state" aria-label="NPC state"><option value="patrol">patrol</option><option value="chase">chase</option><option value="flee">flee</option></select></label>
        <label className="text-xs">Event<select className="ml-2 rounded border px-2 py-1" defaultValue="see" id="game-fsm-event" aria-label="NPC event"><option value="see">see</option><option value="hit">hit</option><option value="lose">lose</option><option value="safe">safe</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setFsm(exploreNpcFsm(readInput('game-fsm-state', 'patrol'), readInput('game-fsm-event', 'see'))); onComplete('npc-fsm'); }}>Apply NPC event</Button>
        <Button size="sm" onClick={() => { setFsm(exploreNpcFsm('patrol', 'see')); onComplete('npc-fsm'); }}>Patrol to chase</Button>
        <Button size="sm" variant="secondary" onClick={() => setFsm(exploreNpcFsm('patrol', 'lose'))}>Reject lose from patrol</Button>
      </LabFrame>
      <LabFrame title="Audio Attenuation Simulator" objective="Compute inverse-distance gain." expected="Distance 4, reference 2, and max 20 produce gain 0.5. A max not greater than the reference is rejected." result={audio} onReset={() => setAudio(null)}>
        <label className="text-xs">Distance<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="4" id="game-audio-d" aria-label="Audio distance" /></label>
        <label className="text-xs">Reference<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="2" id="game-audio-ref" aria-label="Audio reference distance" /></label>
        <label className="text-xs">Max<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="20" id="game-audio-max" aria-label="Audio max distance" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setAudio(attenuateAudio(num('game-audio-d', '4'), num('game-audio-ref', '2'), num('game-audio-max', '20'))); onComplete('audio'); }}>Attenuate audio</Button>
        <Button size="sm" onClick={() => { setAudio(attenuateAudio(4, 2, 20)); onComplete('audio'); }}>Attenuate worked example</Button>
        <Button size="sm" variant="secondary" onClick={() => setAudio(attenuateAudio(4, 5, 5))}>Reject invalid max</Button>
      </LabFrame>
    </>
  );
}

function NetLabs({ onComplete }: { onComplete: (id: GameLabId) => void }) {
  const [lat, setLat] = useState<GameLabResult | null>(null);
  const [loss, setLoss] = useState<GameLabResult | null>(null);
  const [pred, setPred] = useState<GameLabResult | null>(null);
  const [rec, setRec] = useState<GameLabResult | null>(null);
  const [roll, setRoll] = useState<GameLabResult | null>(null);
  const [aoi, setAoi] = useState<GameLabResult | null>(null);
  return (
    <>
      <LabFrame title="Multiplayer Latency Simulator" objective="Split RTT into a teaching one-way delay and a tick period." expected="RTT 80 ms and 20 Hz produce one way 40 ms and tick 50 ms." result={lat} onReset={() => setLat(null)}>
        <label className="text-xs">RTT ms<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="80" id="game-lat-rtt" aria-label="Latency RTT milliseconds" /></label>
        <label className="text-xs">Tick Hz<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="20" id="game-lat-hz" aria-label="Latency tick rate" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setLat(simulateLatency(num('game-lat-rtt', '80'), num('game-lat-hz', '20'))); onComplete('latency'); }}>Simulate latency</Button>
        <Button size="sm" onClick={() => { setLat(simulateLatency(80, 20)); onComplete('latency'); }}>Split 80 ms RTT</Button>
        <Button size="sm" variant="secondary" onClick={() => setLat(simulateLatency(80, 0))}>Reject zero tick rate</Button>
      </LabFrame>
      <LabFrame title="Packet Loss and Jitter Simulator" objective="Count delivered packets and record supplied jitter." expected="100 sent and 5 lost deliver 95 packets at 5 percent loss." result={loss} onReset={() => setLoss(null)}>
        <label className="text-xs">Sent<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="100" id="game-loss-sent" aria-label="Packets sent" /></label>
        <label className="text-xs">Lost<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="5" id="game-loss-lost" aria-label="Packets lost" /></label>
        <label className="text-xs">Jitter ms<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="12" id="game-loss-jit" aria-label="Packet jitter milliseconds" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setLoss(simulatePacketLoss(num('game-loss-sent', '100'), num('game-loss-lost', '5'), num('game-loss-jit', '12'))); onComplete('packet-loss'); }}>Count loss</Button>
        <Button size="sm" onClick={() => { setLoss(simulatePacketLoss(100, 5, 12)); onComplete('packet-loss'); }}>Count 5 lost</Button>
        <Button size="sm" variant="secondary" onClick={() => setLoss(simulatePacketLoss(10, 12, 1))}>Reject lost above sent</Button>
      </LabFrame>
      <LabFrame title="Client Prediction Simulator" objective="Apply local input immediately and show the later server X." expected="Local X 10 plus input 2 predicts 12." result={pred} onReset={() => setPred(null)}>
        <label className="text-xs">Local X<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="10" id="game-pred-x" aria-label="Predicted local X" /></label>
        <label className="text-xs">Input DX<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="2" id="game-pred-dx" aria-label="Prediction input" /></label>
        <label className="text-xs">Server X<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="11" id="game-pred-sx" aria-label="Prediction server X" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setPred(predictClient(num('game-pred-x', '10'), num('game-pred-dx', '2'), num('game-pred-sx', '11'))); onComplete('prediction'); }}>Predict locally</Button>
        <Button size="sm" onClick={() => { setPred(predictClient(10, 2, 11)); onComplete('prediction'); }}>Predict 10 plus 2</Button>
        <Button size="sm" variant="secondary" onClick={() => setPred(predictClient(10, 80, 11))}>Reject huge input</Button>
      </LabFrame>
      <LabFrame title="Server Reconciliation Demonstrator" objective="Compare predicted X with authoritative server X." expected="Predicted 12 and server 11.5 with threshold 1 reconcile. A 3 unit error exceeds threshold 1." result={rec} onReset={() => setRec(null)}>
        <label className="text-xs">Predicted X<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="12" id="game-rec-p" aria-label="Reconciliation predicted X" /></label>
        <label className="text-xs">Server X<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="11.5" id="game-rec-s" aria-label="Reconciliation server X" /></label>
        <label className="text-xs">Threshold<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="1" id="game-rec-t" aria-label="Reconciliation threshold" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setRec(reconcileServer(num('game-rec-p', '12'), num('game-rec-s', '11.5'), num('game-rec-t', '1'))); onComplete('reconciliation'); }}>Reconcile</Button>
        <Button size="sm" onClick={() => { setRec(reconcileServer(12, 11.5, 1)); onComplete('reconciliation'); }}>Reconcile small error</Button>
        <Button size="sm" variant="secondary" onClick={() => setRec(reconcileServer(12, 9, 1))}>Reject large error</Button>
      </LabFrame>
      <LabFrame title="Rollback Networking Simulator" objective="Resimulate when remote input arrives late." expected="Local frame 20 and remote frame 16 with max 8 roll back 4 frames. A 12 frame delay with max 8 is rejected." result={roll} onReset={() => setRoll(null)}>
        <label className="text-xs">Local frame<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="20" id="game-roll-l" aria-label="Rollback local frame" /></label>
        <label className="text-xs">Remote frame<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="16" id="game-roll-r" aria-label="Rollback remote frame" /></label>
        <label className="text-xs">Max rollback<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="8" id="game-roll-m" aria-label="Rollback max frames" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setRoll(simulateRollback(num('game-roll-l', '20'), num('game-roll-r', '16'), num('game-roll-m', '8'))); onComplete('rollback'); }}>Simulate rollback</Button>
        <Button size="sm" onClick={() => { setRoll(simulateRollback(20, 16, 8)); onComplete('rollback'); }}>Rollback 4 frames</Button>
        <Button size="sm" variant="secondary" onClick={() => setRoll(simulateRollback(20, 8, 8))}>Reject long delay</Button>
      </LabFrame>
      <LabFrame title="Multiplayer Interest Management Explorer" objective="Replicate an entity only inside the interest radius." expected="Player 0 and entity 4 with radius 5 replicate. Distance 9 with radius 5 is outside interest." result={aoi} onReset={() => setAoi(null)}>
        <label className="text-xs">Player X<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0" id="game-aoi-p" aria-label="Interest player X" /></label>
        <label className="text-xs">Entity X<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="4" id="game-aoi-e" aria-label="Interest entity X" /></label>
        <label className="text-xs">Radius<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="5" id="game-aoi-r" aria-label="Interest radius" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setAoi(manageInterest(num('game-aoi-p', '0'), num('game-aoi-e', '4'), num('game-aoi-r', '5'))); onComplete('interest'); }}>Check interest</Button>
        <Button size="sm" onClick={() => { setAoi(manageInterest(0, 4, 5)); onComplete('interest'); }}>Replicate nearby entity</Button>
        <Button size="sm" variant="secondary" onClick={() => setAoi(manageInterest(0, 9, 5))}>Reject far entity</Button>
      </LabFrame>
    </>
  );
}

function OnlineLabs({ onComplete }: { onComplete: (id: GameLabId) => void }) {
  const [mm, setMm] = useState<GameLabResult | null>(null);
  const [cap, setCap] = useState<GameLabResult | null>(null);
  const [back, setBack] = useState<GameLabResult | null>(null);
  const [tel, setTel] = useState<GameLabResult | null>(null);
  const [band, setBand] = useState<GameLabResult | null>(null);
  return (
    <>
      <LabFrame title="Matchmaking Simulator" objective="Match players when skill delta fits the widening queue window." expected="Skills 1000 and 1040 with max delta 50 and wait 0 match. A 200 delta with the same window fails." result={mm} onReset={() => setMm(null)}>
        <label className="text-xs">Skill A<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1000" id="game-mm-a" aria-label="Match skill A" /></label>
        <label className="text-xs">Skill B<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1040" id="game-mm-b" aria-label="Match skill B" /></label>
        <label className="text-xs">Max delta<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="50" id="game-mm-d" aria-label="Match max delta" /></label>
        <label className="text-xs">Wait s<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0" id="game-mm-w" aria-label="Match wait seconds" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setMm(simulateMatchmaking(num('game-mm-a', '1000'), num('game-mm-b', '1040'), num('game-mm-d', '50'), num('game-mm-w', '0'))); onComplete('matchmaking'); }}>Try match</Button>
        <Button size="sm" onClick={() => { setMm(simulateMatchmaking(1000, 1040, 50, 0)); onComplete('matchmaking'); }}>Match close skills</Button>
        <Button size="sm" variant="secondary" onClick={() => setMm(simulateMatchmaking(1000, 1200, 50, 0))}>Reject wide skill gap</Button>
      </LabFrame>
      <LabFrame title="Game Server Capacity Calculator" objective="Estimate players that fit a teaching tick budget." expected="Budget 16 ms and cost 0.5 ms fit 32 players. A budget above the tick period is rejected." result={cap} onReset={() => setCap(null)}>
        <label className="text-xs">Tick Hz<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="20" id="game-cap-hz" aria-label="Capacity tick rate" /></label>
        <label className="text-xs">Budget ms<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="16" id="game-cap-b" aria-label="Capacity tick budget" /></label>
        <label className="text-xs">Cost ms<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="0.5" id="game-cap-c" aria-label="Capacity cost per player" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setCap(calculateCapacity(num('game-cap-hz', '20'), num('game-cap-b', '16'), num('game-cap-c', '0.5'))); onComplete('capacity'); }}>Estimate capacity</Button>
        <Button size="sm" onClick={() => { setCap(calculateCapacity(20, 16, 0.5)); onComplete('capacity'); }}>Fit 32 players</Button>
        <Button size="sm" variant="secondary" onClick={() => setCap(calculateCapacity(20, 80, 0.5))}>Reject oversized budget</Button>
      </LabFrame>
      <LabFrame title="Game Backend Architecture Workbench" objective="Name the responsibility of a teaching backend service." expected="Inventory writes must be authoritative and idempotent. An unknown service is rejected." result={back} onReset={() => setBack(null)}>
        <label className="text-xs">Service<select className="ml-2 rounded border px-2 py-1" defaultValue="inventory" id="game-back-svc" aria-label="Backend service"><option value="auth">auth</option><option value="inventory">inventory</option><option value="leaderboard">leaderboard</option><option value="profile">profile</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { setBack(exploreBackend(readInput('game-back-svc', 'inventory'))); onComplete('backend'); }}>Inspect service</Button>
        <Button size="sm" onClick={() => { setBack(exploreBackend('inventory')); onComplete('backend'); }}>Inspect inventory</Button>
        <Button size="sm" variant="secondary" onClick={() => setBack(exploreBackend('loot-box-hack'))}>Reject unknown service</Button>
      </LabFrame>
      <LabFrame title="Live Game Telemetry Explorer" objective="Display a labeled educational metric." expected="Retention 42 is accepted. Retention 140 is rejected. These values are not real player analytics." result={tel} onReset={() => setTel(null)}>
        <label className="text-xs">Metric<select className="ml-2 rounded border px-2 py-1" defaultValue="retention" id="game-tel-m" aria-label="Telemetry metric"><option value="sessions">sessions</option><option value="retention">retention</option><option value="queue">queue</option><option value="crash">crash</option></select></label>
        <label className="text-xs">Value<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="42" id="game-tel-v" aria-label="Telemetry value" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setTel(exploreTelemetry(readInput('game-tel-m', 'retention'), num('game-tel-v', '42'))); onComplete('telemetry'); }}>Show metric</Button>
        <Button size="sm" onClick={() => { setTel(exploreTelemetry('retention', 42)); onComplete('telemetry'); }}>Show retention 42</Button>
        <Button size="sm" variant="secondary" onClick={() => setTel(exploreTelemetry('retention', 140))}>Reject invalid retention</Button>
      </LabFrame>
      <LabFrame title="Snapshot Bandwidth Estimator" objective="Estimate snapshot bytes per second from players, payload, and tick rate." expected="32 players, 200 bytes, and 20 ticks produce 128000 bytes per second." result={band} onReset={() => setBand(null)}>
        <label className="text-xs">Players<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="32" id="game-band-p" aria-label="Bandwidth players" /></label>
        <label className="text-xs">Bytes<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="200" id="game-band-b" aria-label="Bandwidth bytes" /></label>
        <label className="text-xs">Ticks<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="20" id="game-band-t" aria-label="Bandwidth tick rate" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setBand(estimateSnapshotBandwidth(num('game-band-p', '32'), num('game-band-b', '200'), num('game-band-t', '20'))); onComplete('capacity'); }}>Estimate bandwidth</Button>
        <Button size="sm" onClick={() => { setBand(estimateSnapshotBandwidth(32, 200, 20)); onComplete('capacity'); }}>Estimate 128000 bytes/s</Button>
        <Button size="sm" variant="secondary" onClick={() => setBand(estimateSnapshotBandwidth(0, 200, 20))}>Reject zero players</Button>
      </LabFrame>
    </>
  );
}

function PerfLabs({ onComplete }: { onComplete: (id: GameLabId) => void }) {
  const [bn, setBn] = useState<GameLabResult | null>(null);
  const [fb, setFb] = useState<GameLabResult | null>(null);
  const [mem, setMem] = useState<GameLabResult | null>(null);
  const [stream, setStream] = useState<GameLabResult | null>(null);
  const [world, setWorld] = useState<GameLabResult | null>(null);
  return (
    <>
      <LabFrame title="CPU and GPU Bottleneck Analyzer" objective="Classify the longer teaching time." expected="CPU 14 and GPU 9 is CPU bound. Both times zero cannot be classified." result={bn} onReset={() => setBn(null)}>
        <label className="text-xs">CPU ms<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="14" id="game-bn-c" aria-label="Bottleneck CPU milliseconds" /></label>
        <label className="text-xs">GPU ms<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="9" id="game-bn-g" aria-label="Bottleneck GPU milliseconds" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setBn(analyzeBottleneck(num('game-bn-c', '14'), num('game-bn-g', '9'))); onComplete('bottleneck'); }}>Classify bottleneck</Button>
        <Button size="sm" onClick={() => { setBn(analyzeBottleneck(14, 9)); onComplete('bottleneck'); }}>Classify CPU bound</Button>
        <Button size="sm" variant="secondary" onClick={() => setBn(analyzeBottleneck(0, 0))}>Reject zero times</Button>
      </LabFrame>
      <LabFrame title="Frame Budget Calculator" objective="Compute remaining headroom after overlapped CPU and GPU teaching times." expected="60 FPS, 8 ms CPU, and 12 ms GPU leave about 4.6667 ms. A 20 ms GPU exceeds the budget." result={fb} onReset={() => setFb(null)}>
        <label className="text-xs">FPS<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="60" id="game-fb-f" aria-label="Frame budget FPS" /></label>
        <label className="text-xs">CPU ms<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="8" id="game-fb-c" aria-label="Frame budget CPU" /></label>
        <label className="text-xs">GPU ms<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="12" id="game-fb-g" aria-label="Frame budget GPU" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setFb(calculateFrameBudget(num('game-fb-f', '60'), num('game-fb-c', '8'), num('game-fb-g', '12'))); onComplete('frame-budget'); }}>Calculate budget</Button>
        <Button size="sm" onClick={() => { setFb(calculateFrameBudget(60, 8, 12)); onComplete('frame-budget'); }}>Budget 60 FPS</Button>
        <Button size="sm" variant="secondary" onClick={() => setFb(calculateFrameBudget(60, 8, 20))}>Reject over budget</Button>
      </LabFrame>
      <LabFrame title="Game Memory Budget Calculator" objective="Sum texture, mesh, and audio teaching sizes." expected="100 + 40 + 20 against a 200 MB limit leaves 40 MB free. 220 MB used exceeds the limit." result={mem} onReset={() => setMem(null)}>
        <label className="text-xs">Textures MB<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="100" id="game-mem-t" aria-label="Memory textures" /></label>
        <label className="text-xs">Meshes MB<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="40" id="game-mem-m" aria-label="Memory meshes" /></label>
        <label className="text-xs">Audio MB<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="20" id="game-mem-a" aria-label="Memory audio" /></label>
        <label className="text-xs">Limit MB<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="200" id="game-mem-l" aria-label="Memory limit" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setMem(calculateMemoryBudget(num('game-mem-t', '100'), num('game-mem-m', '40'), num('game-mem-a', '20'), num('game-mem-l', '200'))); onComplete('memory-budget'); }}>Sum memory</Button>
        <Button size="sm" onClick={() => { setMem(calculateMemoryBudget(100, 40, 20, 200)); onComplete('memory-budget'); }}>Fit 160 MB</Button>
        <Button size="sm" variant="secondary" onClick={() => setMem(calculateMemoryBudget(160, 40, 20, 200))}>Reject overflow</Button>
      </LabFrame>
      <LabFrame title="Asset Streaming Simulator" objective="Load a chunk only if the resident set stays inside the budget." expected="Resident 80 and needed 10 fit a 100 MB budget. Needed 30 would exceed it." result={stream} onReset={() => setStream(null)}>
        <label className="text-xs">Needed MB<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="10" id="game-stream-n" aria-label="Streaming needed" /></label>
        <label className="text-xs">Resident MB<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="80" id="game-stream-r" aria-label="Streaming resident" /></label>
        <label className="text-xs">Budget MB<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="100" id="game-stream-b" aria-label="Streaming budget" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setStream(simulateStreaming(num('game-stream-n', '10'), num('game-stream-r', '80'), num('game-stream-b', '100'))); onComplete('streaming'); }}>Stream chunk</Button>
        <Button size="sm" onClick={() => { setStream(simulateStreaming(10, 80, 100)); onComplete('streaming'); }}>Load 10 MB chunk</Button>
        <Button size="sm" variant="secondary" onClick={() => setStream(simulateStreaming(30, 80, 100))}>Reject overflow load</Button>
      </LabFrame>
      <LabFrame title="Procedural World Generation Demonstrator" objective="Hash a seed and cell into a deterministic teaching height." expected="The same seed and cell always produce the same height. Non-integer coordinates are rejected." result={world} onReset={() => setWorld(null)}>
        <label className="text-xs">Seed<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="7" id="game-world-s" aria-label="World seed" /></label>
        <label className="text-xs">X<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="3" id="game-world-x" aria-label="World cell X" /></label>
        <label className="text-xs">Y<input className="ml-2 w-16 rounded border px-2 py-1" defaultValue="5" id="game-world-y" aria-label="World cell Y" /></label>
        <Button size="sm" variant="secondary" onClick={() => { setWorld(generateWorld(num('game-world-s', '7'), num('game-world-x', '3'), num('game-world-y', '5'))); onComplete('procgen'); }}>Generate height</Button>
        <Button size="sm" onClick={() => { setWorld(generateWorld(7, 3, 5)); onComplete('procgen'); }}>Generate seed 7</Button>
        <Button size="sm" variant="secondary" onClick={() => setWorld(generateWorld(7.5, 3, 5))}>Reject fractional seed</Button>
      </LabFrame>
    </>
  );
}
