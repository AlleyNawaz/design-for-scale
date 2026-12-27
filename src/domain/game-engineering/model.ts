export const GAME_ENGINEERING_SIMULATION_LABEL =
  'Educational simulation. This laboratory computes a bounded teaching model. It does not run Unity, Unreal Engine, Godot, Vulkan, Direct3D, Metal, a native GPU, a live multiplayer server, or a measured game benchmark.';

export const GAME_LABS = [
  { id: 'game-loop', title: 'Game Loop Visualizer', section: 'Loop' },
  { id: 'timestep', title: 'Fixed versus Variable Timestep Simulator', section: 'Loop' },
  { id: 'frame-time', title: 'Frame-Time Analyzer', section: 'Loop' },
  { id: 'ecs', title: 'Entity Component System Explorer', section: 'Engine' },
  { id: 'scene-graph', title: 'Scene Graph Explorer', section: 'Engine' },
  { id: 'transform-2d', title: '2D Coordinate Transformation Lab', section: 'Graphics' },
  { id: 'transform-3d', title: '3D Transformation Workbench', section: 'Graphics' },
  { id: 'projection', title: 'Camera Projection Simulator', section: 'Graphics' },
  { id: 'pipeline', title: 'Rendering Pipeline Explorer', section: 'Graphics' },
  { id: 'shader', title: 'Vertex and Fragment Shader Demonstrator', section: 'Graphics' },
  { id: 'depth', title: 'Depth Buffer Simulator', section: 'Graphics' },
  { id: 'draw-calls', title: 'Draw Call and Batching Analyzer', section: 'Graphics' },
  { id: 'lighting', title: 'Lighting and Material Explorer', section: 'Graphics' },
  { id: 'texture', title: 'Texture Mapping Demonstrator', section: 'Graphics' },
  { id: 'animation', title: 'Skeletal Animation State Explorer', section: 'Sim' },
  { id: 'physics', title: 'Rigid Body Physics Simulator', section: 'Sim' },
  { id: 'collision', title: 'Collision Detection Explorer', section: 'Sim' },
  { id: 'broad-narrow', title: 'Broad-Phase and Narrow-Phase Comparison', section: 'Sim' },
  { id: 'spatial-hash', title: 'Spatial Hashing Simulator', section: 'Sim' },
  { id: 'astar', title: 'A* Pathfinding Workbench', section: 'AI' },
  { id: 'behavior-tree', title: 'Behavior Tree Simulator', section: 'AI' },
  { id: 'npc-fsm', title: 'NPC State Machine Explorer', section: 'AI' },
  { id: 'audio', title: 'Audio Attenuation Simulator', section: 'AI' },
  { id: 'latency', title: 'Multiplayer Latency Simulator', section: 'Net' },
  { id: 'packet-loss', title: 'Packet Loss and Jitter Simulator', section: 'Net' },
  { id: 'prediction', title: 'Client Prediction Simulator', section: 'Net' },
  { id: 'reconciliation', title: 'Server Reconciliation Demonstrator', section: 'Net' },
  { id: 'rollback', title: 'Rollback Networking Simulator', section: 'Net' },
  { id: 'interest', title: 'Multiplayer Interest Management Explorer', section: 'Net' },
  { id: 'matchmaking', title: 'Matchmaking Simulator', section: 'Online' },
  { id: 'capacity', title: 'Game Server Capacity Calculator', section: 'Online' },
  { id: 'backend', title: 'Game Backend Architecture Workbench', section: 'Online' },
  { id: 'bottleneck', title: 'CPU and GPU Bottleneck Analyzer', section: 'Perf' },
  { id: 'frame-budget', title: 'Frame Budget Calculator', section: 'Perf' },
  { id: 'memory-budget', title: 'Game Memory Budget Calculator', section: 'Perf' },
  { id: 'streaming', title: 'Asset Streaming Simulator', section: 'Perf' },
  { id: 'procgen', title: 'Procedural World Generation Demonstrator', section: 'Perf' },
  { id: 'telemetry', title: 'Live Game Telemetry Explorer', section: 'Online' },
] as const;

export type GameLabId = (typeof GAME_LABS)[number]['id'];

export interface GameLabResult {
  ok: boolean;
  exact: boolean;
  output: string;
  steps: string[];
  error?: string;
}

export function gameOk(output: string, steps: string[], exact = true): GameLabResult {
  return { ok: true, exact, output, steps };
}

export function gameFail(error: string, steps: string[] = []): GameLabResult {
  return { ok: false, exact: true, output: '', steps, error };
}
