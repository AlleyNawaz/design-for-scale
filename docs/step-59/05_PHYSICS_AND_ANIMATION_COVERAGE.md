# Step 59 Physics and Animation Coverage

## Animation systems

The animation module covers keyframes, skeletons, rigging, skinning, blend trees, state machines, inverse kinematics, motion capture, root motion, compression, and procedural animation. It explains that animation, gameplay, and physics must agree on who owns the character root.

The animation laboratory is a state machine. Idle plus move yields `idle -> walk`. Idle plus stop is rejected. The laboratory does not skin a mesh on a GPU.

## Game physics and simulation

The physics module covers rigid bodies, mass, velocity, acceleration, force, momentum, gravity, friction, collision detection and response, broad and narrow phase, bounding volumes, spatial partitions, ray casts, continuous detection, constraints, joints, soft-body ideas, numerical integration, and stability.

The physics laboratory uses semi-implicit Euler: `v += g * dt`, then `y += v * dt`. Start y 10, velocity 0, gravity -10, dt 0.02 yields `y 9.996, v -0.2`. A timestep larger than 0.05 s is rejected as unstable. The laboratory is a teaching integrator, not a physics engine.

The collision laboratory tests axis-aligned boxes. Overlap on both axes is required. A non-positive width or height is rejected.

The broad-phase laboratory compares naive pair count `(n * (n - 1)) / 2` with a teaching candidate count. Ten objects yield `naive pairs 45, broad candidates 10`. One object is rejected.

## Spatial data structures and world management

The spatial module covers uniform grids, spatial hashes, quadtrees, octrees, BVH, k-d trees, frustum and occlusion culling, streaming, terrain chunks, spatial queries, and navigation meshes.

The spatial hash laboratory maps a point to a cell with `floor(position / cellSize)`. Point (5.2, 3.1) and cell size 2 yield cell (2, 1). Cell size 0 is rejected.

## Game AI and decision systems

The AI module covers finite state machines, behavior trees, utility AI, goal-oriented planning, Dijkstra, A*, navigation meshes, steering, flocking, perception, tactical AI, difficulty, and update budgets.

The A* laboratory searches a 4 by 4 teaching grid with walls at 1,1, 1,2, and 2,1. Movement is 4-connected with cost 1. The heuristic is Manhattan distance. Path (0,0) to (0,3) has cost 3. A start inside a wall is rejected.

The behavior-tree laboratory selects flee below health 20, attack when an enemy is visible, otherwise patrol. Health 0 is rejected.

The NPC state machine allows declared transitions such as `patrol -> chase` on `see`. An invalid event is rejected.

## Related projects

- `stu-game-physics` models fixed timestep physics.
- `stu-game-pathfinding` models grid A* and path recalculation.
- `stu-game-procgen` models deterministic teaching chunks.

These Studio starters are unimplemented scaffolds. They do not run a physics engine or drive a native character.

## Limits

Physics, collision, spatial, A*, and animation laboratories are bounded teaching models. They do not run a commercial physics or animation runtime.
