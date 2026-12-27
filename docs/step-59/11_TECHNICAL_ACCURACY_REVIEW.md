# Step 59 Technical Accuracy Review

## Conventions used

- Frame budget is `1000 / fps`. At 60 FPS the budget is 16.6666666667 ms, displayed as 16.6667 ms.
- Overlapped teaching frame time is `max(cpuMs, gpuMs)`. CPU 8 ms and GPU 12 ms against a 16.6667 ms budget leave 4.6667 ms.
- Fixed timestep: a 16.667 ms frame at 60 Hz runs 1 step. An 8.333 ms frame at 60 Hz runs 0 steps.
- 2D transform order is scale, rotate, translate. `(1, 0)` scaled by 2, rotated 90 degrees, translated by `(3, 4)` yields `(3, 6)`.
- 3D teaching order is uniform scale, yaw around Y, translate. Yaw 90 degrees sends local `+X` toward world `-Z`. Local `(1, 0, 0)` yields `(0, 0, -1)`.
- Perspective teaching model: `yScale = 1 / tan(fov/2)`, `xScale = yScale / aspect`, then divide by view Z. FOV 90 and aspect 1 give scale 1. Point `(0, 0, 1)` yields NDC `(0, 0)`.
- Depth uses a less-than test. Equal depth fails.
- Lambert lighting is `max(0, N dot L) * albedo`. `0.5 * 0.8 = 0.4`.
- Semi-implicit Euler: `v += g * dt`, then `y += v * dt`. `y = 10`, `v = 0`, `g = -10`, `dt = 0.02` yields `v = -0.2` and `y = 9.996`. `dt > 0.05` is rejected.
- AABB overlap requires overlap on both axes.
- Naive pair count for 10 objects is 45.
- Spatial hash cell is `floor(position / cellSize)`. `(5.2, 3.1)` with cell 2 yields `(2, 1)`.
- A* teaching grid is 4 by 4, 4-connected, cost 1, Manhattan heuristic, walls `1,1`, `1,2`, and `2,1`. Path `(0,0)` to `(0,3)` costs 3.
- Audio gain is `reference / max(distance, reference)`. Distance 4 and reference 2 yield gain 0.5.
- One-way teaching delay is `RTT / 2` on a symmetric path. 80 ms RTT yields 40 ms.
- Snapshot bandwidth is `players * bytes * ticks`. `32 * 200 * 20 = 128000` bytes/s.
- Capacity is `floor(tickBudgetMs / costPerPlayerMs)`. `floor(16 / 0.5) = 32`.
- Matchmaking allowed window is `maxDelta + floor(waitSeconds / 10) * 10`. Window 50 and wait 30 seconds allow 80.
- Procedural height is `hash(seed, x, y) % 16` with constants 374761393, 668265263, and 1274126177. Seed 7 and cell `(3, 5)` yield height 9.

Independent recalculation matched these values. Engine tests check the same laboratory outputs.

## CPU, GPU, and engine responsibilities

The pipeline module keeps draw submission on the CPU and vertex, raster, and fragment work on the GPU. Laboratories do not claim a profiler capture.

## Render rate and simulation rate

The loop module and timestep laboratory keep rendering frequency separate from simulation frequency. 120 FPS does not require 120 physics steps when the fixed step stays at 60 Hz.

## Networking and authority

Networking teaching prefers timely UDP-style updates for real-time snapshots and keeps official competitive state on the server. Prediction is local presentation. Reconciliation and hit validation use authority.

## Honesty limits

Laboratories do not run Unity, Unreal Engine, Godot, Vulkan, Direct3D, Metal, a native GPU, a live multiplayer server, or a measured game benchmark.

Hypothetical performance numbers in modules and cases are teaching values. They are not measured benchmarks.

Graphics APIs and engines are not treated as interchangeable.

Security teaching stays defensive.

No native engine, GPU API, live server, or browser QA session was used.

## Remaining accuracy limits

Route modules are shorter than textbook chapters. Projection is a simplified teaching model, not a full clip-space matrix. The 3D workbench is scale, yaw, and translate. A* is a fixed 4 by 4 grid. Procedural generation is a teaching hash. The shader laboratory does not compile a shader. The scene graph is one-dimensional.
