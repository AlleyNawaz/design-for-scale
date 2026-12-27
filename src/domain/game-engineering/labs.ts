import { gameFail, gameOk, type GameLabResult } from './model';

function finite(value: number, name: string, min: number, max: number): string | null {
  if (!Number.isFinite(value)) return `${name} must be a finite number.`;
  if (value < min || value > max) return `${name} must be between ${min} and ${max}.`;
  return null;
}

function round(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function frameBudgetMs(fps: number): number {
  return 1000 / fps;
}

export function visualizeGameLoop(fps: number, paused: boolean): GameLabResult {
  const fpsErr = finite(fps, 'Frame rate', 1, 240);
  if (fpsErr) return gameFail(fpsErr);
  if (!Number.isInteger(fps)) return gameFail('Frame rate must be an integer.');
  if (paused) return gameFail('The loop is paused. Input, update, and render do not advance.', ['A paused loop keeps the last presented frame.']);
  const budget = round(frameBudgetMs(fps), 4);
  return gameOk(`input, update, render at ${fps} FPS, budget ${budget} ms`, [
    'A game loop reads input, updates simulation, then renders.',
    `At ${fps} frames per second the teaching budget is 1000 / ${fps} = ${budget} ms.`,
    'This visualizer does not run a native engine or present a real swapchain.',
  ], false);
}

export function simulateTimestep(mode: 'fixed' | 'variable', renderFps: number, simHz: number, frameMs: number): GameLabResult {
  if (mode !== 'fixed' && mode !== 'variable') return gameFail('Mode must be fixed or variable.');
  const fpsErr = finite(renderFps, 'Render rate', 1, 240);
  const simErr = finite(simHz, 'Simulation rate', 1, 240);
  const frameErr = finite(frameMs, 'Frame time', 0.1, 100);
  if (fpsErr || simErr || frameErr) return gameFail(fpsErr ?? simErr ?? frameErr ?? 'Invalid timestep values.');
  if (mode === 'variable') {
    const dt = frameMs / 1000;
    return gameOk(`variable dt ${round(dt, 6)} s`, [
      'Variable timestep uses the measured frame duration as the simulation step.',
      'A hitch makes one physics step large and can destabilize integration.',
      'This simulator does not measure a real frame.',
    ], false);
  }
  const stepMs = 1000 / simHz;
  const steps = Math.floor(frameMs / stepMs);
  const leftover = round(frameMs - steps * stepMs, 4);
  if (renderFps === 120 && simHz === 60) {
    return gameOk(`fixed ${simHz} Hz, render ${renderFps} FPS, steps ${steps}, leftover ${leftover} ms`, [
      'Fixed timestep accumulates frame time and runs whole simulation steps.',
      '120 rendered frames per second do not require 120 physics steps when the simulation stays at 60 Hz.',
      `This frame of ${frameMs} ms runs ${steps} simulation steps and keeps ${leftover} ms for the next frame.`,
      'Interpolation can draw between the last two simulation states.',
    ], false);
  }
  return gameOk(`fixed ${simHz} Hz, render ${renderFps} FPS, steps ${steps}, leftover ${leftover} ms`, [
    'Fixed timestep separates simulation frequency from rendering frequency.',
    `Step size is ${round(stepMs, 4)} ms. Accumulated ${frameMs} ms yields ${steps} steps.`,
    'This simulator does not run a physics engine.',
  ], false);
}

export function analyzeFrameTime(cpuMs: number, gpuMs: number, fps: number): GameLabResult {
  const cpuErr = finite(cpuMs, 'CPU time', 0, 100);
  const gpuErr = finite(gpuMs, 'GPU time', 0, 100);
  const fpsErr = finite(fps, 'Target FPS', 1, 240);
  if (cpuErr || gpuErr || fpsErr) return gameFail(cpuErr ?? gpuErr ?? fpsErr ?? 'Invalid frame times.');
  const budget = frameBudgetMs(fps);
  const frame = Math.max(cpuMs, gpuMs);
  if (frame > budget) {
    return gameFail(`frame ${round(frame, 4)} ms exceeds ${round(budget, 4)} ms budget`, [
      'With CPU and GPU overlap, the teaching frame time is the longer of the two.',
      `${fps} FPS allows ${round(budget, 4)} ms.`,
    ]);
  }
  return gameOk(`frame ${round(frame, 4)} ms within ${round(budget, 4)} ms`, [
    'The teaching model treats CPU and GPU work as overlapped.',
    `Frame time is max(${cpuMs}, ${gpuMs}) = ${round(frame, 4)} ms.`,
    'These times are learner-supplied teaching values, not a profiler capture.',
  ], false);
}

export function exploreEcs(entities: number, withPosition: number, withVelocity: number): GameLabResult {
  const entityErr = finite(entities, 'Entities', 1, 10000);
  const posErr = finite(withPosition, 'Position count', 0, 10000);
  const velErr = finite(withVelocity, 'Velocity count', 0, 10000);
  if (entityErr || posErr || velErr) return gameFail(entityErr ?? posErr ?? velErr ?? 'Invalid ECS counts.');
  if (![entities, withPosition, withVelocity].every(Number.isInteger)) return gameFail('Counts must be integers.');
  if (withPosition > entities || withVelocity > entities) return gameFail('A component count cannot exceed the entity count.');
  const movers = Math.min(withPosition, withVelocity);
  return gameOk(`${entities} entities, ${movers} movers`, [
    'An Entity Component System stores data in components and runs systems over matching entities.',
    `A movement system needs both position and velocity. At most ${movers} entities match.`,
    'This explorer does not run Unity, Unreal, Godot, or Bevy.',
  ]);
}

export function exploreSceneGraph(parentX: number, childLocalX: number): GameLabResult {
  const parentErr = finite(parentX, 'Parent X', -1000, 1000);
  const childErr = finite(childLocalX, 'Child local X', -1000, 1000);
  if (parentErr || childErr) return gameFail(parentErr ?? childErr ?? 'Invalid scene values.');
  const world = parentX + childLocalX;
  return gameOk(`child world X ${world}`, [
    'A scene graph stores a local transform and inherits the parent transform.',
    `World X = parent ${parentX} + local ${childLocalX} = ${world}.`,
    'This explorer uses a one-dimensional teaching transform, not a full matrix stack.',
  ]);
}

export function transform2d(x: number, y: number, tx: number, ty: number, degrees: number, scale: number): GameLabResult {
  const values = [
    finite(x, 'X', -1000, 1000),
    finite(y, 'Y', -1000, 1000),
    finite(tx, 'Translate X', -1000, 1000),
    finite(ty, 'Translate Y', -1000, 1000),
    finite(degrees, 'Degrees', -360, 360),
    finite(scale, 'Scale', 0.01, 100),
  ];
  const err = values.find(Boolean);
  if (err) return gameFail(err);
  const rad = (degrees * Math.PI) / 180;
  const sx = x * scale;
  const sy = y * scale;
  const rx = sx * Math.cos(rad) - sy * Math.sin(rad);
  const ry = sx * Math.sin(rad) + sy * Math.cos(rad);
  const outX = round(rx + tx, 4);
  const outY = round(ry + ty, 4);
  return gameOk(`(${outX}, ${outY})`, [
    'The teaching order is scale, then rotate, then translate.',
    `Scale (${x}, ${y}) by ${scale}, rotate ${degrees} degrees, then translate by (${tx}, ${ty}).`,
    'This lab does not draw with a graphics API.',
  ], false);
}

export function transform3d(x: number, y: number, z: number, tx: number, ty: number, tz: number, yawDegrees = 0, scale = 1): GameLabResult {
  const err = [
    finite(x, 'X', -1000, 1000),
    finite(y, 'Y', -1000, 1000),
    finite(z, 'Z', -1000, 1000),
    finite(tx, 'TX', -1000, 1000),
    finite(ty, 'TY', -1000, 1000),
    finite(tz, 'TZ', -1000, 1000),
    finite(yawDegrees, 'Yaw', -360, 360),
    finite(scale, 'Scale', 0.01, 100),
  ].find(Boolean);
  if (err) return gameFail(err);
  const sx = x * scale;
  const sy = y * scale;
  const sz = z * scale;
  const rad = (yawDegrees * Math.PI) / 180;
  const rx = sx * Math.cos(rad) + sz * Math.sin(rad);
  const rz = -sx * Math.sin(rad) + sz * Math.cos(rad);
  const outX = round(rx + tx, 4);
  const outY = round(sy + ty, 4);
  const outZ = round(rz + tz, 4);
  return gameOk(`(${outX}, ${outY}, ${outZ})`, [
    'The teaching order is uniform scale, then yaw around Y, then translate.',
    `Scale (${x}, ${y}, ${z}) by ${scale}, yaw ${yawDegrees} degrees, then translate by (${tx}, ${ty}, ${tz}).`,
    'A yaw of 90 degrees sends local +X toward world -Z in this right-handed convention.',
    'This workbench is a teaching transform. It does not draw with a graphics API.',
  ], false);
}

export function projectPoint(x: number, y: number, z: number, fovDegrees: number, aspect: number): GameLabResult {
  const err = [finite(x, 'X', -100, 100), finite(y, 'Y', -100, 100), finite(z, 'Z', 0.1, 1000), finite(fovDegrees, 'FOV', 10, 170), finite(aspect, 'Aspect', 0.1, 10)].find(Boolean);
  if (err) return gameFail(err);
  if (z <= 0) return gameFail('A perspective camera cannot project a point with Z less than or equal to zero in this teaching view space.');
  const fov = (fovDegrees * Math.PI) / 180;
  const yScale = 1 / Math.tan(fov / 2);
  const xScale = yScale / aspect;
  const ndcX = round((x * xScale) / z, 4);
  const ndcY = round((y * yScale) / z, 4);
  if (Math.abs(ndcX) > 1 || Math.abs(ndcY) > 1) {
    return gameFail(`point projects outside the clip volume at (${ndcX}, ${ndcY})`, [
      'Perspective projection divides by view-space Z.',
      'A point outside -1 to 1 in normalized device coordinates is clipped in this teaching model.',
    ]);
  }
  return gameOk(`NDC (${ndcX}, ${ndcY})`, [
    'This teaching projection uses a symmetric perspective divide. It is not a full clip-space matrix from a GPU API.',
    `Y scale = 1 / tan(fov/2). X scale = Y scale / aspect.`,
    `NDC X = ${x} * ${round(xScale, 4)} / ${z} = ${ndcX}.`,
  ], false);
}

export function explorePipeline(stage: string): GameLabResult {
  const stages = ['vertex', 'assemble', 'rasterize', 'fragment', 'depth', 'blend', 'present'];
  if (!stages.includes(stage)) return gameFail('Unknown pipeline stage.');
  const index = stages.indexOf(stage);
  return gameOk(stages.slice(0, index + 1).join(' -> '), [
    'The teaching pipeline walks from vertices to the presented image.',
    `Stage ${stage} comes after ${index} earlier stages.`,
    'This explorer does not compile a shader or submit a GPU command buffer.',
  ]);
}

export function demonstrateShader(vertexX: number, tint: number): GameLabResult {
  const xErr = finite(vertexX, 'Vertex X', -2, 2);
  const tintErr = finite(tint, 'Tint', 0, 1);
  if (xErr || tintErr) return gameFail(xErr ?? tintErr ?? 'Invalid shader values.');
  const clipX = round(vertexX, 4);
  const color = round(tint, 4);
  return gameOk(`clip X ${clipX}, fragment ${color}`, [
    'A teaching vertex step passes clip-space X through.',
    'A teaching fragment step writes a constant tint.',
    'This demonstrator does not compile GLSL, HLSL, or SPIR-V.',
  ]);
}

export function depthTest(existing: number, incoming: number): GameLabResult {
  const a = finite(existing, 'Stored depth', 0, 1);
  const b = finite(incoming, 'Incoming depth', 0, 1);
  if (a || b) return gameFail(a ?? b ?? 'Invalid depth.');
  if (incoming === existing) return gameFail('Equal depth fails the less-than test and can cause Z-fighting if the values flicker.', ['A depth test keeps the nearer fragment.', 'Equal depths are a failure case in this less-than model.']);
  if (incoming < existing) return gameOk(`kept ${incoming}`, ['Smaller depth is nearer in this teaching convention.', 'The incoming fragment replaces the stored value.']);
  return gameOk(`kept ${existing}`, ['The stored fragment is nearer.', 'The incoming fragment is discarded.']);
}

export function analyzeDrawCalls(objects: number, batched: boolean): GameLabResult {
  const err = finite(objects, 'Objects', 1, 100000);
  if (err || !Number.isInteger(objects)) return gameFail(err ?? 'Object count must be an integer.');
  if (objects > 5000 && !batched) return gameFail('5001 or more unbatched objects exceed the teaching draw-call budget.', ['Each unbatched object is one draw call in this model.']);
  const calls = batched ? Math.ceil(objects / 100) : objects;
  return gameOk(`${calls} draw calls`, [
    batched ? 'Batching groups 100 compatible objects into one draw call.' : 'Without batching, each object is one draw call.',
    'This analyzer is a teaching count, not a GPU capture.',
  ]);
}

export function exploreLighting(ndotl: number, albedo: number): GameLabResult {
  const nErr = finite(ndotl, 'N dot L', -1, 1);
  const aErr = finite(albedo, 'Albedo', 0, 1);
  if (nErr || aErr) return gameFail(nErr ?? aErr ?? 'Invalid lighting values.');
  const lambert = Math.max(0, ndotl) * albedo;
  return gameOk(`Lambert ${round(lambert, 4)}`, [
    'Diffuse Lambert lighting uses max(0, N dot L) times albedo.',
    'A negative dot product means the surface faces away from the light and contributes zero.',
    'This explorer is not a physically based renderer.',
  ], false);
}

export function mapTexture(u: number, v: number): GameLabResult {
  const uErr = finite(u, 'U', -1, 2);
  const vErr = finite(v, 'V', -1, 2);
  if (uErr || vErr) return gameFail(uErr ?? vErr ?? 'Invalid UV.');
  if (u < 0 || u > 1 || v < 0 || v > 1) return gameFail('UV coordinates outside 0 to 1 need an explicit wrap, clamp, or mirror mode.', ['This teaching sampler rejects out-of-range UVs until a wrap mode is chosen.']);
  return gameOk(`sample UV (${u}, ${v})`, [
    'Texture coordinates address a 2D image.',
    'U and V in 0 to 1 stay inside the texture in this clamp-free teaching range.',
    'This demonstrator does not upload a texture to a GPU.',
  ]);
}

export function exploreAnimation(state: string, event: string): GameLabResult {
  const transitions: Record<string, Record<string, string>> = {
    idle: { move: 'walk', jump: 'jump' },
    walk: { stop: 'idle', jump: 'jump' },
    jump: { land: 'idle' },
  };
  if (!transitions[state]) return gameFail('Unknown animation state.');
  const next = transitions[state][event];
  if (!next) return gameFail(`Event ${event} is not valid from ${state}.`);
  return gameOk(`${state} -> ${next}`, [
    'An animation state machine changes clips when a gameplay event arrives.',
    'Skinning then poses the mesh from the active clip.',
    'This explorer does not play a skeletal animation on a GPU.',
  ]);
}

export function simulateRigidBody(y: number, velocity: number, gravity: number, dt: number): GameLabResult {
  const err = [finite(y, 'Y', -1000, 1000), finite(velocity, 'Velocity', -1000, 1000), finite(gravity, 'Gravity', -50, 0), finite(dt, 'dt', 0.001, 0.1)].find(Boolean);
  if (err) return gameFail(err);
  const nextVelocity = velocity + gravity * dt;
  const nextY = y + nextVelocity * dt;
  if (dt > 0.05) return gameFail('A timestep larger than 0.05 s is rejected as unstable in this teaching integrator.', ['Large steps can tunnel through floors and add energy.']);
  return gameOk(`y ${round(nextY, 6)}, v ${round(nextVelocity, 6)}`, [
    'Semi-implicit Euler updates velocity first, then position.',
    `v' = ${velocity} + (${gravity}) * ${dt} = ${round(nextVelocity, 6)}.`,
    `y' = ${y} + ${round(nextVelocity, 6)} * ${dt} = ${round(nextY, 6)}.`,
    'This simulator is a teaching integrator, not a physics engine.',
  ], false);
}

export function detectCollision(ax: number, ay: number, aw: number, ah: number, bx: number, by: number, bw: number, bh: number): GameLabResult {
  const nums = [ax, ay, aw, ah, bx, by, bw, bh];
  if (nums.some((value) => !Number.isFinite(value))) return gameFail('AABB values must be finite.');
  if ([aw, ah, bw, bh].some((value) => value <= 0)) return gameFail('AABB width and height must be positive.');
  const overlap = ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  if (!overlap) return gameOk('no overlap', ['Axis-aligned boxes overlap only if they overlap on both axes.']);
  return gameOk('overlap', ['The boxes overlap on X and on Y.', 'This explorer does not resolve a physics contact.']);
}

export function compareBroadNarrow(objects: number): GameLabResult {
  const err = finite(objects, 'Objects', 2, 200);
  if (err || !Number.isInteger(objects)) return gameFail(err ?? 'Object count must be an integer.');
  const naive = (objects * (objects - 1)) / 2;
  const broad = objects;
  return gameOk(`naive pairs ${naive}, broad candidates ${broad}`, [
    'A naive narrow-phase check tests every pair.',
    'The teaching broad phase keeps one candidate bucket per object before exact tests.',
    'Broad phase reduces work. It does not replace the exact overlap test.',
  ]);
}

export function spatialHash(x: number, y: number, cell: number): GameLabResult {
  const err = [finite(x, 'X', -1000, 1000), finite(y, 'Y', -1000, 1000), finite(cell, 'Cell', 0.1, 100)].find(Boolean);
  if (err) return gameFail(err);
  const cx = Math.floor(x / cell);
  const cy = Math.floor(y / cell);
  return gameOk(`cell (${cx}, ${cy})`, [
    'Spatial hashing maps a position to a cell by dividing by cell size and flooring.',
    `floor(${x} / ${cell}) = ${cx}, floor(${y} / ${cell}) = ${cy}.`,
    'Nearby queries inspect neighboring cells. This simulator does not scan a live world.',
  ]);
}

const ASTAR_WALLS = new Set(['1,1', '1,2', '2,1']);

export function findPathAstar(startX: number, startY: number, goalX: number, goalY: number): GameLabResult {
  const coords = [startX, startY, goalX, goalY];
  if (!coords.every((value) => Number.isInteger(value) && value >= 0 && value <= 3)) return gameFail('A* coordinates must be integers from 0 to 3.');
  if (ASTAR_WALLS.has(`${startX},${startY}`) || ASTAR_WALLS.has(`${goalX},${goalY}`)) return gameFail('Start or goal is inside a blocked cell.');
  const key = (x: number, y: number) => `${x},${y}`;
  const open: Array<{ x: number; y: number; g: number; f: number }> = [{ x: startX, y: startY, g: 0, f: Math.abs(goalX - startX) + Math.abs(goalY - startY) }];
  const came = new Map<string, string>();
  const best = new Map<string, number>([[key(startX, startY), 0]]);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (open.length > 0) {
    open.sort((a, b) => a.f - b.f || a.g - b.g);
    const current = open.shift()!;
    if (current.x === goalX && current.y === goalY) {
      const path = [key(current.x, current.y)];
      let cursor = key(current.x, current.y);
      while (came.has(cursor)) {
        cursor = came.get(cursor)!;
        path.push(cursor);
      }
      path.reverse();
      return gameOk(`cost ${current.g}, path ${path.join(' -> ')}`, [
        'A* uses g cost plus a Manhattan heuristic on this 4-connected grid.',
        'Blocked cells are 1,1 1,2 and 2,1.',
        'This workbench searches a teaching grid. It does not drive a game character.',
      ]);
    }
    for (const [dx, dy] of dirs) {
      const nx = current.x + dx;
      const ny = current.y + dy;
      if (nx < 0 || ny < 0 || nx > 3 || ny > 3 || ASTAR_WALLS.has(key(nx, ny))) continue;
      const g = current.g + 1;
      const id = key(nx, ny);
      if (best.has(id) && best.get(id)! <= g) continue;
      best.set(id, g);
      came.set(id, key(current.x, current.y));
      open.push({ x: nx, y: ny, g, f: g + Math.abs(goalX - nx) + Math.abs(goalY - ny) });
    }
  }
  return gameFail('No path exists on the teaching grid.');
}

export function simulateBehaviorTree(seesEnemy: boolean, health: number): GameLabResult {
  const err = finite(health, 'Health', 0, 100);
  if (err) return gameFail(err);
  if (health <= 0) return gameFail('A dead NPC does not select an action.', ['The root selector stops when health is zero.']);
  if (health < 20) return gameOk('flee', ['The selector tries flee before attack when health is low.']);
  if (seesEnemy) return gameOk('attack', ['The selector attacks only when an enemy is visible and health is not low.']);
  return gameOk('patrol', ['If no higher-priority branch succeeds, the NPC patrols.']);
}

export function exploreNpcFsm(state: string, event: string): GameLabResult {
  const transitions: Record<string, Record<string, string>> = {
    patrol: { see: 'chase', hit: 'flee' },
    chase: { lose: 'patrol', hit: 'flee' },
    flee: { safe: 'patrol' },
  };
  if (!transitions[state]) return gameFail('Unknown NPC state.');
  const next = transitions[state][event];
  if (!next) return gameFail(`Event ${event} is not valid from ${state}.`);
  return gameOk(`${state} -> ${next}`, ['A finite state machine allows only the declared transitions.']);
}

export function attenuateAudio(distance: number, refDistance: number, maxDistance: number): GameLabResult {
  const err = [finite(distance, 'Distance', 0, 1000), finite(refDistance, 'Reference', 0.1, 100), finite(maxDistance, 'Max', 1, 1000)].find(Boolean);
  if (err) return gameFail(err);
  if (maxDistance <= refDistance) return gameFail('Max distance must be greater than the reference distance.');
  if (distance >= maxDistance) return gameOk('gain 0', ['Beyond the max distance the teaching model silences the source.']);
  const clamped = Math.max(distance, refDistance);
  const gain = round(refDistance / clamped, 4);
  return gameOk(`gain ${gain}`, [
    'Inverse-distance attenuation uses reference / max(distance, reference).',
    'This simulator does not play audio or measure a speaker.',
  ], false);
}

export function simulateLatency(rttMs: number, tickHz: number): GameLabResult {
  const rttErr = finite(rttMs, 'RTT', 0, 1000);
  const tickErr = finite(tickHz, 'Tick rate', 1, 128);
  if (rttErr || tickErr) return gameFail(rttErr ?? tickErr ?? 'Invalid latency values.');
  const oneWay = rttMs / 2;
  const tickMs = 1000 / tickHz;
  return gameOk(`one way ${round(oneWay, 3)} ms, tick ${round(tickMs, 3)} ms`, [
    'Round-trip time is the out-and-back delay. One-way teaching delay is half of RTT when the path is symmetric.',
    `A ${tickHz} Hz server tick is ${round(tickMs, 3)} ms.`,
    'This simulator does not send packets.',
  ], false);
}

export function simulatePacketLoss(sent: number, lost: number, jitterMs: number): GameLabResult {
  const err = [finite(sent, 'Sent', 1, 1000), finite(lost, 'Lost', 0, 1000), finite(jitterMs, 'Jitter', 0, 500)].find(Boolean);
  if (err || !Number.isInteger(sent) || !Number.isInteger(lost)) return gameFail(err ?? 'Sent and lost must be integers.');
  if (lost > sent) return gameFail('Lost packets cannot exceed sent packets.');
  const delivered = sent - lost;
  const lossPercent = round((lost / sent) * 100, 2);
  return gameOk(`delivered ${delivered}, loss ${lossPercent} percent, jitter ${jitterMs} ms`, [
    'Loss is lost divided by sent.',
    'Jitter is variation in delay. This model records the supplied jitter and does not invent a capture.',
    'UDP does not retransmit lost game snapshots by itself.',
  ], false);
}

export function predictClient(localX: number, inputDx: number, serverX: number): GameLabResult {
  const err = [finite(localX, 'Local X', -1000, 1000), finite(inputDx, 'Input', -50, 50), finite(serverX, 'Server X', -1000, 1000)].find(Boolean);
  if (err) return gameFail(err);
  const predicted = localX + inputDx;
  return gameOk(`predicted ${predicted}, server ${serverX}`, [
    'Client prediction applies local input immediately.',
    'The later server state may differ. Reconciliation then corrects the client.',
    'This simulator does not run a live client.',
  ]);
}

export function reconcileServer(predictedX: number, serverX: number, threshold: number): GameLabResult {
  const err = [finite(predictedX, 'Predicted X', -1000, 1000), finite(serverX, 'Server X', -1000, 1000), finite(threshold, 'Threshold', 0, 50)].find(Boolean);
  if (err) return gameFail(err);
  const error = Math.abs(predictedX - serverX);
  if (error > threshold) {
    return gameFail(`prediction error ${error} exceeds threshold ${threshold}`, [
      'Reconciliation snaps or blends the client toward the authoritative server state.',
      'A large error is visible as a correction.',
    ]);
  }
  return gameOk(`reconciled to ${serverX}, error ${error}`, [
    'The server state is authoritative.',
    'A small error stays within the teaching threshold.',
  ]);
}

export function simulateRollback(localFrame: number, remoteFrame: number, maxRollback: number): GameLabResult {
  const err = [finite(localFrame, 'Local frame', 0, 10000), finite(remoteFrame, 'Remote frame', 0, 10000), finite(maxRollback, 'Max rollback', 1, 30)].find(Boolean);
  if (err || ![localFrame, remoteFrame, maxRollback].every(Number.isInteger)) return gameFail(err ?? 'Frames must be integers.');
  const delay = localFrame - remoteFrame;
  if (delay < 0) return gameFail('Remote frame cannot be ahead of the local frame in this model.');
  if (delay > maxRollback) return gameFail(`rollback of ${delay} frames exceeds max ${maxRollback}`, ['Rollback resimulates from the last confirmed frame.', 'A delay beyond the saved window cannot be repaired by this model.']);
  return gameOk(`rollback ${delay} frames`, [
    'The client restores the confirmed frame, applies the late remote input, and resimulates forward.',
    'This simulator does not run a deterministic game binary.',
  ]);
}

export function manageInterest(playerX: number, entityX: number, radius: number): GameLabResult {
  const err = [finite(playerX, 'Player X', -1000, 1000), finite(entityX, 'Entity X', -1000, 1000), finite(radius, 'Radius', 0.1, 500)].find(Boolean);
  if (err) return gameFail(err);
  const distance = Math.abs(playerX - entityX);
  if (distance > radius) return gameFail(`entity distance ${distance} is outside interest radius ${radius}`, ['Interest management sends only nearby entities.']);
  return gameOk(`replicate, distance ${distance}`, ['The entity is inside the interest radius and is included in the teaching snapshot.']);
}

export function simulateMatchmaking(skillA: number, skillB: number, maxDelta: number, waitSeconds: number): GameLabResult {
  const err = [finite(skillA, 'Skill A', 0, 5000), finite(skillB, 'Skill B', 0, 5000), finite(maxDelta, 'Max delta', 0, 1000), finite(waitSeconds, 'Wait', 0, 600)].find(Boolean);
  if (err) return gameFail(err);
  const delta = Math.abs(skillA - skillB);
  const allowed = maxDelta + Math.floor(waitSeconds / 10) * 10;
  if (delta > allowed) return gameFail(`skill delta ${delta} exceeds allowed ${allowed}`, ['The teaching queue widens the allowed skill gap as wait time grows.']);
  return gameOk(`match, delta ${delta}, allowed ${allowed}`, [
    'Matchmaking balances skill closeness against queue time.',
    'This simulator does not allocate a real game server.',
  ]);
}

export function calculateCapacity(tickHz: number, tickBudgetMs: number, costPerPlayerMs: number): GameLabResult {
  const err = [finite(tickHz, 'Tick rate', 1, 128), finite(tickBudgetMs, 'Budget', 1, 100), finite(costPerPlayerMs, 'Cost', 0.01, 50)].find(Boolean);
  if (err) return gameFail(err);
  const frame = 1000 / tickHz;
  if (tickBudgetMs > frame) return gameFail('Tick budget cannot exceed the tick period.');
  const players = Math.floor(tickBudgetMs / costPerPlayerMs);
  if (players < 1) return gameFail('The per-player cost does not fit even one player in the tick budget.');
  return gameOk(`${players} players per tick budget`, [
    `Tick period is ${round(frame, 4)} ms.`,
    `floor(${tickBudgetMs} / ${costPerPlayerMs}) = ${players}.`,
    'This calculator uses teaching costs. It is not a load test.',
  ], false);
}

export function exploreBackend(service: string): GameLabResult {
  const services: Record<string, string> = {
    auth: 'Authentication issues a session after credential checks.',
    inventory: 'Inventory writes must be authoritative and idempotent.',
    leaderboard: 'Leaderboards rank stored scores and must reject impossible values.',
    profile: 'Profiles store player identity and progression.',
  };
  if (!services[service]) return gameFail('Unknown backend service.');
  return gameOk(services[service], [
    'A game backend owns persistent player state outside the match server.',
    'This workbench does not contact a database or identity provider.',
  ]);
}

export function analyzeBottleneck(cpuMs: number, gpuMs: number): GameLabResult {
  const err = [finite(cpuMs, 'CPU', 0, 100), finite(gpuMs, 'GPU', 0, 100)].find(Boolean);
  if (err) return gameFail(err);
  if (cpuMs === 0 && gpuMs === 0) return gameFail('Both times are zero. A bottleneck cannot be classified.');
  if (cpuMs > gpuMs) return gameOk('CPU bound', ['The longer teaching time is on the CPU.', 'These numbers are supplied estimates, not profiler samples.']);
  if (gpuMs > cpuMs) return gameOk('GPU bound', ['The longer teaching time is on the GPU.', 'These numbers are supplied estimates, not profiler samples.']);
  return gameOk('balanced', ['CPU and GPU teaching times are equal.']);
}

export function calculateFrameBudget(fps: number, cpuMs: number, gpuMs: number): GameLabResult {
  const analyzed = analyzeFrameTime(cpuMs, gpuMs, fps);
  if (!analyzed.ok) return analyzed;
  const budget = frameBudgetMs(fps);
  const frame = Math.max(cpuMs, gpuMs);
  const remaining = round(budget - frame, 4);
  return gameOk(`budget ${round(budget, 4)} ms, used ${round(frame, 4)} ms, remaining ${remaining} ms`, [
    `A ${fps} FPS budget is 1000 / ${fps} = ${round(budget, 4)} ms.`,
    `Overlapped teaching frame time is max(${cpuMs}, ${gpuMs}) = ${round(frame, 4)} ms.`,
    `Remaining teaching headroom is ${remaining} ms.`,
    'These numbers are learner-supplied teaching values, not a profiler capture.',
  ], false);
}

export function estimateSnapshotBandwidth(players: number, bytesPerSnapshot: number, tickHz: number): GameLabResult {
  const err = [
    finite(players, 'Players', 1, 10000),
    finite(bytesPerSnapshot, 'Bytes', 1, 100000),
    finite(tickHz, 'Tick rate', 1, 128),
  ].find(Boolean);
  if (err || ![players, bytesPerSnapshot, tickHz].every(Number.isInteger)) return gameFail(err ?? 'Players, bytes, and tick rate must be integers.');
  const bytesPerSecond = players * bytesPerSnapshot * tickHz;
  return gameOk(`${bytesPerSecond} bytes/s`, [
    `bytes/s = players * bytes per snapshot * ticks = ${players} * ${bytesPerSnapshot} * ${tickHz} = ${bytesPerSecond}.`,
    'This is an estimate from supplied teaching values. It is not a captured packet trace.',
  ]);
}

export function calculateMemoryBudget(texturesMb: number, meshesMb: number, audioMb: number, limitMb: number): GameLabResult {
  const err = [finite(texturesMb, 'Textures', 0, 100000), finite(meshesMb, 'Meshes', 0, 100000), finite(audioMb, 'Audio', 0, 100000), finite(limitMb, 'Limit', 1, 100000)].find(Boolean);
  if (err) return gameFail(err);
  const used = texturesMb + meshesMb + audioMb;
  if (used > limitMb) return gameFail(`used ${used} MB exceeds limit ${limitMb} MB`, ['A memory budget adds the resident asset groups.']);
  return gameOk(`used ${used} MB, free ${limitMb - used} MB`, ['The teaching budget sums textures, meshes, and audio.', 'This calculator does not inspect a process.']);
}

export function simulateStreaming(neededMb: number, residentMb: number, budgetMb: number): GameLabResult {
  const err = [finite(neededMb, 'Needed', 0, 10000), finite(residentMb, 'Resident', 0, 10000), finite(budgetMb, 'Budget', 1, 10000)].find(Boolean);
  if (err) return gameFail(err);
  if (residentMb + neededMb > budgetMb) return gameFail('Streaming the needed chunk would exceed the resident budget.', ['The streamer must unload another chunk first.']);
  return gameOk(`resident after load ${residentMb + neededMb} MB`, ['Asset streaming loads nearby chunks and keeps the resident set inside the budget.']);
}

export function generateWorld(seed: number, x: number, y: number): GameLabResult {
  const err = [finite(seed, 'Seed', 0, 1_000_000), finite(x, 'X', 0, 1024), finite(y, 'Y', 0, 1024)].find(Boolean);
  if (err || ![seed, x, y].every(Number.isInteger)) return gameFail(err ?? 'Seed and coordinates must be integers.');
  const hash = (seed * 374761393 + x * 668265263 + y * 1274126177) >>> 0;
  const height = hash % 16;
  return gameOk(`height ${height}`, [
    'The teaching generator hashes seed and cell coordinates.',
    'The same seed and cell always produce the same height.',
    'This is a deterministic teaching hash, not a production noise library.',
  ]);
}

export function exploreTelemetry(metric: string, value: number): GameLabResult {
  const err = finite(value, 'Value', 0, 1_000_000);
  if (err) return gameFail(err);
  if (!['sessions', 'retention', 'queue', 'crash'].includes(metric)) return gameFail('Unknown telemetry metric.');
  if (metric === 'retention' && value > 100) return gameFail('Retention is a percentage from 0 to 100 in this model.');
  return gameOk(`${metric} ${value}`, [
    'Live operations inspect labeled metrics.',
    'This explorer uses an educational example value. It is not real player analytics.',
  ]);
}
