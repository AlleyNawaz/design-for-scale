import { useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ROBOTICS_CHALLENGES,
  ROBOTICS_COURSE_MODULES,
  ROBOTICS_ENGINEERING_SIMULATION_LABEL,
  ROBOTICS_JOURNEY,
  ROBOTICS_LABS,
  ROBOTICS_LESSON_LINKS,
  ROBOTICS_PATHS,
  avoidObstacle,
  calculateBattery,
  calculateDynamics,
  calculateForwardKinematics,
  calculateInverseKinematics,
  coordinateMultiRobot,
  demonstrateCamera,
  demonstrateDrone,
  demonstrateSafetyZone,
  demonstrateSingularity,
  demonstrateSlam,
  exploreAnatomy,
  exploreBehaviorTree,
  exploreDigitalTwin,
  exploreFrames,
  exploreLidar,
  exploreOccupancy,
  exploreRosNodes,
  exploreRosQos,
  exploreTf2,
  exploreVisualOdometry,
  findRobotPathAstar,
  fuseSensors,
  planTrajectory,
  recoverRobotFault,
  simulateDiffDrive,
  simulateKalman,
  simulateOdometry,
  simulatePickPlace,
  simulatePid,
  simulateRobotFsm,
  simulateRobotLatency,
  simulateRosPubSub,
  simulateRrt,
  simulateSensorNoise,
  simulateTwoLink,
  transform2dRobot,
  transform3dHomogeneous,
  tunePid,
  visualizeWorkspace,
  loadRoboticsEngineeringProgress,
  markRoboticsLab,
  masteryFromRoboticsEngineering,
  saveRoboticsEngineeringProgress,
  type RoboticsEngineeringProgress,
  type RoboticsLabId,
  type RoboticsLabResult,
} from '@/domain/robotics-engineering';

const SECTIONS = ['Learn', 'Math', 'Kin', 'Ctrl', 'Sense', 'ROS', 'Plan', 'Robot', 'Paths', 'Interview', 'Sources'] as const;
type Section = (typeof SECTIONS)[number];

function LabFrame({ title, objective, expected, children, result, onReset }: { title: string; objective: string; expected: string; children: ReactNode; result: RoboticsLabResult | null; onReset: () => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="mt-1 max-w-[72ch] text-xs text-[var(--text-secondary)]">{objective}</p>
          <p className="mt-1 max-w-[72ch] text-xs text-[var(--text-muted)]">Expected: {expected}</p>
        </div>
        <Button size="sm" variant="secondary" onClick={onReset} aria-label={`Reset ${title}`}>Reset</Button>
      </div>
      <p className="mt-2 text-xs text-[var(--text-muted)]">{ROBOTICS_ENGINEERING_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
      {result ? (
        <div className="mt-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3 text-xs" role="status">
          <p className="font-medium">{result.ok ? result.output : result.error}</p>
          <p className="mt-1 text-[var(--text-muted)]">{result.exact ? 'Exact teaching result.' : 'Approximate or derived teaching result. Not a measured robot, ROS 2, or sensor capture.'}</p>
          <ol className="mt-2 list-decimal pl-4">{result.steps.map((step) => <li key={step}>{step}</li>)}</ol>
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

export function RoboticsEngineeringView({
  onOpenLesson, onOpenCase, onOpenStudio, onOpenHardware, onOpenOs, onOpenNetwork, onOpenAlgorithms, onOpenEmbedded, onOpenMath, onOpenAi, onOpenSecurity, onOpenNotes, onOpenCurriculum, onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenHardware: () => void;
  onOpenOs: () => void;
  onOpenNetwork: () => void;
  onOpenAlgorithms: () => void;
  onOpenEmbedded: () => void;
  onOpenMath: () => void;
  onOpenAi: () => void;
  onOpenSecurity: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [moduleId, setModuleId] = useState(ROBOTICS_COURSE_MODULES[0].id);
  const [progress, setProgress] = useState<RoboticsEngineeringProgress>(() => loadRoboticsEngineeringProgress());
  const mastery = masteryFromRoboticsEngineering(progress);
  const persist = (next: RoboticsEngineeringProgress) => { setProgress(next); saveRoboticsEngineeringProgress(next); };
  const complete = (id: RoboticsLabId) => persist(markRoboticsLab(progress, id));
  const active = ROBOTICS_COURSE_MODULES.find((item) => item.id === moduleId) ?? ROBOTICS_COURSE_MODULES[0];

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Robotics Engineering: From Robot Fundamentals to Autonomous Intelligent Systems</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">Study robot mathematics, kinematics, sensing, control, ROS 2 concepts, localization, planning, and safety. {ROBOTICS_ENGINEERING_SIMULATION_LABEL}</p>
          </div>
          <Badge tone="neutral">Local evidence {mastery.score}/{mastery.max} {mastery.label}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Robotics sections">
          {SECTIONS.map((item) => (
            <button key={item} type="button" role="tab" aria-selected={section === item} onClick={() => setSection(item)} className={`pressable rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-medium ${section === item ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]' : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'}`}>{item}</button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-4 text-sm">
          {section === 'Learn' ? (
            <>
              <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                <h2 className="text-sm font-semibold">Learning journey</h2>
                <ul className="mt-2 list-disc pl-5 text-xs text-[var(--text-secondary)]">{ROBOTICS_JOURNEY.map((item) => <li key={item}>{item}</li>)}</ul>
                <div className="mt-3 flex flex-wrap gap-2">
                  {ROBOTICS_COURSE_MODULES.map((item) => (
                    <Button key={item.id} size="sm" variant={item.id === moduleId ? 'primary' : 'secondary'} onClick={() => setModuleId(item.id)}>{item.title}</Button>
                  ))}
                </div>
              </section>
              <article className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                <h2 className="text-base font-semibold">{active.title}</h2>
                <p className="mt-2 text-[var(--text-secondary)]">{active.simple}</p>
                <ul className="mt-2 list-disc pl-5 text-xs text-[var(--text-secondary)]">{active.objectives.map((item) => <li key={item}>{item}</li>)}</ul>
                {active.technical.split('\n\n').map((paragraph) => <p key={paragraph} className="mt-2 max-w-[80ch] text-[var(--text-secondary)]">{paragraph}</p>)}
                <dl className="mt-3 grid gap-1 text-xs">{active.terms.map((item) => <div key={item.term}><dt className="font-medium">{item.term}</dt><dd className="text-[var(--text-secondary)]">{item.meaning}</dd></div>)}</dl>
                <p className="mt-3 text-xs font-medium">Teaching diagram</p>
                <ol className="mt-1 flex flex-wrap gap-2" aria-label={`${active.title} diagram`}>
                  {active.diagram.map((step, index) => <li key={`${step}-${index}`} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-2 py-1 font-mono text-xs">{index + 1}. {step}</li>)}
                </ol>
                <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{active.code}</pre>
                <p className="mt-2 text-xs">Example: {active.example}</p>
                <p className="mt-1 text-xs">Use case: {active.useCase}</p>
                <ol className="mt-1 list-decimal pl-5 text-xs text-[var(--text-secondary)]">{active.steps.map((item) => <li key={item}>{item}</li>)}</ol>
                <p className="mt-2 text-xs font-medium">Common mistakes</p>
                <ul className="mt-1 list-disc pl-5 text-xs text-[var(--text-secondary)]">{active.mistakes.map((item) => <li key={item}>{item}</li>)}</ul>
                <p className="mt-2 text-xs">Exercise: {active.exercise}</p>
                <p className="mt-1 text-xs">Check: {active.assessment}</p>
                <p className="mt-1 text-xs">Interview: {active.interview}</p>
                <p className="mt-1 text-xs">Reading: {active.reading}</p>
                <p className="mt-1 text-xs">Connections: {active.connections}</p>
                <div className="mt-3 flex flex-wrap gap-2">{active.prerequisites.map((id) => <Button key={id} size="sm" variant="secondary" onClick={() => onOpenLesson(id)}>{id}</Button>)}</div>
              </article>
              <div className="flex flex-wrap gap-2">
                {ROBOTICS_LESSON_LINKS.map((lesson) => <Button key={lesson.id} size="sm" variant="secondary" onClick={() => onOpenLesson(lesson.id)}>{lesson.id} {lesson.title}</Button>)}
                <Button size="sm" variant="secondary" onClick={onOpenHardware}>Hardware route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenOs}>OS route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenNetwork}>Network route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenAlgorithms}>Algorithms route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenEmbedded}>Embedded route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenMath}>Math route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenAi}>AI route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenSecurity}>Security route</Button>
                <Button size="sm" variant="secondary" onClick={onOpenCurriculum}>Curriculum</Button>
                <Button size="sm" variant="secondary" onClick={onOpenNotes}>Notes</Button>
              </div>
            </>
          ) : null}
          {section === 'Math' ? <MathLabs onComplete={complete} /> : null}
          {section === 'Kin' ? <KinLabs onComplete={complete} /> : null}
          {section === 'Ctrl' ? <CtrlLabs onComplete={complete} /> : null}
          {section === 'Sense' ? <SenseLabs onComplete={complete} /> : null}
          {section === 'ROS' ? <ROSLabs onComplete={complete} /> : null}
          {section === 'Plan' ? <PlanLabs onComplete={complete} /> : null}
          {section === 'Robot' ? <RobotLabs onComplete={complete} /> : null}
          {section === 'Paths' ? (
            <ul className="grid gap-2">{ROBOTICS_PATHS.map((path) => <li key={path.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3 text-xs"><p className="font-medium">{path.title}</p><p>{path.lessonIds.join(', ')}</p></li>)}</ul>
          ) : null}
          {section === 'Interview' ? (
            <div className="grid gap-3">
              {ROBOTICS_CHALLENGES.map((challenge) => <section key={challenge.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4"><h2 className="text-sm font-semibold">{challenge.title}</h2><ul className="mt-2 list-disc pl-5 text-xs">{challenge.requirements.map((item) => <li key={item}>{item}</li>)}</ul></section>)}
              <Button size="sm" variant="secondary" onClick={onOpenInterviews}>Open interviews</Button>
              <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-robotics-warehouse-hypothetical')}>Open a robotics case</Button>
              <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Studio</Button>
            </div>
          ) : null}
          {section === 'Sources' ? (
            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4 text-xs">
              <h2 className="text-sm font-semibold">Sources and limits</h2>
              <p className="mt-2">Published lessons LES-001, LES-016, LES-018, LES-019, LES-022, LES-023, LES-032, LES-035, LES-036, LES-037, LES-071, LES-073, LES-096, LES-114, LES-126, and LES-127 remain the canonical hardware, programming, mathematics, algorithm, OS, networking, HLD, security, and AI lessons. The embedded, math, hardware, OS, network, algorithm, AI, and security routes stay in place.</p>
              <p className="mt-2">Laboratories do not run ROS 2, Gazebo, Webots, a physical robot, a drone, a real sensor, or a measured robot benchmark. Educational content is not certification and is not suitable for safety-critical deployment. Drone examples stay educational and do not authorize a flight.</p>
              <p className="mt-2">Implemented laboratories: {ROBOTICS_LABS.length}.</p>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function MathLabs({ onComplete }: { onComplete: (id: RoboticsLabId) => void }) {
  const [anatomy, set_anatomy] = useState<RoboticsLabResult | null>(null);
  const [frames, set_frames] = useState<RoboticsLabResult | null>(null);
  const [transform_2d, set_transform_2d] = useState<RoboticsLabResult | null>(null);
  const [transform_3d, set_transform_3d] = useState<RoboticsLabResult | null>(null);
  return (
    <>
      <LabFrame title="Robot Anatomy Explorer" objective="Name one robot subsystem." expected="Mechanical covers links, joints, and the end effector." result={anatomy} onReset={() => set_anatomy(null)}>
        <label className="text-xs">Subsystem<select className="ml-2 rounded border px-2 py-1" defaultValue="mechanical" id="rob-anatomy" aria-label="Subsystem"><option value="mechanical">mechanical</option><option value="electrical">electrical</option><option value="sensing">sensing</option><option value="software">software</option><option value="control">control</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { set_anatomy(exploreAnatomy(readInput('rob-anatomy', 'mechanical'))); onComplete('anatomy'); }}>Run Robot Anatomy Explorer</Button>
        <Button size="sm" onClick={() => { set_anatomy(exploreAnatomy('mechanical')); onComplete('anatomy'); }}>Show mechanical subsystem</Button>
        <Button size="sm" variant="secondary" onClick={() => set_anatomy(exploreAnatomy('laser'))}>Reject unknown subsystem</Button>
      </LabFrame>
      <LabFrame title="Robot Coordinate Frame Explorer" objective="Name a robot coordinate frame." expected="The base frame is attached to the chassis or manipulator base." result={frames} onReset={() => set_frames(null)}>
        <label className="text-xs">Frame<select className="ml-2 rounded border px-2 py-1" defaultValue="base" id="rob-frame" aria-label="Frame"><option value="world">world</option><option value="base">base</option><option value="joint">joint</option><option value="sensor">sensor</option><option value="camera">camera</option><option value="tool">tool</option><option value="map">map</option><option value="odom">odom</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { set_frames(exploreFrames(readInput('rob-frame', 'base'))); onComplete('frames'); }}>Run Robot Coordinate Frame Explorer</Button>
        <Button size="sm" onClick={() => { set_frames(exploreFrames('base')); onComplete('frames'); }}>Show base frame</Button>
        <Button size="sm" variant="secondary" onClick={() => set_frames(exploreFrames('laser'))}>Reject unknown frame</Button>
      </LabFrame>
      <LabFrame title="2D Coordinate Transformation Workbench" objective="Scale, rotate, then translate a 2D point." expected="Point (1, 0) scaled by 2, rotated 90 degrees, and translated by (3, 4) becomes (3, 6)." result={transform_2d} onReset={() => set_transform_2d(null)}>
        <label className="text-xs">X<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-2d-x" aria-label="X" /></label>
        <label className="text-xs">Y<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-2d-y" aria-label="Y" /></label>
        <label className="text-xs">TX<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="3" id="rob-2d-tx" aria-label="TX" /></label>
        <label className="text-xs">TY<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="4" id="rob-2d-ty" aria-label="TY" /></label>
        <label className="text-xs">Degrees<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="90" id="rob-2d-deg" aria-label="Degrees" /></label>
        <label className="text-xs">Scale<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="2" id="rob-2d-scale" aria-label="Scale" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_transform_2d(transform2dRobot(num('rob-2d-x','1'), num('rob-2d-y','0'), num('rob-2d-tx','3'), num('rob-2d-ty','4'), num('rob-2d-deg','90'), num('rob-2d-scale','2'))); onComplete('transform-2d'); }}>Run 2D Coordinate Transformation Workbench</Button>
        <Button size="sm" onClick={() => { set_transform_2d(transform2dRobot(1, 0, 3, 4, 90, 2)); onComplete('transform-2d'); }}>Transform worked example</Button>
        <Button size="sm" variant="secondary" onClick={() => set_transform_2d(transform2dRobot(1, 0, 0, 0, 0, 0.01))}>Reject tiny scale</Button>
      </LabFrame>
      <LabFrame title="3D Homogeneous Transformation Simulator" objective="Yaw about Z, then translate a 3D point." expected="Point (1, 0, 0) yawed 90 degrees and translated by (2, 3, 0) becomes (2, 4, 0)." result={transform_3d} onReset={() => set_transform_3d(null)}>
        <label className="text-xs">X<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-3d-x" aria-label="X" /></label>
        <label className="text-xs">Y<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-3d-y" aria-label="Y" /></label>
        <label className="text-xs">Z<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-3d-z" aria-label="Z" /></label>
        <label className="text-xs">TX<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="2" id="rob-3d-tx" aria-label="TX" /></label>
        <label className="text-xs">TY<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="3" id="rob-3d-ty" aria-label="TY" /></label>
        <label className="text-xs">TZ<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-3d-tz" aria-label="TZ" /></label>
        <label className="text-xs">Yaw<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="90" id="rob-3d-yaw" aria-label="Yaw" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_transform_3d(transform3dHomogeneous(num('rob-3d-x','1'), num('rob-3d-y','0'), num('rob-3d-z','0'), num('rob-3d-tx','2'), num('rob-3d-ty','3'), num('rob-3d-tz','0'), num('rob-3d-yaw','90'))); onComplete('transform-3d'); }}>Run 3D Homogeneous Transformation Simulator</Button>
        <Button size="sm" onClick={() => { set_transform_3d(transform3dHomogeneous(1, 0, 0, 2, 3, 0, 90)); onComplete('transform-3d'); }}>Transform 3D worked example</Button>
        <Button size="sm" variant="secondary" onClick={() => set_transform_3d(transform3dHomogeneous(1, 0, 0, 0, 0, 0, 400))}>Reject out-of-range yaw</Button>
      </LabFrame>
    </>
  );
}

function KinLabs({ onComplete }: { onComplete: (id: RoboticsLabId) => void }) {
  const [two_link, set_two_link] = useState<RoboticsLabResult | null>(null);
  const [fk, set_fk] = useState<RoboticsLabResult | null>(null);
  const [ik, set_ik] = useState<RoboticsLabResult | null>(null);
  const [workspace, set_workspace] = useState<RoboticsLabResult | null>(null);
  const [singularity, set_singularity] = useState<RoboticsLabResult | null>(null);
  const [dynamics, set_dynamics] = useState<RoboticsLabResult | null>(null);
  return (
    <>
      <LabFrame title="Two-Link Robotic Arm Simulator" objective="Compute the tool pose of a planar two-link arm." expected="Links 1 m and 1 m at 0 deg and 90 deg place the tool at (1, 1) m." result={two_link} onReset={() => set_two_link(null)}>
        <label className="text-xs">L1<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-arm-l1" aria-label="L1" /></label>
        <label className="text-xs">L2<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-arm-l2" aria-label="L2" /></label>
        <label className="text-xs">T1<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-arm-t1" aria-label="T1" /></label>
        <label className="text-xs">T2<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="90" id="rob-arm-t2" aria-label="T2" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_two_link(simulateTwoLink(num('rob-arm-l1','1'), num('rob-arm-l2','1'), num('rob-arm-t1','0'), num('rob-arm-t2','90'))); onComplete('two-link'); }}>Run Two-Link Robotic Arm Simulator</Button>
        <Button size="sm" onClick={() => { set_two_link(simulateTwoLink(1, 1, 0, 90)); onComplete('two-link'); }}>Pose at 0 and 90</Button>
        <Button size="sm" variant="secondary" onClick={() => set_two_link(simulateTwoLink(0, 1, 0, 90))}>Reject zero link</Button>
      </LabFrame>
      <LabFrame title="Forward Kinematics Calculator" objective="Calculate forward kinematics for a two-link arm." expected="The worked example returns tool (1, 1) m." result={fk} onReset={() => set_fk(null)}>
        <label className="text-xs">L1<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-fk-l1" aria-label="L1" /></label>
        <label className="text-xs">L2<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-fk-l2" aria-label="L2" /></label>
        <label className="text-xs">T1<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-fk-t1" aria-label="T1" /></label>
        <label className="text-xs">T2<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="90" id="rob-fk-t2" aria-label="T2" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_fk(calculateForwardKinematics(num('rob-fk-l1','1'), num('rob-fk-l2','1'), num('rob-fk-t1','0'), num('rob-fk-t2','90'))); onComplete('fk'); }}>Run Forward Kinematics Calculator</Button>
        <Button size="sm" onClick={() => { set_fk(calculateForwardKinematics(1, 1, 0, 90)); onComplete('fk'); }}>Calculate worked FK</Button>
        <Button size="sm" variant="secondary" onClick={() => set_fk(calculateForwardKinematics(9, 1, 0, 90))}>Reject long link</Button>
      </LabFrame>
      <LabFrame title="Inverse Kinematics Workbench" objective="Solve inverse kinematics for a reachable target." expected="Target (1, 1) with 1 m links and elbow up returns t1 0 deg and t2 90 deg." result={ik} onReset={() => set_ik(null)}>
        <label className="text-xs">L1<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-ik-l1" aria-label="L1" /></label>
        <label className="text-xs">L2<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-ik-l2" aria-label="L2" /></label>
        <label className="text-xs">X<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-ik-x" aria-label="X" /></label>
        <label className="text-xs">Y<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-ik-y" aria-label="Y" /></label>
        <label className="text-xs">Elbow<select className="ml-2 rounded border px-2 py-1" defaultValue="up" id="rob-ik-elbow" aria-label="Elbow"><option value="up">up</option><option value="down">down</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { set_ik(calculateInverseKinematics(num('rob-ik-l1','1'), num('rob-ik-l2','1'), num('rob-ik-x','1'), num('rob-ik-y','1'), readInput('rob-ik-elbow','up'))); onComplete('ik'); }}>Run Inverse Kinematics Workbench</Button>
        <Button size="sm" onClick={() => { set_ik(calculateInverseKinematics(1, 1, 1, 1, 'up')); onComplete('ik'); }}>Solve worked IK</Button>
        <Button size="sm" variant="secondary" onClick={() => set_ik(calculateInverseKinematics(1, 1, 3, 0, 'up'))}>Reject unreachable target</Button>
      </LabFrame>
      <LabFrame title="Robot Workspace Visualizer" objective="Check whether a radius lies in the two-link annulus." expected="Equal 1 m links reach from 0 m to 2 m. Radius 1.5 m is reachable." result={workspace} onReset={() => set_workspace(null)}>
        <label className="text-xs">L1<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-ws-l1" aria-label="L1" /></label>
        <label className="text-xs">L2<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-ws-l2" aria-label="L2" /></label>
        <label className="text-xs">Radius<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1.5" id="rob-ws-r" aria-label="Radius" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_workspace(visualizeWorkspace(num('rob-ws-l1','1'), num('rob-ws-l2','1'), num('rob-ws-r','1.5'))); onComplete('workspace'); }}>Run Robot Workspace Visualizer</Button>
        <Button size="sm" onClick={() => { set_workspace(visualizeWorkspace(1, 1, 1.5)); onComplete('workspace'); }}>Check radius 1.5</Button>
        <Button size="sm" variant="secondary" onClick={() => set_workspace(visualizeWorkspace(1, 1, 3))}>Reject radius 3</Button>
      </LabFrame>
      <LabFrame title="Robot Singularity Demonstrator" objective="Map joint speed through the Jacobian and detect a singularity." expected="At 0 deg and 90 deg, joint speed (1, 0) rad/s gives tool velocity (-1, 1) m/s. A stretched elbow is singular." result={singularity} onReset={() => set_singularity(null)}>
        <label className="text-xs">L1<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-sg-l1" aria-label="L1" /></label>
        <label className="text-xs">L2<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-sg-l2" aria-label="L2" /></label>
        <label className="text-xs">T1<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-sg-t1" aria-label="T1" /></label>
        <label className="text-xs">T2<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="90" id="rob-sg-t2" aria-label="T2" /></label>
        <label className="text-xs">Q1<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-sg-q1" aria-label="Q1" /></label>
        <label className="text-xs">Q2<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-sg-q2" aria-label="Q2" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_singularity(demonstrateSingularity(num('rob-sg-l1','1'), num('rob-sg-l2','1'), num('rob-sg-t1','0'), num('rob-sg-t2','90'), num('rob-sg-q1','1'), num('rob-sg-q2','0'))); onComplete('singularity'); }}>Run Robot Singularity Demonstrator</Button>
        <Button size="sm" onClick={() => { set_singularity(demonstrateSingularity(1, 1, 0, 90, 1, 0)); onComplete('singularity'); }}>Map worked Jacobian</Button>
        <Button size="sm" variant="secondary" onClick={() => set_singularity(demonstrateSingularity(1, 1, 0, 0, 1, 0))}>Show stretched singularity</Button>
      </LabFrame>
      <LabFrame title="Robot Dynamics Calculator" objective="Compute a gravity torque for a horizontal link." expected="1 kg, g 9.81, lc 0.5 m, and 0 deg give 4.905 N.m." result={dynamics} onReset={() => set_dynamics(null)}>
        <label className="text-xs">Mass<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-dy-m" aria-label="Mass" /></label>
        <label className="text-xs">g<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="9.81" id="rob-dy-g" aria-label="g" /></label>
        <label className="text-xs">lc<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0.5" id="rob-dy-lc" aria-label="lc" /></label>
        <label className="text-xs">Theta<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-dy-th" aria-label="Theta" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_dynamics(calculateDynamics(num('rob-dy-m','1'), num('rob-dy-g','9.81'), num('rob-dy-lc','0.5'), num('rob-dy-th','0'))); onComplete('dynamics'); }}>Run Robot Dynamics Calculator</Button>
        <Button size="sm" onClick={() => { set_dynamics(calculateDynamics(1, 9.81, 0.5, 0)); onComplete('dynamics'); }}>Compute 4.905 N.m</Button>
        <Button size="sm" variant="secondary" onClick={() => set_dynamics(calculateDynamics(0, 9.81, 0.5, 0))}>Reject zero mass</Button>
      </LabFrame>
    </>
  );
}

function CtrlLabs({ onComplete }: { onComplete: (id: RoboticsLabId) => void }) {
  const [pid, set_pid] = useState<RoboticsLabResult | null>(null);
  const [pid_tune, set_pid_tune] = useState<RoboticsLabResult | null>(null);
  return (
    <>
      <LabFrame title="PID Controller Simulator" objective="Compute one PID update from reference and measurement." expected="Reference 1, measurement 0.4, Kp 2, Ki 0.5, Kd 0.1, and dt 0.1 produce output 1.83." result={pid} onReset={() => set_pid(null)}>
        <label className="text-xs">Ref<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-pid-ref" aria-label="Ref" /></label>
        <label className="text-xs">Meas<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0.4" id="rob-pid-meas" aria-label="Meas" /></label>
        <label className="text-xs">Kp<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="2" id="rob-pid-kp" aria-label="Kp" /></label>
        <label className="text-xs">Ki<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0.5" id="rob-pid-ki" aria-label="Ki" /></label>
        <label className="text-xs">Kd<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0.1" id="rob-pid-kd" aria-label="Kd" /></label>
        <label className="text-xs">dt<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0.1" id="rob-pid-dt" aria-label="dt" /></label>
        <label className="text-xs">Prev integral<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-pid-i" aria-label="Prev integral" /></label>
        <label className="text-xs">Prev error<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-pid-pe" aria-label="Prev error" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_pid(simulatePid(num('rob-pid-ref','1'), num('rob-pid-meas','0.4'), num('rob-pid-kp','2'), num('rob-pid-ki','0.5'), num('rob-pid-kd','0.1'), num('rob-pid-dt','0.1'), num('rob-pid-i','0'), num('rob-pid-pe','0'))); onComplete('pid'); }}>Run PID Controller Simulator</Button>
        <Button size="sm" onClick={() => { set_pid(simulatePid(1, 0.4, 2, 0.5, 0.1, 0.1, 0, 0)); onComplete('pid'); }}>Run worked PID</Button>
        <Button size="sm" variant="secondary" onClick={() => set_pid(simulatePid(1, 0.4, 2, 0.5, 0.1, 0, 0, 0))}>Reject zero dt</Button>
      </LabFrame>
      <LabFrame title="PID Tuning Workbench" objective="Review teaching PID gains and supplied step metrics." expected="Overshoot 8 percent and settling 1.2 s sit inside the classroom window." result={pid_tune} onReset={() => set_pid_tune(null)}>
        <label className="text-xs">Kp<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="2" id="rob-tune-kp" aria-label="Kp" /></label>
        <label className="text-xs">Ki<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0.2" id="rob-tune-ki" aria-label="Ki" /></label>
        <label className="text-xs">Kd<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0.1" id="rob-tune-kd" aria-label="Kd" /></label>
        <label className="text-xs">Overshoot<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="8" id="rob-tune-os" aria-label="Overshoot" /></label>
        <label className="text-xs">Settle<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1.2" id="rob-tune-st" aria-label="Settle" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_pid_tune(tunePid(num('rob-tune-kp','2'), num('rob-tune-ki','0.2'), num('rob-tune-kd','0.1'), num('rob-tune-os','8'), num('rob-tune-st','1.2'))); onComplete('pid-tune'); }}>Run PID Tuning Workbench</Button>
        <Button size="sm" onClick={() => { set_pid_tune(tunePid(2, 0.2, 0.1, 8, 1.2)); onComplete('pid-tune'); }}>Review stable tune</Button>
        <Button size="sm" variant="secondary" onClick={() => set_pid_tune(tunePid(0, 0, 0, 8, 1.2))}>Reject zero gains</Button>
      </LabFrame>
    </>
  );
}

function SenseLabs({ onComplete }: { onComplete: (id: RoboticsLabId) => void }) {
  const [sensor_noise, set_sensor_noise] = useState<RoboticsLabResult | null>(null);
  const [sensor_fusion, set_sensor_fusion] = useState<RoboticsLabResult | null>(null);
  const [kalman, set_kalman] = useState<RoboticsLabResult | null>(null);
  const [odometry, set_odometry] = useState<RoboticsLabResult | null>(null);
  const [occupancy, set_occupancy] = useState<RoboticsLabResult | null>(null);
  const [slam, set_slam] = useState<RoboticsLabResult | null>(null);
  const [lidar, set_lidar] = useState<RoboticsLabResult | null>(null);
  const [camera_calib, set_camera_calib] = useState<RoboticsLabResult | null>(null);
  const [visual_odom, set_visual_odom] = useState<RoboticsLabResult | null>(null);
  return (
    <>
      <LabFrame title="Sensor Noise Simulator" objective="Add deterministic teaching noise to a true value." expected="Zero noise returns the true value. A seeded offset is synthetic, not a sensor reading." result={sensor_noise} onReset={() => set_sensor_noise(null)}>
        <label className="text-xs">Truth<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-sn-t" aria-label="Truth" /></label>
        <label className="text-xs">Noise<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0.2" id="rob-sn-n" aria-label="Noise" /></label>
        <label className="text-xs">Seed<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="7" id="rob-sn-s" aria-label="Seed" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_sensor_noise(simulateSensorNoise(num('rob-sn-t','1'), num('rob-sn-n','0.2'), num('rob-sn-s','7'))); onComplete('sensor-noise'); }}>Run Sensor Noise Simulator</Button>
        <Button size="sm" onClick={() => { set_sensor_noise(simulateSensorNoise(1, 0, 7)); onComplete('sensor-noise'); }}>Show zero noise</Button>
        <Button size="sm" variant="secondary" onClick={() => set_sensor_noise(simulateSensorNoise(1, 0.2, 0))}>Reject bad seed</Button>
      </LabFrame>
      <LabFrame title="Sensor Fusion Demonstrator" objective="Fuse two independent measurements by inverse variance." expected="Equal variances 1 and readings 0 and 2 fuse to 1 with variance 0.5." result={sensor_fusion} onReset={() => set_sensor_fusion(null)}>
        <label className="text-xs">A<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-fu-a" aria-label="A" /></label>
        <label className="text-xs">Var A<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-fu-va" aria-label="Var A" /></label>
        <label className="text-xs">B<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="2" id="rob-fu-b" aria-label="B" /></label>
        <label className="text-xs">Var B<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-fu-vb" aria-label="Var B" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_sensor_fusion(fuseSensors(num('rob-fu-a','0'), num('rob-fu-va','1'), num('rob-fu-b','2'), num('rob-fu-vb','1'))); onComplete('sensor-fusion'); }}>Run Sensor Fusion Demonstrator</Button>
        <Button size="sm" onClick={() => { set_sensor_fusion(fuseSensors(0, 1, 2, 1)); onComplete('sensor-fusion'); }}>Fuse 0 and 2</Button>
        <Button size="sm" variant="secondary" onClick={() => set_sensor_fusion(fuseSensors(0, 0, 2, 1))}>Reject zero variance</Button>
      </LabFrame>
      <LabFrame title="Kalman Filter Simulator" objective="Run one scalar Kalman predict and update." expected="x 0, P 1, Q 0, R 1, and z 1 produce gain 0.5 and estimate 0.5." result={kalman} onReset={() => set_kalman(null)}>
        <label className="text-xs">x<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-kf-x" aria-label="x" /></label>
        <label className="text-xs">P<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-kf-p" aria-label="P" /></label>
        <label className="text-xs">Q<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-kf-q" aria-label="Q" /></label>
        <label className="text-xs">R<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-kf-r" aria-label="R" /></label>
        <label className="text-xs">z<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-kf-z" aria-label="z" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_kalman(simulateKalman(num('rob-kf-x','0'), num('rob-kf-p','1'), num('rob-kf-q','0'), num('rob-kf-r','1'), num('rob-kf-z','1'))); onComplete('kalman'); }}>Run Kalman Filter Simulator</Button>
        <Button size="sm" onClick={() => { set_kalman(simulateKalman(0, 1, 0, 1, 1)); onComplete('kalman'); }}>Run worked Kalman</Button>
        <Button size="sm" variant="secondary" onClick={() => set_kalman(simulateKalman(0, 1, 0, 0, 1))}>Reject zero R</Button>
      </LabFrame>
      <LabFrame title="Robot Odometry Simulator" objective="Integrate differential-drive wheel travel." expected="Equal 1 m wheel travel at heading 0 moves 1 m along x." result={odometry} onReset={() => set_odometry(null)}>
        <label className="text-xs">Left<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-od-l" aria-label="Left" /></label>
        <label className="text-xs">Right<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-od-r" aria-label="Right" /></label>
        <label className="text-xs">Track<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0.5" id="rob-od-t" aria-label="Track" /></label>
        <label className="text-xs">Heading<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-od-h" aria-label="Heading" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_odometry(simulateOdometry(num('rob-od-l','1'), num('rob-od-r','1'), num('rob-od-t','0.5'), num('rob-od-h','0'))); onComplete('odometry'); }}>Run Robot Odometry Simulator</Button>
        <Button size="sm" onClick={() => { set_odometry(simulateOdometry(1, 1, 0.5, 0)); onComplete('odometry'); }}>Integrate equal wheels</Button>
        <Button size="sm" variant="secondary" onClick={() => set_odometry(simulateOdometry(1, 1, 0.01, 0))}>Reject tiny track</Button>
      </LabFrame>
      <LabFrame title="Occupancy Grid Mapping Explorer" objective="Update one occupancy cell with a hit or a miss." expected="Prior 0.5 and a hit with log odds 1 raise occupancy above 0.5." result={occupancy} onReset={() => set_occupancy(null)}>
        <label className="text-xs">Prior<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0.5" id="rob-oc-p" aria-label="Prior" /></label>
        <label className="text-xs">Log odds<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-oc-l" aria-label="Log odds" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_occupancy(exploreOccupancy(num('rob-oc-p','0.5'), true, num('rob-oc-l','1'))); onComplete('occupancy'); }}>Run Occupancy Grid Mapping Explorer</Button>
        <Button size="sm" onClick={() => { set_occupancy(exploreOccupancy(0.5, true, 1)); onComplete('occupancy'); }}>Apply a hit</Button>
        <Button size="sm" variant="secondary" onClick={() => set_occupancy(exploreOccupancy(1, true, 1))}>Reject prior 1</Button>
      </LabFrame>
      <LabFrame title="SLAM Concept Demonstrator" objective="Show open-loop drift and a teaching loop closure." expected="A loop closure reduces teaching pose error from 5 m to 1 m." result={slam} onReset={() => set_slam(null)}>
        <label className="text-xs">Error<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="5" id="rob-sl-e" aria-label="Error" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_slam(demonstrateSlam(num('rob-sl-e','5'), true)); onComplete('slam'); }}>Run SLAM Concept Demonstrator</Button>
        <Button size="sm" onClick={() => { set_slam(demonstrateSlam(5, true)); onComplete('slam'); }}>Close the loop</Button>
        <Button size="sm" variant="secondary" onClick={() => set_slam(demonstrateSlam(5, false))}>Keep open loop</Button>
      </LabFrame>
      <LabFrame title="LiDAR Point Cloud Explorer" objective="Convert one polar return to Cartesian coordinates." expected="Range 2 m at 90 deg is (0, 2) m in the sensor frame." result={lidar} onReset={() => set_lidar(null)}>
        <label className="text-xs">Range<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="2" id="rob-li-r" aria-label="Range" /></label>
        <label className="text-xs">Bearing<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="90" id="rob-li-b" aria-label="Bearing" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_lidar(exploreLidar(num('rob-li-r','2'), num('rob-li-b','90'))); onComplete('lidar'); }}>Run LiDAR Point Cloud Explorer</Button>
        <Button size="sm" onClick={() => { set_lidar(exploreLidar(2, 90)); onComplete('lidar'); }}>Convert 2 m at 90</Button>
        <Button size="sm" variant="secondary" onClick={() => set_lidar(exploreLidar(0, 90))}>Reject zero range</Button>
      </LabFrame>
      <LabFrame title="Camera Calibration Demonstrator" objective="Project a camera-frame point with the pinhole model." expected="fx 500, X 0.2 m, Z 1 m, and cx 320 produce pixel u 420." result={camera_calib} onReset={() => set_camera_calib(null)}>
        <label className="text-xs">fx<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="500" id="rob-cam-fx" aria-label="fx" /></label>
        <label className="text-xs">fy<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="500" id="rob-cam-fy" aria-label="fy" /></label>
        <label className="text-xs">cx<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="320" id="rob-cam-cx" aria-label="cx" /></label>
        <label className="text-xs">cy<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="240" id="rob-cam-cy" aria-label="cy" /></label>
        <label className="text-xs">X<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0.2" id="rob-cam-x" aria-label="X" /></label>
        <label className="text-xs">Y<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-cam-y" aria-label="Y" /></label>
        <label className="text-xs">Z<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-cam-z" aria-label="Z" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_camera_calib(demonstrateCamera(num('rob-cam-fx','500'), num('rob-cam-fy','500'), num('rob-cam-cx','320'), num('rob-cam-cy','240'), num('rob-cam-x','0.2'), num('rob-cam-y','0'), num('rob-cam-z','1'))); onComplete('camera-calib'); }}>Run Camera Calibration Demonstrator</Button>
        <Button size="sm" onClick={() => { set_camera_calib(demonstrateCamera(500, 500, 320, 240, 0.2, 0, 1)); onComplete('camera-calib'); }}>Project worked pixel</Button>
        <Button size="sm" variant="secondary" onClick={() => set_camera_calib(demonstrateCamera(500, 500, 320, 240, 0.2, 0, 0))}>Reject zero depth</Button>
      </LabFrame>
      <LabFrame title="Visual Odometry Explorer" objective="Convert a pixel shift into a teaching lateral motion." expected="10 px at depth 2 m and focal 500 px is 0.04 m." result={visual_odom} onReset={() => set_visual_odom(null)}>
        <label className="text-xs">Pixels<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="10" id="rob-vo-dx" aria-label="Pixels" /></label>
        <label className="text-xs">Focal<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="500" id="rob-vo-f" aria-label="Focal" /></label>
        <label className="text-xs">Depth<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="2" id="rob-vo-z" aria-label="Depth" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_visual_odom(exploreVisualOdometry(num('rob-vo-dx','10'), num('rob-vo-f','500'), num('rob-vo-z','2'))); onComplete('visual-odom'); }}>Run Visual Odometry Explorer</Button>
        <Button size="sm" onClick={() => { set_visual_odom(exploreVisualOdometry(10, 500, 2)); onComplete('visual-odom'); }}>Convert 10 px</Button>
        <Button size="sm" variant="secondary" onClick={() => set_visual_odom(exploreVisualOdometry(10, 0, 2))}>Reject zero focal</Button>
      </LabFrame>
    </>
  );
}

function ROSLabs({ onComplete }: { onComplete: (id: RoboticsLabId) => void }) {
  const [ros_nodes, set_ros_nodes] = useState<RoboticsLabResult | null>(null);
  const [ros_pubsub, set_ros_pubsub] = useState<RoboticsLabResult | null>(null);
  const [ros_qos, set_ros_qos] = useState<RoboticsLabResult | null>(null);
  const [tf2, set_tf2] = useState<RoboticsLabResult | null>(null);
  const [state_machine, set_state_machine] = useState<RoboticsLabResult | null>(null);
  const [behavior_tree, set_behavior_tree] = useState<RoboticsLabResult | null>(null);
  return (
    <>
      <LabFrame title="ROS 2 Node and Topic Explorer" objective="Name a ROS 2 graph role." expected="A topic is a named stream with a message type. This does not start ROS 2." result={ros_nodes} onReset={() => set_ros_nodes(null)}>
        <label className="text-xs">Role<select className="ml-2 rounded border px-2 py-1" defaultValue="topic" id="rob-ros-role" aria-label="Role"><option value="node">node</option><option value="topic">topic</option><option value="publisher">publisher</option><option value="subscriber">subscriber</option><option value="service">service</option><option value="action">action</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { set_ros_nodes(exploreRosNodes(readInput('rob-ros-role','topic'))); onComplete('ros-nodes'); }}>Run ROS 2 Node and Topic Explorer</Button>
        <Button size="sm" onClick={() => { set_ros_nodes(exploreRosNodes('topic')); onComplete('ros-nodes'); }}>Show topic role</Button>
        <Button size="sm" variant="secondary" onClick={() => set_ros_nodes(exploreRosNodes('timer'))}>Reject unknown role</Button>
      </LabFrame>
      <LabFrame title="ROS 2 Publisher/Subscriber Simulator" objective="Count published, received, and dropped teaching messages." expected="10 published, 8 received, and queue 2 drop 0 messages." result={ros_pubsub} onReset={() => set_ros_pubsub(null)}>
        <label className="text-xs">Published<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="10" id="rob-ps-p" aria-label="Published" /></label>
        <label className="text-xs">Received<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="8" id="rob-ps-r" aria-label="Received" /></label>
        <label className="text-xs">Queue<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="2" id="rob-ps-q" aria-label="Queue" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_ros_pubsub(simulateRosPubSub(num('rob-ps-p','10'), num('rob-ps-r','8'), num('rob-ps-q','2'))); onComplete('ros-pubsub'); }}>Run ROS 2 Publisher/Subscriber Simulator</Button>
        <Button size="sm" onClick={() => { set_ros_pubsub(simulateRosPubSub(10, 8, 2)); onComplete('ros-pubsub'); }}>Count worked messages</Button>
        <Button size="sm" variant="secondary" onClick={() => set_ros_pubsub(simulateRosPubSub(4, 5, 2))}>Reject extra receives</Button>
      </LabFrame>
      <LabFrame title="ROS 2 QoS Explorer" objective="Check reliability and durability compatibility." expected="A reliable publisher can serve a best_effort subscriber. A best_effort publisher cannot serve a reliable subscriber." result={ros_qos} onReset={() => set_ros_qos(null)}>
        <label className="text-xs">Pub rel<select className="ml-2 rounded border px-2 py-1" defaultValue="reliable" id="rob-qos-pr" aria-label="Pub rel"><option value="reliable">reliable</option><option value="best_effort">best_effort</option></select></label>
        <label className="text-xs">Sub rel<select className="ml-2 rounded border px-2 py-1" defaultValue="best_effort" id="rob-qos-sr" aria-label="Sub rel"><option value="reliable">reliable</option><option value="best_effort">best_effort</option></select></label>
        <label className="text-xs">Pub dur<select className="ml-2 rounded border px-2 py-1" defaultValue="volatile" id="rob-qos-pd" aria-label="Pub dur"><option value="volatile">volatile</option><option value="transient_local">transient_local</option></select></label>
        <label className="text-xs">Sub dur<select className="ml-2 rounded border px-2 py-1" defaultValue="volatile" id="rob-qos-sd" aria-label="Sub dur"><option value="volatile">volatile</option><option value="transient_local">transient_local</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { set_ros_qos(exploreRosQos(readInput('rob-qos-pr','reliable'), readInput('rob-qos-sr','best_effort'), readInput('rob-qos-pd','volatile'), readInput('rob-qos-sd','volatile'))); onComplete('ros-qos'); }}>Run ROS 2 QoS Explorer</Button>
        <Button size="sm" onClick={() => { set_ros_qos(exploreRosQos('reliable', 'best_effort', 'volatile', 'volatile')); onComplete('ros-qos'); }}>Check compatible QoS</Button>
        <Button size="sm" variant="secondary" onClick={() => set_ros_qos(exploreRosQos('best_effort', 'reliable', 'volatile', 'volatile'))}>Reject incompatible QoS</Button>
      </LabFrame>
      <LabFrame title="TF2 Coordinate Transformation Explorer" objective="Compose a child local X with a parent X." expected="Parent 10 and local 3 produce world X 13. This does not run TF2." result={tf2} onReset={() => set_tf2(null)}>
        <label className="text-xs">Parent<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="10" id="rob-tf-p" aria-label="Parent" /></label>
        <label className="text-xs">Child<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="3" id="rob-tf-c" aria-label="Child" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_tf2(exploreTf2(num('rob-tf-p','10'), num('rob-tf-c','3'))); onComplete('tf2'); }}>Run TF2 Coordinate Transformation Explorer</Button>
        <Button size="sm" onClick={() => { set_tf2(exploreTf2(10, 3)); onComplete('tf2'); }}>Compose 10 and 3</Button>
        <Button size="sm" variant="secondary" onClick={() => set_tf2(exploreTf2(80, 1))}>Reject out-of-range parent</Button>
      </LabFrame>
      <LabFrame title="Robot State Machine Simulator" objective="Apply one legal robot-state transition." expected="idle plus start becomes navigate. An illegal event is rejected." result={state_machine} onReset={() => set_state_machine(null)}>
        <label className="text-xs">State<select className="ml-2 rounded border px-2 py-1" defaultValue="idle" id="rob-fsm-s" aria-label="State"><option value="idle">idle</option><option value="navigate">navigate</option><option value="act">act</option><option value="recover">recover</option><option value="fault">fault</option></select></label>
        <label className="text-xs">Event<select className="ml-2 rounded border px-2 py-1" defaultValue="start" id="rob-fsm-e" aria-label="Event"><option value="start">start</option><option value="arrive">arrive</option><option value="blocked">blocked</option><option value="done">done</option><option value="fail">fail</option><option value="clear">clear</option><option value="estop">estop</option><option value="reset">reset</option><option value="lose">lose</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { set_state_machine(simulateRobotFsm(readInput('rob-fsm-s','idle'), readInput('rob-fsm-e','start'))); onComplete('state-machine'); }}>Run Robot State Machine Simulator</Button>
        <Button size="sm" onClick={() => { set_state_machine(simulateRobotFsm('idle', 'start')); onComplete('state-machine'); }}>Start from idle</Button>
        <Button size="sm" variant="secondary" onClick={() => set_state_machine(simulateRobotFsm('idle', 'arrive'))}>Reject illegal event</Button>
      </LabFrame>
      <LabFrame title="Behavior Tree Explorer" objective="Tick a teaching behavior tree." expected="Battery 80, localized, and no completed goal selects navigate. Battery below 15 selects dock." result={behavior_tree} onReset={() => set_behavior_tree(null)}>
        <label className="text-xs">Battery<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="80" id="rob-bt-b" aria-label="Battery" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_behavior_tree(exploreBehaviorTree(num('rob-bt-b','80'), true, false)); onComplete('behavior-tree'); }}>Run Behavior Tree Explorer</Button>
        <Button size="sm" onClick={() => { set_behavior_tree(exploreBehaviorTree(80, true, false)); onComplete('behavior-tree'); }}>Navigate when localized</Button>
        <Button size="sm" variant="secondary" onClick={() => set_behavior_tree(exploreBehaviorTree(10, true, false))}>Dock on low battery</Button>
      </LabFrame>
    </>
  );
}

function PlanLabs({ onComplete }: { onComplete: (id: RoboticsLabId) => void }) {
  const [astar, set_astar] = useState<RoboticsLabResult | null>(null);
  const [rrt, set_rrt] = useState<RoboticsLabResult | null>(null);
  const [obstacle, set_obstacle] = useState<RoboticsLabResult | null>(null);
  const [trajectory, set_trajectory] = useState<RoboticsLabResult | null>(null);
  const [diff_drive, set_diff_drive] = useState<RoboticsLabResult | null>(null);
  const [pick_place, set_pick_place] = useState<RoboticsLabResult | null>(null);
  return (
    <>
      <LabFrame title="A* Robot Navigation Workbench" objective="Search a 5 by 5 teaching grid with A star." expected="From (0, 0) to (0, 3) the path cost is 3." result={astar} onReset={() => set_astar(null)}>
        <label className="text-xs">SX<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-as-sx" aria-label="SX" /></label>
        <label className="text-xs">SY<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-as-sy" aria-label="SY" /></label>
        <label className="text-xs">GX<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-as-gx" aria-label="GX" /></label>
        <label className="text-xs">GY<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="3" id="rob-as-gy" aria-label="GY" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_astar(findRobotPathAstar(num('rob-as-sx','0'), num('rob-as-sy','0'), num('rob-as-gx','0'), num('rob-as-gy','3'))); onComplete('astar'); }}>Run A* Robot Navigation Workbench</Button>
        <Button size="sm" onClick={() => { set_astar(findRobotPathAstar(0, 0, 0, 3)); onComplete('astar'); }}>Path to 0,3</Button>
        <Button size="sm" variant="secondary" onClick={() => set_astar(findRobotPathAstar(1, 1, 0, 3))}>Reject occupied start</Button>
      </LabFrame>
      <LabFrame title="RRT Path Planning Simulator" objective="Grow a deterministic teaching RRT." expected="Seed 7 and 12 samples grow a tree. This does not plan a physical robot." result={rrt} onReset={() => set_rrt(null)}>
        <label className="text-xs">Seed<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="7" id="rob-rrt-s" aria-label="Seed" /></label>
        <label className="text-xs">Samples<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="12" id="rob-rrt-n" aria-label="Samples" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_rrt(simulateRrt(num('rob-rrt-s','7'), num('rob-rrt-n','12'))); onComplete('rrt'); }}>Run RRT Path Planning Simulator</Button>
        <Button size="sm" onClick={() => { set_rrt(simulateRrt(7, 12)); onComplete('rrt'); }}>Grow seed 7</Button>
        <Button size="sm" variant="secondary" onClick={() => set_rrt(simulateRrt(7, 2))}>Reject few samples</Button>
      </LabFrame>
      <LabFrame title="Obstacle Avoidance Simulator" objective="Choose cruise, slow, or stop from a teaching distance." expected="Distance 0.4 m with stop 0.3 m and slow 0.8 m selects slow." result={obstacle} onReset={() => set_obstacle(null)}>
        <label className="text-xs">Distance<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0.4" id="rob-ob-d" aria-label="Distance" /></label>
        <label className="text-xs">Stop<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0.3" id="rob-ob-st" aria-label="Stop" /></label>
        <label className="text-xs">Slow<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0.8" id="rob-ob-sl" aria-label="Slow" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_obstacle(avoidObstacle(num('rob-ob-d','0.4'), num('rob-ob-st','0.3'), num('rob-ob-sl','0.8'))); onComplete('obstacle'); }}>Run Obstacle Avoidance Simulator</Button>
        <Button size="sm" onClick={() => { set_obstacle(avoidObstacle(0.4, 0.3, 0.8)); onComplete('obstacle'); }}>Slow at 0.4 m</Button>
        <Button size="sm" variant="secondary" onClick={() => set_obstacle(avoidObstacle(0.2, 0.3, 0.8))}>Stop at 0.2 m</Button>
      </LabFrame>
      <LabFrame title="Robot Trajectory Planning Workbench" objective="Build a trapezoidal or triangular teaching profile." expected="2 m, vmax 1 m/s, and amax 1 m/s^2 produce a trapezoid of 3 s." result={trajectory} onReset={() => set_trajectory(null)}>
        <label className="text-xs">Distance<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="2" id="rob-tr-d" aria-label="Distance" /></label>
        <label className="text-xs">Vmax<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-tr-v" aria-label="Vmax" /></label>
        <label className="text-xs">Amax<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-tr-a" aria-label="Amax" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_trajectory(planTrajectory(num('rob-tr-d','2'), num('rob-tr-v','1'), num('rob-tr-a','1'))); onComplete('trajectory'); }}>Run Robot Trajectory Planning Workbench</Button>
        <Button size="sm" onClick={() => { set_trajectory(planTrajectory(2, 1, 1)); onComplete('trajectory'); }}>Plan 2 m trapezoid</Button>
        <Button size="sm" variant="secondary" onClick={() => set_trajectory(planTrajectory(0, 1, 1))}>Reject zero distance</Button>
      </LabFrame>
      <LabFrame title="Differential Drive Robot Simulator" objective="Convert wheel speeds into body velocity." expected="Equal 10 rad/s wheels, radius 0.05 m, give v 0.5 m/s and omega 0." result={diff_drive} onReset={() => set_diff_drive(null)}>
        <label className="text-xs">Left<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="10" id="rob-dd-l" aria-label="Left" /></label>
        <label className="text-xs">Right<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="10" id="rob-dd-r" aria-label="Right" /></label>
        <label className="text-xs">Track<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0.5" id="rob-dd-t" aria-label="Track" /></label>
        <label className="text-xs">Radius<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0.05" id="rob-dd-w" aria-label="Radius" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_diff_drive(simulateDiffDrive(num('rob-dd-l','10'), num('rob-dd-r','10'), num('rob-dd-t','0.5'), num('rob-dd-w','0.05'))); onComplete('diff-drive'); }}>Run Differential Drive Robot Simulator</Button>
        <Button size="sm" onClick={() => { set_diff_drive(simulateDiffDrive(10, 10, 0.5, 0.05)); onComplete('diff-drive'); }}>Drive straight</Button>
        <Button size="sm" variant="secondary" onClick={() => set_diff_drive(simulateDiffDrive(10, 10, 0.5, 0))}>Reject tiny wheel</Button>
      </LabFrame>
      <LabFrame title="Robotic Arm Pick-and-Place Simulator" objective="Solve a teaching pick after a closed grasp command." expected="Object (1, 1) with 1 m links and a closed gripper returns the elbow-up IK solution." result={pick_place} onReset={() => set_pick_place(null)}>
        <label className="text-xs">X<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-pp-x" aria-label="X" /></label>
        <label className="text-xs">Y<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-pp-y" aria-label="Y" /></label>
        <label className="text-xs">L1<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-pp-l1" aria-label="L1" /></label>
        <label className="text-xs">L2<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-pp-l2" aria-label="L2" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_pick_place(simulatePickPlace(num('rob-pp-x','1'), num('rob-pp-y','1'), num('rob-pp-l1','1'), num('rob-pp-l2','1'), true)); onComplete('pick-place'); }}>Run Robotic Arm Pick-and-Place Simulator</Button>
        <Button size="sm" onClick={() => { set_pick_place(simulatePickPlace(1, 1, 1, 1, true)); onComplete('pick-place'); }}>Pick worked object</Button>
        <Button size="sm" variant="secondary" onClick={() => set_pick_place(simulatePickPlace(1, 1, 1, 1, false))}>Reject open gripper</Button>
      </LabFrame>
    </>
  );
}

function RobotLabs({ onComplete }: { onComplete: (id: RoboticsLabId) => void }) {
  const [multi_robot, set_multi_robot] = useState<RoboticsLabResult | null>(null);
  const [drone, set_drone] = useState<RoboticsLabResult | null>(null);
  const [battery, set_battery] = useState<RoboticsLabResult | null>(null);
  const [latency, set_latency] = useState<RoboticsLabResult | null>(null);
  const [fault, set_fault] = useState<RoboticsLabResult | null>(null);
  const [safety_zone, set_safety_zone] = useState<RoboticsLabResult | null>(null);
  const [digital_twin, set_digital_twin] = useState<RoboticsLabResult | null>(null);
  return (
    <>
      <LabFrame title="Multi-Robot Coordination Simulator" objective="Assign teaching tasks to available robots." expected="4 robots, 3 tasks, and 1 failure assign 3 tasks." result={multi_robot} onReset={() => set_multi_robot(null)}>
        <label className="text-xs">Robots<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="4" id="rob-mr-r" aria-label="Robots" /></label>
        <label className="text-xs">Tasks<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="3" id="rob-mr-t" aria-label="Tasks" /></label>
        <label className="text-xs">Failed<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-mr-f" aria-label="Failed" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_multi_robot(coordinateMultiRobot(num('rob-mr-r','4'), num('rob-mr-t','3'), num('rob-mr-f','1'))); onComplete('multi-robot'); }}>Run Multi-Robot Coordination Simulator</Button>
        <Button size="sm" onClick={() => { set_multi_robot(coordinateMultiRobot(4, 3, 1)); onComplete('multi-robot'); }}>Assign 3 tasks</Button>
        <Button size="sm" variant="secondary" onClick={() => set_multi_robot(coordinateMultiRobot(2, 2, 2))}>Reject total failure</Button>
      </LabFrame>
      <LabFrame title="Drone Flight Dynamics Demonstrator" objective="Compare teaching thrust with hover weight. This does not fly a drone." expected="Mass 1.5 kg has hover weight 14.715 N. The laboratory does not authorize a flight." result={drone} onReset={() => set_drone(null)}>
        <label className="text-xs">Roll<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0" id="rob-dr-r" aria-label="Roll" /></label>
        <label className="text-xs">Thrust<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="20" id="rob-dr-t" aria-label="Thrust" /></label>
        <label className="text-xs">Mass<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1.5" id="rob-dr-m" aria-label="Mass" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_drone(demonstrateDrone(num('rob-dr-r','0'), num('rob-dr-t','20'), num('rob-dr-m','1.5'))); onComplete('drone'); }}>Run Drone Flight Dynamics Demonstrator</Button>
        <Button size="sm" onClick={() => { set_drone(demonstrateDrone(0, 20, 1.5)); onComplete('drone'); }}>Show hover weight</Button>
        <Button size="sm" variant="secondary" onClick={() => set_drone(demonstrateDrone(0, 2, 1.5))}>Reject low thrust</Button>
      </LabFrame>
      <LabFrame title="Robot Battery and Energy Calculator" objective="Compute watt hours and a teaching runtime." expected="12 V times 10 Ah is 120 Wh. At 40 W the teaching runtime is 3 h." result={battery} onReset={() => set_battery(null)}>
        <label className="text-xs">Voltage<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="12" id="rob-ba-v" aria-label="Voltage" /></label>
        <label className="text-xs">Ah<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="10" id="rob-ba-a" aria-label="Ah" /></label>
        <label className="text-xs">Watts<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="40" id="rob-ba-w" aria-label="Watts" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_battery(calculateBattery(num('rob-ba-v','12'), num('rob-ba-a','10'), num('rob-ba-w','40'))); onComplete('battery'); }}>Run Robot Battery and Energy Calculator</Button>
        <Button size="sm" onClick={() => { set_battery(calculateBattery(12, 10, 40)); onComplete('battery'); }}>Compute 3 h runtime</Button>
        <Button size="sm" variant="secondary" onClick={() => set_battery(calculateBattery(12, 10, 0))}>Reject zero power</Button>
      </LabFrame>
      <LabFrame title="Robot Communication Latency Simulator" objective="Compare teaching latency with a control period." expected="100 Hz allows 10 ms. 4 ms delay plus 3 ms process time fits." result={latency} onReset={() => set_latency(null)}>
        <label className="text-xs">Delay<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="4" id="rob-la-d" aria-label="Delay" /></label>
        <label className="text-xs">Process<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="3" id="rob-la-p" aria-label="Process" /></label>
        <label className="text-xs">Hz<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="100" id="rob-la-h" aria-label="Hz" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_latency(simulateRobotLatency(num('rob-la-d','4'), num('rob-la-p','3'), num('rob-la-h','100'))); onComplete('latency'); }}>Run Robot Communication Latency Simulator</Button>
        <Button size="sm" onClick={() => { set_latency(simulateRobotLatency(4, 3, 100)); onComplete('latency'); }}>Check 100 Hz budget</Button>
        <Button size="sm" variant="secondary" onClick={() => set_latency(simulateRobotLatency(8, 5, 100))}>Reject missed period</Button>
      </LabFrame>
      <LabFrame title="Robot Fault Recovery Simulator" objective="Choose a safe teaching response to a robot fault." expected="A sensor fault with the watchdog enabled holds and requests a second sensor." result={fault} onReset={() => set_fault(null)}>
        <label className="text-xs">Fault<select className="ml-2 rounded border px-2 py-1" defaultValue="sensor" id="rob-fa-f" aria-label="Fault"><option value="sensor">sensor</option><option value="actuator">actuator</option><option value="comms">comms</option><option value="none">none</option></select></label>
        <Button size="sm" variant="secondary" onClick={() => { set_fault(recoverRobotFault(readInput('rob-fa-f','sensor'), true)); onComplete('fault'); }}>Run Robot Fault Recovery Simulator</Button>
        <Button size="sm" onClick={() => { set_fault(recoverRobotFault('sensor', true)); onComplete('fault'); }}>Recover sensor fault</Button>
        <Button size="sm" variant="secondary" onClick={() => set_fault(recoverRobotFault('sensor', false))}>Reject disabled watchdog</Button>
      </LabFrame>
      <LabFrame title="Robot Safety Zone Demonstrator" objective="Check a teaching safety zone. This is not a certified safety system." expected="A person 2 m away from a 1 m zone is clear. A moving robot with a person inside the zone is rejected." result={safety_zone} onReset={() => set_safety_zone(null)}>
        <label className="text-xs">Distance<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="2" id="rob-sz-d" aria-label="Distance" /></label>
        <label className="text-xs">Zone<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="1" id="rob-sz-z" aria-label="Zone" /></label>
        <label className="text-xs">Speed<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="0.4" id="rob-sz-s" aria-label="Speed" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_safety_zone(demonstrateSafetyZone(num('rob-sz-d','2'), num('rob-sz-z','1'), num('rob-sz-s','0.4'))); onComplete('safety-zone'); }}>Run Robot Safety Zone Demonstrator</Button>
        <Button size="sm" onClick={() => { set_safety_zone(demonstrateSafetyZone(2, 1, 0.4)); onComplete('safety-zone'); }}>Check clear zone</Button>
        <Button size="sm" variant="secondary" onClick={() => set_safety_zone(demonstrateSafetyZone(0.5, 1, 0.4))}>Reject occupied moving zone</Button>
      </LabFrame>
      <LabFrame title="Digital Twin and Simulation Explorer" objective="Compare simulation time with a wall-clock hint." expected="Simulation time 10 s and wall hint 10.2 s show 0.2 s drift. Simulated readings are not hardware." result={digital_twin} onReset={() => set_digital_twin(null)}>
        <label className="text-xs">Sim<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="10" id="rob-tw-s" aria-label="Sim" /></label>
        <label className="text-xs">Wall<input className="ml-2 w-20 rounded border px-2 py-1" defaultValue="10.2" id="rob-tw-w" aria-label="Wall" /></label>
        <Button size="sm" variant="secondary" onClick={() => { set_digital_twin(exploreDigitalTwin(num('rob-tw-s','10'), num('rob-tw-w','10.2'), true)); onComplete('digital-twin'); }}>Run Digital Twin and Simulation Explorer</Button>
        <Button size="sm" onClick={() => { set_digital_twin(exploreDigitalTwin(10, 10.2, true)); onComplete('digital-twin'); }}>Compare clocks</Button>
        <Button size="sm" variant="secondary" onClick={() => set_digital_twin(exploreDigitalTwin(-1, 10, false))}>Reject negative time</Button>
      </LabFrame>
    </>
  );
}
