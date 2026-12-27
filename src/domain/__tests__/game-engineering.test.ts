import { describe, expect, it } from 'vitest';
import {
  GAME_CHALLENGES,
  GAME_COURSE_MODULES,
  GAME_ENGINEERING_SIMULATION_LABEL,
  GAME_LABS,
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
  emptyGameEngineeringProgress,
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
  frameBudgetMs,
  generateWorld,
  manageInterest,
  mapTexture,
  markGameLab,
  masteryFromGameEngineering,
  predictClient,
  projectPoint,
  reconcileServer,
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
} from '@/domain/game-engineering';

describe('game engineering engines', () => {
  it('lists thirty-eight laboratories, twenty-seven modules, and ten paths', () => {
    expect(GAME_LABS).toHaveLength(38);
    expect(GAME_COURSE_MODULES).toHaveLength(27);
    expect(GAME_PATHS).toHaveLength(10);
    expect(GAME_CHALLENGES).toHaveLength(3);
    expect(GAME_ENGINEERING_SIMULATION_LABEL).toMatch(/does not run Unity/);
    expect(GAME_COURSE_MODULES.map((item) => item.id)).toContain('advanced');
  });

  it('computes loop, timestep, and frame-time teaching results', () => {
    expect(frameBudgetMs(60)).toBeCloseTo(16.6666666667, 8);
    expect(visualizeGameLoop(60, false).output).toMatch(/budget 16\.6667 ms/);
    expect(visualizeGameLoop(60, true).ok).toBe(false);
    expect(visualizeGameLoop(60.5, false).ok).toBe(false);
    expect(simulateTimestep('fixed', 120, 60, 16.667).output).toMatch(/steps 1/);
    expect(simulateTimestep('fixed', 120, 60, 8.333).output).toMatch(/steps 0/);
    expect(simulateTimestep('variable', 30, 60, 80).output).toMatch(/variable dt 0\.08/);
    expect(simulateTimestep('fixed', 0, 60, 16).ok).toBe(false);
    expect(analyzeFrameTime(8, 12, 60).output).toMatch(/frame 12 ms within 16\.6667 ms/);
    expect(analyzeFrameTime(8, 20, 60).ok).toBe(false);
    expect(calculateFrameBudget(60, 8, 12).output).toMatch(/remaining 4\.6667 ms/);
    expect(Math.max(8, 12)).toBe(12);
  });

  it('computes ECS, scene, transform, projection, pipeline, shader, depth, draw, light, and texture results', () => {
    expect(exploreEcs(10, 8, 6).output).toBe('10 entities, 6 movers');
    expect(exploreEcs(4, 5, 2).ok).toBe(false);
    expect(exploreSceneGraph(10, 3).output).toBe('child world X 13');
    expect(exploreSceneGraph(2000, 1).ok).toBe(false);
    const two = transform2d(1, 0, 3, 4, 90, 2);
    expect(two.output).toBe('(3, 6)');
    expect(transform2d(1, 0, 0, 0, 0, 0).ok).toBe(false);
    expect(transform3d(1, 0, 0, 0, 2, 0, 0, 1).output).toBe('(1, 2, 0)');
    expect(transform3d(1, 0, 0, 0, 0, 0, 90, 1).output).toBe('(0, 0, -1)');
    expect(projectPoint(0, 0, 1, 90, 1).output).toBe('NDC (0, 0)');
    expect(1 / Math.tan(Math.PI / 4)).toBeCloseTo(1, 10);
    expect(projectPoint(0, 0, 0.05, 90, 1).ok).toBe(false);
    expect(projectPoint(5, 0, 1, 90, 1).ok).toBe(false);
    expect(explorePipeline('fragment').output).toBe('vertex -> assemble -> rasterize -> fragment');
    expect(explorePipeline('mesh-shader-magic').ok).toBe(false);
    expect(demonstrateShader(0.5, 0.25).output).toBe('clip X 0.5, fragment 0.25');
    expect(demonstrateShader(0.5, 1.5).ok).toBe(false);
    expect(depthTest(0.6, 0.2).output).toBe('kept 0.2');
    expect(depthTest(0.6, 0.8).output).toBe('kept 0.6');
    expect(depthTest(0.4, 0.4).ok).toBe(false);
    expect(analyzeDrawCalls(200, true).output).toBe('2 draw calls');
    expect(analyzeDrawCalls(5001, false).ok).toBe(false);
    expect(exploreLighting(0.5, 0.8).output).toBe('Lambert 0.4');
    expect(exploreLighting(-0.4, 0.8).output).toBe('Lambert 0');
    expect(mapTexture(0.25, 0.75).output).toBe('sample UV (0.25, 0.75)');
    expect(mapTexture(1.2, 0.5).ok).toBe(false);
  });

  it('computes animation, physics, collision, spatial, AI, and audio results', () => {
    expect(exploreAnimation('idle', 'move').output).toBe('idle -> walk');
    expect(exploreAnimation('idle', 'stop').ok).toBe(false);
    expect(simulateRigidBody(10, 0, -10, 0.02).output).toBe('y 9.996, v -0.2');
    expect(0 + -10 * 0.02).toBeCloseTo(-0.2, 10);
    expect(10 + -0.2 * 0.02).toBeCloseTo(9.996, 10);
    expect(simulateRigidBody(10, 0, -10, 0.08).ok).toBe(false);
    expect(detectCollision(0, 0, 2, 2, 1, 1, 2, 2).output).toBe('overlap');
    expect(detectCollision(0, 0, 1, 1, 3, 3, 1, 1).output).toBe('no overlap');
    expect(detectCollision(0, 0, 0, 1, 1, 1, 1, 1).ok).toBe(false);
    expect(compareBroadNarrow(10).output).toBe('naive pairs 45, broad candidates 10');
    expect((10 * 9) / 2).toBe(45);
    expect(compareBroadNarrow(1).ok).toBe(false);
    expect(spatialHash(5.2, 3.1, 2).output).toBe('cell (2, 1)');
    expect(Math.floor(5.2 / 2)).toBe(2);
    expect(spatialHash(1, 1, 0).ok).toBe(false);
    expect(findPathAstar(0, 0, 0, 3).output).toMatch(/cost 3/);
    expect(findPathAstar(0, 0, 3, 3).ok).toBe(true);
    expect(findPathAstar(1, 1, 0, 3).ok).toBe(false);
    expect(simulateBehaviorTree(true, 80).output).toBe('attack');
    expect(simulateBehaviorTree(false, 10).output).toBe('flee');
    expect(simulateBehaviorTree(true, 0).ok).toBe(false);
    expect(exploreNpcFsm('patrol', 'see').output).toBe('patrol -> chase');
    expect(exploreNpcFsm('patrol', 'lose').ok).toBe(false);
    expect(attenuateAudio(4, 2, 20).output).toBe('gain 0.5');
    expect(2 / 4).toBe(0.5);
    expect(attenuateAudio(4, 5, 5).ok).toBe(false);
    expect(attenuateAudio(25, 2, 20).output).toBe('gain 0');
  });

  it('computes networking, matchmaking, capacity, backend, and performance results', () => {
    expect(simulateLatency(80, 20).output).toMatch(/one way 40 ms, tick 50 ms/);
    expect(80 / 2).toBe(40);
    expect(1000 / 20).toBe(50);
    expect(simulateLatency(80, 0).ok).toBe(false);
    expect(simulatePacketLoss(100, 5, 12).output).toMatch(/delivered 95, loss 5 percent/);
    expect(simulatePacketLoss(10, 12, 1).ok).toBe(false);
    expect(predictClient(10, 2, 11).output).toBe('predicted 12, server 11');
    expect(predictClient(10, 80, 11).ok).toBe(false);
    expect(reconcileServer(12, 11.5, 1).output).toMatch(/error 0\.5/);
    expect(reconcileServer(12, 9, 1).ok).toBe(false);
    expect(simulateRollback(20, 16, 8).output).toBe('rollback 4 frames');
    expect(simulateRollback(20, 8, 8).ok).toBe(false);
    expect(simulateRollback(10, 12, 8).ok).toBe(false);
    expect(manageInterest(0, 4, 5).output).toBe('replicate, distance 4');
    expect(manageInterest(0, 9, 5).ok).toBe(false);
    expect(simulateMatchmaking(1000, 1040, 50, 0).output).toMatch(/match, delta 40/);
    expect(simulateMatchmaking(1000, 1200, 50, 0).ok).toBe(false);
    expect(simulateMatchmaking(1000, 1080, 50, 30).ok).toBe(true);
    expect(calculateCapacity(20, 16, 0.5).output).toBe('32 players per tick budget');
    expect(Math.floor(16 / 0.5)).toBe(32);
    expect(calculateCapacity(20, 80, 0.5).ok).toBe(false);
    expect(estimateSnapshotBandwidth(32, 200, 20).output).toBe('128000 bytes/s');
    expect(32 * 200 * 20).toBe(128000);
    expect(estimateSnapshotBandwidth(0, 200, 20).ok).toBe(false);
    expect(exploreBackend('inventory').output).toMatch(/idempotent/);
    expect(exploreBackend('loot-box-hack').ok).toBe(false);
    expect(analyzeBottleneck(14, 9).output).toBe('CPU bound');
    expect(analyzeBottleneck(9, 14).output).toBe('GPU bound');
    expect(analyzeBottleneck(0, 0).ok).toBe(false);
    expect(calculateMemoryBudget(100, 40, 20, 200).output).toBe('used 160 MB, free 40 MB');
    expect(calculateMemoryBudget(160, 40, 20, 200).ok).toBe(false);
    expect(simulateStreaming(10, 80, 100).output).toBe('resident after load 90 MB');
    expect(simulateStreaming(30, 80, 100).ok).toBe(false);
    const height = generateWorld(7, 3, 5);
    expect(height.ok).toBe(true);
    expect(generateWorld(7, 3, 5).output).toBe(height.output);
    expect(generateWorld(7.5, 3, 5).ok).toBe(false);
    const hash = (7 * 374761393 + 3 * 668265263 + 5 * 1274126177) >>> 0;
    expect(height.output).toBe(`height ${hash % 16}`);
    expect(exploreTelemetry('retention', 42).output).toBe('retention 42');
    expect(exploreTelemetry('retention', 140).ok).toBe(false);
  });

  it('records laboratory evidence without inventing mastery', () => {
    const empty = emptyGameEngineeringProgress();
    expect(masteryFromGameEngineering(empty).score).toBe(0);
    const next = markGameLab(empty, 'game-loop');
    expect(next.completedLabIds).toEqual(['game-loop']);
    expect(markGameLab(next, 'game-loop').completedLabIds).toEqual(['game-loop']);
  });
});
