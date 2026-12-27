# Step 59 Interactive Laboratories

## Reuse

Step 59 reuses the specialized-route laboratory pattern. Engines live in `src/domain/game-engineering/labs.ts`. The Game view renders them. No second simulator product was added.

Every laboratory frame includes an objective, an expected outcome, learner inputs or presets, a result, step text, a failure path, reset, labeled controls, and this label:

Educational simulation. This laboratory computes a bounded teaching model. It does not run Unity, Unreal Engine, Godot, Vulkan, Direct3D, Metal, a native GPU, a live multiplayer server, or a measured game benchmark.

## Laboratories

1. Game Loop Visualizer
2. Fixed versus Variable Timestep Simulator
3. Frame-Time Analyzer
4. Entity Component System Explorer
5. Scene Graph Explorer
6. 2D Coordinate Transformation Lab
7. 3D Transformation Workbench
8. Camera Projection Simulator
9. Rendering Pipeline Explorer
10. Vertex and Fragment Shader Demonstrator
11. Depth Buffer Simulator
12. Draw Call and Batching Analyzer
13. Lighting and Material Explorer
14. Texture Mapping Demonstrator
15. Skeletal Animation State Explorer
16. Rigid Body Physics Simulator
17. Collision Detection Explorer
18. Broad-Phase and Narrow-Phase Comparison
19. Spatial Hashing Simulator
20. A* Pathfinding Workbench
21. Behavior Tree Simulator
22. NPC State Machine Explorer
23. Audio Attenuation Simulator
24. Multiplayer Latency Simulator
25. Packet Loss and Jitter Simulator
26. Client Prediction Simulator
27. Server Reconciliation Demonstrator
28. Rollback Networking Simulator
29. Multiplayer Interest Management Explorer
30. Matchmaking Simulator
31. Game Server Capacity Calculator
32. Game Backend Architecture Workbench
33. CPU and GPU Bottleneck Analyzer
34. Frame Budget Calculator
35. Game Memory Budget Calculator
36. Asset Streaming Simulator
37. Procedural World Generation Demonstrator
38. Live Game Telemetry Explorer

The Online section also includes a Snapshot Bandwidth Estimator. That estimator is extra teaching UI. `GAME_LABS` still lists 38 laboratories.

## Failure cases

Laboratories reject a paused loop, a non-integer frame rate, a zero simulation rate, a frame over budget, extra ECS components, a zero 2D scale, a near-camera Z, a point outside the clip volume, an unknown pipeline stage, tint outside 0 to 1, equal depth, 5001 unbatched objects, UV outside 0 to 1, an invalid animation event, dt above 0.05 s, a non-positive AABB size, one broad-phase object, cell size 0, a blocked A* start, health 0, an invalid NPC event, max audio distance not above the reference, tick rate 0, lost packets above sent packets, an oversized prediction input, a large reconciliation error, a remote rollback frame in the future, an entity outside interest range, a skill gap outside the current window, a tick budget larger than the tick period, an unknown backend service, zero CPU and GPU times, memory over the limit, a stream that would overflow, a non-integer seed, and retention above 100.

## Tests

`validate:game` passed 2 files and 9 tests. Engine tests cover the 38 laboratory engines and the snapshot estimator with independently checked values. Journey tests cover representative laboratories, input changes, reset, equal-depth rejection, UV rejection, and the Sources honesty text.

Journey tests do not click every laboratory control. Engine tests cover all 38 laboratories.

## Limits

Laboratories are bounded teaching models. Projection is a simplified teaching model. A* uses a fixed 4 by 4 grid. Procedural generation uses a teaching hash. The 3D workbench is scale, yaw, and translate. The shader laboratory is a pass-through teaching step. The scene graph is one-dimensional. Backend and telemetry laboratories display teaching labels. The audio laboratory sits in the AI section.
