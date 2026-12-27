#!/usr/bin/env node
/**
 * Writes Step 59 Question Bank items, cases, Studio projects, and starter scaffolds.
 * Teaching content only. Does not run a native engine, GPU API, or live game server.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();

function tsString(value) {
  return JSON.stringify(value);
}

const questions = [
  ['dsa', 'dsa-0042', 'astar-manhattan-on-game-grid', 'A Star Adds Path Cost to a Manhattan Heuristic', 'On a 4-connected game grid with step cost 1, how does A star choose the next cell, and what does a Manhattan heuristic estimate?', 'beginner', 'algorithm', 'Pathfinding', 'A star heuristic', ['LES-032', 'LES-022'], 'A star expands the open cell with the smallest f = g + h. On a 4-connected grid with cost 1, Manhattan distance |dx| + |dy| is an admissible heuristic because it never overestimates the remaining path.', 'A star keeps the cheapest known path so far and adds a guess of how far the goal still is.', 'The open list is ordered by f. g is the cost from the start. h is the heuristic. Manhattan distance is safe for 4-connected equal-cost grids. It is not safe if diagonal moves cost the same as axis moves without changing the heuristic. LES-032 already teaches shortest paths. The A star laboratory searches a 4 by 4 teaching grid with walls at 1,1 1,2 and 2,1. It does not drive a game character.', 'From (0,0) to (0,3) the teaching path cost is 3 because the route stays on column 0.', 'State f = g + h, name Manhattan for 4-connected grids, and say the laboratory is a teaching grid.', 'A cheaper heuristic search is less work and can return a longer path if the heuristic overestimates.', 'the grid allows free diagonal moves and the heuristic is left unchanged', 'the heuristic and move cost must stay consistent or the path is no longer guaranteed.', { language: 'typescript', title: 'Manhattan heuristic', code: 'function manhattan(x, y, gx, gy) {\n  return Math.abs(gx - x) + Math.abs(gy - y);\n}', expectedOutput: 'A non-negative remaining estimate.', explanation: 'Manhattan adds axis distances.' }],
  ['dsa', 'dsa-0043', 'spatial-hash-cell-from-position', 'A Spatial Hash Maps a Position to a Cell', 'A point is at (5.2, 3.1) and the cell size is 2. Which cell does a floor spatial hash return?', 'intermediate', 'mathematical', 'Spatial hashing', 'Cell index', ['LES-026', 'LES-022'], 'Cell X is floor(5.2 / 2) = 2. Cell Y is floor(3.1 / 2) = 1. The teaching cell is (2, 1).', 'Divide each coordinate by the cell size and drop the fraction. Nearby objects share nearby cells.', 'Spatial hashing turns a continuous position into a bucket. Neighbor queries inspect the cell and usually the eight surrounding cells in 2D. A cell that is too large puts many objects together. A cell that is too small increases bucket overhead. The spatial hash laboratory computes the cell. It does not scan a live world.', 'A collision broad phase can hash players into cells and only test pairs that share a neighborhood.', 'Compute floor(x / cell) and floor(y / cell), and name the neighbor query.', 'Smaller cells reduce pair tests and increase bucket management.', 'objects are few enough that a linear scan is cheaper', 'the cell size should follow typical object size and query radius.', null],
  ['dsa', 'dsa-0044', 'uniform-grid-versus-quadtree', 'A Uniform Grid and a Quadtree Partition Space Differently', 'When is a uniform grid a better teaching choice than a quadtree for game objects?', 'intermediate', 'comparison', 'Spatial structures', 'Grid versus quadtree', ['LES-022', 'LES-026'], 'A uniform grid is simpler when object sizes and density are fairly even. A quadtree splits crowded regions and can help when density varies a lot.', 'A grid always uses the same cell size. A quadtree keeps splitting busy squares.', 'Both structures reduce pair or visibility work. A grid query is easy to reason about and can waste cells in empty space. A quadtree adapts and costs more insert and update work when objects move every frame. Open worlds may also use chunks. The choice depends on density, update rate, and query shape. No laboratory claims a measured production speedup.', 'A top-down shooter with similar enemy sizes often starts with a grid. A strategy map with clustered armies may benefit from adaptive splits.', 'Compare update cost, density, and query type before naming a winner.', 'A grid is easier to debug and can store empty cells.', 'density is extremely uneven and queries need adaptive regions', 'moving objects may force frequent rebuilds or updates.', null],
  ['dsa', 'dsa-0045', 'behavior-tree-selector-priority', 'A Behavior Tree Selector Tries Higher Priority Branches First', 'An NPC behavior tree tries flee, then attack, then patrol. When does it attack?', 'advanced', 'technical_explanation', 'Game AI', 'Behavior trees', ['LES-022'], 'The selector attacks only when flee fails and an enemy is visible. If health is already low, flee succeeds and attack is not chosen. If neither flee nor attack succeeds, the NPC patrols.', 'The tree asks the urgent question first. Running away beats attacking. Attacking beats wandering.', 'A selector returns the first child that succeeds. A sequence needs every child to succeed. Decorators can invert or repeat a child. Behavior trees are easier to extend than a large switch, and they still need a budget so many NPCs do not all think on the same frame. The behavior tree laboratory is a teaching selector. It does not run a game AI middleware.', 'A wounded guard flees even if an enemy is visible, because flee is checked first.', 'Name selector order, success and failure, and a performance budget.', 'Clear priority is easier to author and can hide a missing condition.', 'the behavior is a tiny two-state machine', 'complex trees need visualization and a tick budget.', null],
  ['dsa', 'dsa-0046', 'naive-collision-pair-count', 'A Naive Collision Pass Tests Every Unique Pair', 'Ten objects are checked with a naive pair test. How many unique pairs are tested, and why can a broad phase help?', 'beginner', 'mathematical', 'Collision detection', 'Pair counts', ['LES-025', 'LES-022'], 'Unique pairs are n(n-1)/2 = 10*9/2 = 45. A broad phase first rejects far pairs so the exact test runs on fewer candidates.', 'Ten objects make forty-five pairs if every object is compared with every other object.', 'The exact overlap test is the narrow phase. The broad phase uses bounds, grids, or trees to skip distant pairs. The broad phase can produce false candidates. It must not miss a real overlap. The comparison laboratory reports 45 naive pairs and 10 teaching broad candidates. Those counts are a teaching model, not a profiler capture.', 'A scene with 200 moving crates becomes expensive if every crate tests every other crate each frame.', 'Write n(n-1)/2, separate broad and narrow phases, and refuse invented timings.', 'Skipping distant pairs saves work and needs a correct reject test.', 'the scene has only a handful of objects', 'pair work grows quickly as the object count grows.', null],
  ['dsa', 'dsa-0047', 'navmesh-versus-grid-pathfinding', 'A Navigation Mesh Fits Open Worlds Better Than a Fine Grid', 'When should a game use a navigation mesh instead of a fine grid for NPC movement?', 'expert', 'architecture', 'Navigation', 'Navmesh', ['LES-032', 'LES-022'], 'Use a navigation mesh when walkable space is large and irregular. Polygons describe floors, ramps, and holes more cheaply than a dense grid of tiny cells.', 'A mesh marks the walkable floor as connected shapes. A fine grid marks every small square.', 'A grid is simple and can waste memory on empty or blocked cells. A navmesh stores convex polygons and portals. Agents still need local avoidance after the path is found. Dynamic obstacles can dirty a region and force a rebuild or a local repath. LES-032 covers graph search. The A star laboratory stays on a small grid so the search is visible.', 'A village with stairs and courtyards is awkward as a 10 cm grid and natural as a navmesh.', 'Name walkable polygons, portals, rebuild cost, and local avoidance.', 'A mesh fits large irregular spaces and is harder to author and debug.', 'the world is already a small tile grid', 'moving buildings need a documented update rule.', null],
  ['cs-architecture', 'cs-0068', 'sixty-fps-frame-budget', 'Sixty Frames Per Second Allows About 16.667 Milliseconds', 'What frame-time budget does 60 FPS allow, and what does that number not prove?', 'beginner', 'mathematical', 'Frame timing', 'Budget', ['LES-001', 'LES-036'], 'The teaching budget is 1000 / 60 = 16.666... ms, shown as about 16.667 ms. It is a time limit for one presented frame. It is not a measured profiler capture.', 'If a game wants 60 pictures each second, each picture has about 16.7 milliseconds.', 'CPU work, GPU work, and present can overlap. A teaching model may take the longer of CPU and GPU time as the frame time. A hitch longer than the budget drops or delays a frame. VSync and frame caps change presentation. LES-001 and LES-036 give hardware and scheduling context. The frame-time laboratory uses learner-supplied numbers.', 'A 12 ms GPU time and an 8 ms CPU time fit a 60 FPS overlapped budget. A 20 ms GPU time does not.', 'Compute 1000 / FPS, separate a budget from a measurement, and name overlap.', 'A clear budget guides content and hides nothing about the real capture.', 'the product has no frame-rate target', 'a higher target shrinks the budget.', null],
  ['cs-architecture', 'cs-0069', 'depth-buffer-keeps-nearest-fragment', 'A Depth Buffer Keeps the Nearest Fragment', 'Why does a 3D renderer store a depth value for each pixel?', 'beginner', 'technical_explanation', 'Depth', 'Z buffer', ['LES-001'], 'The depth buffer records the nearest accepted fragment for a pixel. A later fragment that fails the depth test is discarded, so a far wall does not paint over a near crate.', 'Each pixel remembers how near the closest drawn surface is. A farther surface is ignored.', 'A common teaching convention keeps the smaller depth. Equal depths can flicker, which is called Z-fighting. Depth precision depends on the near and far planes and the stored format. Disabling depth tests for opaque geometry is a common defect. The depth laboratory uses a less-than test and rejects equal depths. It does not run a GPU.', 'A character in front of a wall writes a nearer depth, so the wall fragment is rejected.', 'Explain nearest fragment, Z-fighting, and near/far precision.', 'Depth tests hide hidden surfaces and can flicker if values collide.', 'the pass is a full-screen 2D overlay that should ignore scene depth', 'poor near/far settings waste precision.', null],
  ['cs-architecture', 'cs-0070', 'perspective-divide-by-view-z', 'Perspective Projection Divides by View-Space Depth', 'A teaching camera uses yScale = 1 / tan(fov/2) and then divides by view Z. Why does a farther point become smaller?', 'intermediate', 'mathematical', 'Projection', 'Perspective divide', ['LES-022'], 'After the scale, the teaching model divides X and Y by view Z. A larger Z makes the normalized coordinates smaller, so distant objects shrink. A Z of zero or less cannot be projected in this view-space model.', 'Farther things are divided by a bigger depth, so they look smaller on the screen.', 'For FOV 90 degrees and aspect 1, yScale is 1 / tan(45 degrees) = 1. The point (0, 0, 1) maps to NDC (0, 0). A point outside the -1 to 1 teaching clip range is rejected. This is a simplified perspective divide, not a full GPU clip-space matrix. Orthographic projection does not shrink with depth.', 'A crate at Z 2 appears half as far from the center as the same crate at Z 1 in this symmetric model.', 'Write the scale, the divide by Z, and the clip check.', 'Perspective looks natural and needs a near plane greater than zero.', 'the view is a 2D editor that wants orthographic projection', 'a badly chosen near plane wastes depth precision.', null],
  ['cs-architecture', 'cs-0071', 'draw-calls-and-batching', 'Batching Reduces Draw Calls When Objects Share State', 'Two hundred compatible objects are batched in groups of 100. How many teaching draw calls result, and why do unbatched draws hurt?', 'intermediate', 'performance_optimization', 'Rendering', 'Draw calls', ['LES-001', 'LES-010'], 'The teaching count is ceil(200 / 100) = 2 draw calls. Without batching, each object is one draw call. Many unique materials or meshes raise CPU submission cost even if the GPU is not full.', 'Grouping similar objects lets the CPU ask the GPU to draw many things at once.', 'A draw call sets pipeline state and submits geometry. State changes can be as costly as the vertices. Instancing draws many copies with one call and per-instance data. Batching fails when objects need different shaders or textures. The analyzer is a teaching count, not a GPU capture. LES-010 explains why scattered CPU work also hurts caches.', 'A forest of identical trees can be instanced. A unique hero material may stay its own draw.', 'Count batched calls, name state changes, and separate CPU submission from GPU shading.', 'Batching lowers CPU cost and constrains material variety.', 'objects already share one cheap draw', 'thousands of unique states stall the frame.', null],
  ['cs-architecture', 'cs-0072', 'cpu-gpu-frame-overlap', 'Overlapped CPU and GPU Time Is the Longer of the Two', 'If CPU work takes 8 ms and GPU work takes 12 ms, what teaching frame time should an overlapped model report?', 'advanced', 'technical_explanation', 'Frame timing', 'CPU GPU overlap', ['LES-001', 'LES-036'], 'The overlapped teaching frame time is max(8, 12) = 12 ms. The CPU can prepare the next frame while the GPU finishes the previous one, so the times are not always added.', 'The frame is as slow as the slower of the CPU and the GPU when their work overlaps.', 'If the CPU waits for the GPU every frame, the times add and the overlap is lost. A CPU-bound frame has the longer CPU time. A GPU-bound frame has the longer GPU time. These labels need a real capture before a production claim. The bottleneck laboratory uses supplied estimates and rejects two zero times.', 'A game with 14 ms CPU and 9 ms GPU is CPU bound in the teaching model.', 'Use max for overlap, name the bound, and refuse invented profiler numbers.', 'Overlap hides some cost and fails if the CPU stalls on the GPU.', 'the engine is fully serial and waits every frame', 'fixing the shorter side does not raise frame rate.', null],
  ['cs-architecture', 'cs-0073', 'graphics-apis-are-not-interchangeable', 'Graphics APIs Are Not Interchangeable Wrappers', 'Why can a studio not treat OpenGL, Vulkan, Direct3D, and Metal as the same API with different names?', 'expert', 'comparison', 'Graphics APIs', 'API differences', ['LES-001'], 'The APIs differ in object models, synchronization, memory ownership, shader languages, and platform reach. An abstraction can hide some differences and still leak others.', 'The names all draw pictures. The rules for memory, barriers, and platforms are not the same.', 'Vulkan, Direct3D 12, and Metal are more explicit. The application records command buffers and inserts resource barriers. OpenGL hides more driver work and has different extension and threading rules. Shader languages include GLSL, HLSL, and SPIR-V as an intermediate form. This answer does not claim a local Vulkan or Metal device was used.', 'A port that assumes implicit OpenGL state can miss a required barrier on an explicit API.', 'Name synchronization, memory, shaders, and platforms, and refuse interchange claims.', 'Explicit APIs give control and demand more engine work.', 'the product targets one platform and one proven renderer', 'a thin wrapper that ignores barriers creates device-specific bugs.', null],
  ['operating-systems', 'os-0041', 'game-loop-versus-request-server', 'A Game Loop Repeats Instead of Waiting for a Request', 'How does a game loop differ from a request and response server?', 'beginner', 'comparison', 'Game loop', 'Real-time loop', ['LES-036'], 'A game loop repeatedly reads input, updates the world, and renders. A request server usually waits for a call, does work, and answers. The game still has a time budget even when no new player packet arrives.', 'A game keeps stepping. A typical server waits until someone asks.', 'Input, update, and render can be separate phases. Pause should stop simulation while the menu may still draw. A server tick is a related repeating loop for multiplayer authority. LES-036 covers scheduling and latency. The game loop laboratory does not present a real swapchain.', 'A paused single-player game still needs a loop to draw the pause menu and read the unpause key.', 'Contrast repeating frames with request waits, and name the frame budget.', 'A loop gives smooth interaction and spends power even when idle if it never sleeps.', 'the product is a turn-based tool with no real-time need', 'an unbounded loop without a budget stutters.', null],
  ['operating-systems', 'os-0042', 'fixed-timestep-separates-simulation', 'A Fixed Timestep Separates Simulation Rate from Render Rate', 'A game renders at 120 FPS and simulates at 60 Hz. How many physics steps does a 16.667 ms frame run?', 'intermediate', 'technical_explanation', 'Timestep', 'Fixed step', ['LES-036'], 'The fixed step is 1000 / 60 ms, about 16.667 ms. A 16.667 ms frame runs one simulation step. Rendering 120 times per second does not require 120 physics steps. Interpolation can draw between the last two states.', 'The screen can refresh faster than the physics clock. Physics keeps a steady step.', 'The loop accumulates frame time and runs whole steps while enough time remains. Leftover time stays for the next frame. A variable step uses the measured frame duration and can destabilize physics after a hitch. LES-036 explains latency and throughput. The timestep laboratory does not run a physics engine.', 'Two 8.333 ms render frames can share one 16.667 ms simulation step.', 'Name the accumulator, the whole steps, and interpolation.', 'A fixed step is stable and needs interpolation for smooth display.', 'the simulation is a turn-based board with no continuous motion', 'a hitch with a huge variable step can tunnel through floors.', null],
  ['operating-systems', 'os-0043', 'game-job-system-splits-work', 'A Job System Splits Frame Work Across Workers', 'Why might an engine run animation, culling, and particles as jobs instead of one long main-thread loop?', 'intermediate', 'technical_explanation', 'Job systems', 'Frame jobs', ['LES-036', 'LES-010'], 'Independent jobs can run on worker threads and finish inside the frame budget. The main thread still owns submission points and shared writes that must stay ordered.', 'Small jobs can run at the same time. Some results still have to meet at a known point before drawing.', 'A job needs a clear input, output, and dependency. Writing the same entity from two jobs is a race. LES-010 explains cache lines and false sharing, which also apply to packed game data. A job system does not remove the frame budget. The browser laboratories do not start native worker pools for these models.', 'Culling can run while animation finishes if both write separate buffers that later combine.', 'Name dependencies, races, and the join before render.', 'Jobs use spare cores and add scheduling and debug cost.', 'the work is already tiny and serial', 'false sharing or a late join misses the frame.', null],
  ['operating-systems', 'os-0044', 'hitch-makes-variable-step-unsafe', 'A Hitch Makes a Variable Physics Step Unsafe', 'The previous frame took 80 ms because of a load hitch. Why should physics not use 80 ms as one step?', 'advanced', 'scenario_based', 'Timestep', 'Hitch', ['LES-036'], 'A large variable step can jump a fast body through a thin floor and add energy. A fixed step runs several small steps, or clamps the accumulated time, instead of one huge integration.', 'A long pause should not become one giant physics jump.', 'Semi-implicit Euler and other integrators assume a modest dt. Continuous collision can help fast bullets and still costs more. The teaching physics laboratory rejects a dt larger than 0.05 s. Loading should be moved off the critical frame or streamed. The 80 ms value is a teaching hitch, not a measured load.', 'A character falling during an 80 ms hitch can appear below the floor if one step is used.', 'Reject the huge step, name tunneling, and propose fixed steps or a clamp.', 'Clamping hides a hitch and can slow game time.', 'the game is paused and does not integrate', 'an unclamped hitch becomes a gameplay bug.', null],
  ['operating-systems', 'os-0045', 'gc-pause-misses-frame-budget', 'A Garbage Collection Pause Can Miss the Frame Budget', 'A managed gameplay language allocates every frame. Why can that cause stutter even if average frame time looks fine?', 'advanced', 'troubleshooting', 'Memory', 'GC pauses', ['LES-016', 'LES-036'], 'A collection pause can make one frame much longer than the budget. Average time can hide that spike. The fix is fewer allocations on the hot path, pooling, or a budgeted collector, then a real capture.', 'The game is usually fast, then one cleanup pause freezes a frame and the player sees a hitch.', 'LES-016 covers heap and garbage collection. Games often pool bullets, particles, and messages. A pause is not the same as a slow GPU shader. The diagnosis needs a frame-time trace, not a guess. Teaching laboratories do not run a collector.', 'A score string built every frame can create garbage that later pauses the match.', 'Separate average from spikes, name allocation, and ask for a capture.', 'Pooling reduces pauses and adds lifetime bugs if reuse is wrong.', 'the language has no collector and the hitch has another cause', 'hot-path allocation becomes stutter.', null],
  ['operating-systems', 'os-0046', 'game-scheduling-needs-frame-deadlines', 'Game Scheduling Must Respect Frame and Tick Deadlines', 'How should a game think about OS scheduling when both the client frame and the server tick have deadlines?', 'expert', 'architecture', 'Real-time scheduling', 'Frame and tick', ['LES-036'], 'Treat the frame and the tick as deadlines. Keep long loads, compiles, and blocking I/O off those threads. Measure worst spikes, not only averages. A desktop OS is not a hard real-time kernel, so the design needs margin and hitch handling.', 'The picture and the server step both have clocks. Slow chores must not sit on those clocks.', 'LES-036 teaches preemption, throughput, and latency. A client can miss VSync. A server can miss a tick and delay every player. Priority helps and can starve other work. Background asset compiles belong on worker queues. No laboratory claims a real-time OS.', 'A server that parses a huge replay on the tick thread delays every connected player.', 'Name deadlines, offload long work, and measure spikes.', 'Higher priority protects the tick and can starve loaders.', 'the product has no interactive deadline', 'a blocked tick becomes visible lag.', null],
  ['programming-languages', 'pl-0063', 'cpp-versus-csharp-for-games', 'C++ and C# Fit Different Game Jobs', 'When is C++ a better fit than C# for a game job?', 'beginner', 'comparison', 'Game languages', 'C++ and C#', ['LES-016'], 'C++ is a better fit when the job needs direct memory control, predictable lifetime, and a native engine core. C# is often a better fit for gameplay iteration when a managed runtime and tools already exist.', 'C++ is closer to the machine. C# is often faster to write for gameplay rules.', 'Engines written in C++ still expose C# or scripts to gameplay teams. Garbage collection pauses must be budgeted in managed code. Native code must not leak or dangle. This answer does not compile a native binary.', 'A custom renderer and allocator often stay in C++. Quest logic may live in C#.', 'Name control, iteration speed, and lifetime.', 'C++ gives control and costs more build and safety work.', 'the team already ships safely in a managed gameplay stack', 'the wrong language choice slows either frames or iteration.', null],
  ['programming-languages', 'pl-0064', 'raii-releases-gpu-resources', 'RAII Can Release a GPU Resource on Every Exit Path', 'How can RAII help an engine that maps a buffer and then returns early on error?', 'intermediate', 'technical_explanation', 'Resource lifetime', 'RAII', ['LES-016'], 'A scoped object can unmap or release the resource in its destructor, including early returns. Manual cleanup on every path is easy to miss.', 'The wrapper lets go of the resource when the scope ends, even if the function returns early.', 'RAII ties lifetime to scope. It does not make a GPU wait complete. A mapped pointer must not be used after unmap. LES-016 covers stack and heap lifetime. Exceptions and error codes both need the same release. The browser route does not create a real GPU buffer.', 'A staging buffer map object unmaps when the upload function returns, success or failure.', 'Name destructor release, early return, and the remaining GPU wait.', 'RAII reduces leaks and still needs a clear ownership rule.', 'the codebase is C only and uses explicit cleanup that is already audited', 'a missed unmap stalls later frames.', null],
  ['programming-languages', 'pl-0065', 'packed-particle-array', 'Packed Particle Arrays Beat Pointer Chasing', 'Why might a particle update read a packed array of positions and velocities instead of many heap objects?', 'intermediate', 'coding', 'Data-oriented design', 'Cache layout', ['LES-010', 'LES-016'], 'A packed array walks nearby memory, so cache lines bring several particles at once. Many heap objects chase pointers and waste cache and allocation time.', 'Laying similar data side by side lets the CPU read several particles from one memory chunk.', 'LES-010 teaches cache lines. Data-oriented design stores the fields the hot loop needs. A language object model can still exist for tools. The sketch is a teaching layout, not a measured benchmark.', 'Ten thousand particles updated every frame benefit from contiguous x, y, vx, and vy arrays.', 'Name cache lines, allocation, and the hot loop.', 'Packed data is faster to scan and less convenient for sparse optional fields.', 'the particle count is tiny', 'pointer-heavy particles miss the frame budget.', { language: 'typescript', title: 'Packed particle step', code: 'for (let i = 0; i < count; i += 1) {\n  x[i] += vx[i] * dt;\n  y[i] += vy[i] * dt;\n}', expectedOutput: 'Each particle advances by velocity times dt.', explanation: 'The loop reads packed arrays.' }],
  ['programming-languages', 'pl-0066', 'native-managed-boundary', 'The Native and Managed Boundary Must Marshal Data Carefully', 'What can go wrong when gameplay C# calls a native engine function every frame?', 'advanced', 'technical_explanation', 'Interoperability', 'Native boundary', ['LES-016'], 'Each call can marshal arguments, pin memory, or cross a runtime boundary. A chatty interface that copies large arrays every frame can cost more than the native work. Ownership of buffers must be explicit.', 'Talking across the language wall has a toll. Many tiny trips and large copies add up.', 'Batch queries, pass handles, and document who frees memory. A dangling native pointer after a managed collection is a crash. Strings and structs need a stated layout. This route does not host a native plugin.', 'A function that copies every bone matrix across the boundary each frame can dominate animation time.', 'Name marshalling, ownership, and chatty calls.', 'A narrow boundary is safer and needs a designed API.', 'the call is rare and the payload is tiny', 'a leak or dangling pointer appears only after a collection.', null],
  ['programming-languages', 'pl-0067', 'nondeterministic-float-breaks-replay', 'A Nondeterministic Float Path Breaks Replay', 'A lockstep game replays inputs and desynchronizes after a few seconds. What language or math cause should you inspect?', 'advanced', 'debugging', 'Determinism', 'Replay', ['LES-018', 'LES-021'], 'Inspect unordered iteration, uninitialized memory, wall-clock reads, and floating-point differences across compilers or CPUs. A replay needs the same inputs and the same simulation rules.', 'If two machines do the math a little differently, the worlds drift apart even with the same button presses.', 'Deterministic lockstep sends inputs, not full state. One client that uses a different math library can diverge. LES-018 covers debugging. LES-021 covers modular arithmetic, which is safer than floats for some hashes. Teaching laboratories are deterministic by construction and are not a lockstep product.', 'Two clients sort a hash map in different orders and apply damage in a different sequence.', 'Name iteration order, time sources, and float differences.', 'Determinism enables replay and rollback and constrains libraries.', 'the game is server authoritative and does not need lockstep', 'a hidden random call without a shared seed desynchronizes.', null],
  ['programming-languages', 'pl-0068', 'templates-and-generics-in-engines', 'Templates and Generics Serve Engine Containers Differently', 'How do C++ templates and C# generics differ for an engine container used in a hot path?', 'expert', 'comparison', 'Generics', 'Templates', ['LES-016'], 'C++ templates usually generate specialized native code for each type. C# generics share more runtime machinery and still box or constrain value types depending on use. The hot path needs the actual allocation and dispatch behavior, not only the syntax.', 'C++ often copies the recipe for each type. C# keeps a more shared generic recipe and has runtime rules.', 'An engine vector of floats should not allocate per element. Reflection can be useful in editors and costly in a tight loop. Zero-cost claims need a compiler and a measurement. This answer does not compile either language.', 'A C++ component array can be specialized for a position struct. A C# list of structs still needs care to avoid boxing.', 'Separate specialization, runtime sharing, boxing, and measurement.', 'Templates can optimize more and increase compile time and code size.', 'the container is editor-only and not on the frame path', 'a convenient generic collection can allocate on the hot path.', null],
  ['computer-networking', 'net-0058', 'udp-for-realtime-game-snapshots', 'Real-Time Games Often Prefer UDP for Snapshots', 'Why do many real-time multiplayer games send snapshots over UDP instead of TCP?', 'beginner', 'technical_explanation', 'Game transport', 'UDP', ['LES-071'], 'A late snapshot is often less useful than a newer one. UDP does not stall later packets behind a lost earlier packet. The game must still handle loss, order, and duplication itself.', 'If an old position packet is lost, waiting for it can make the new position late. UDP lets the new packet arrive without that wait.', 'TCP retransmits and preserves order. That helps chat and downloads. Head-of-line blocking hurts frequent state updates. LES-071 covers UDP and sockets. QUIC is another option with different trade-offs. The latency laboratory does not send packets.', 'A 20 Hz shooter can drop an old snapshot and apply the newest received state.', 'Contrast stale reliability with fresh state, and name the game-level recovery.', 'UDP reduces wait and needs application recovery.', 'the payload is a login or inventory write that must arrive intact', 'unhandled loss looks like teleporting or freeze.', null],
  ['computer-networking', 'net-0059', 'one-way-delay-from-rtt', 'One-Way Teaching Delay Is Half of a Symmetric RTT', 'A match has an 80 ms round-trip time on a symmetric path. What one-way teaching delay do you use, and what does that assume?', 'beginner', 'mathematical', 'Latency', 'RTT', ['LES-071'], 'The teaching one-way delay is 80 / 2 = 40 ms. That assumes the outbound and inbound delays are equal. A real path can be asymmetric.', 'Round trip is there and back. Half of that is the simple one-way guess when both ways take the same time.', 'Latency, jitter, and loss are different. A 20 Hz tick is 50 ms. The player also sees input delay and interpolation delay. The latency laboratory splits RTT and does not ping a host.', 'An 80 ms RTT means a command can take about 40 ms to reach the server in this symmetric model.', 'Divide RTT by two, state the symmetry assumption, and separate tick delay.', 'The half-RTT model is simple and wrong on asymmetric routes.', 'the measurement already reports one-way delay', 'players feel more delay than the one-way network number.', null],
  ['computer-networking', 'net-0060', 'snapshot-bandwidth-estimate', 'Snapshot Bandwidth Multiplies Players, Bytes, and Ticks', 'Thirty-two players receive 200-byte snapshots at 20 ticks per second. What teaching bandwidth is that?', 'intermediate', 'mathematical', 'Bandwidth', 'Snapshots', ['LES-071', 'LES-096'], '32 * 200 * 20 = 128000 bytes per second. That is an estimate from supplied teaching values, not a captured packet trace. Headers, acknowledgements, and interest management change the real number.', 'Multiply how many players, how big each update is, and how often updates are sent.', 'Bits per second are bytes times 8. Interest management can send fewer entities to each player. A higher tick rate raises bandwidth and can reduce interpolation delay. LES-096 covers scoping constraints. The estimator labels the result as an estimate.', 'If interest management halves the entities each player receives, the teaching payload may also fall.', 'Write the product, convert units if asked, and label the estimate.', 'A higher rate is smoother and costs more bandwidth.', 'the match already measured a real capture', 'an unbudgeted snapshot size saturates a link.', null],
  ['computer-networking', 'net-0061', 'tcp-head-of-line-for-snapshots', 'TCP Head-of-Line Blocking Can Delay Fresh Snapshots', 'A reliable ordered stream loses one snapshot packet. Why can later snapshots wait?', 'intermediate', 'comparison', 'Transport', 'Head of line', ['LES-071', 'LES-073'], 'TCP delivers a reliable ordered byte stream. A lost segment holds later bytes until retransmission succeeds. A game that only needs the newest state may prefer unreliable delivery plus its own sequencing.', 'The later update is stuck behind the missing earlier update, even if the later one already arrived.', 'WebSockets usually run over TCP and inherit that wait. LES-073 covers WebSockets. They remain useful for lobbies and turn-based traffic. Real-time movement often uses a datagram path. The packet-loss laboratory counts loss and does not open a socket.', 'A lobby chat message should arrive intact. A movement snapshot can be superseded.', 'Separate ordered reliability from fresh state.', 'TCP is simpler for must-arrive data and can delay time-sensitive state.', 'the message is an inventory commit', 'movement on a lossy TCP path feels delayed.', null],
  ['computer-networking', 'net-0062', 'tick-rate-versus-bandwidth', 'A Higher Server Tick Raises Bandwidth and CPU Cost', 'A server doubles its tick rate and keeps the same snapshot size and player count. What happens to the teaching bandwidth, and what else must be checked?', 'advanced', 'mathematical', 'Tick rate', 'Bandwidth and CPU', ['LES-071', 'LES-036'], 'Bandwidth doubles if payload and player count stay the same. The tick period halves, so CPU work per second also rises. Capacity and interpolation settings must be rechecked.', 'Twice as many updates each second means about twice the bytes, and the server has half as much time for each tick.', 'A 20 Hz tick is 50 ms. A 40 Hz tick is 25 ms. If each player costs a fixed teaching time, fewer players fit in the shorter tick. The capacity laboratory uses teaching costs and is not a load test.', 'Moving from 20 Hz to 40 Hz with 32 players and 200-byte snapshots moves the estimate from 128000 to 256000 bytes per second.', 'Double the rate, recompute bandwidth and tick period, and name CPU fit.', 'A higher tick can feel better and costs network and server budget.', 'the bottleneck is already elsewhere and the rate is enough', 'an unbudgeted rate increase drops ticks.', null],
  ['computer-networking', 'net-0063', 'interest-management-limits-replication', 'Interest Management Sends Only Nearby Entities', 'Why does a large multiplayer world not replicate every entity to every player?', 'expert', 'architecture', 'Interest management', 'AOI', ['LES-071', 'LES-096'], 'Full replication grows with players times entities. Interest management, also called area of interest, sends only entities that matter to that player, usually nearby or relevant ones.', 'A player does not need the exact pose of a character on the other side of the map every tick.', 'The server still owns the world. The client receives a subset. A radius that is too small pops entities in late. A radius that is too large wastes bandwidth. Spectators and team vision need extra rules. The interest laboratory uses a one-dimensional teaching radius.', 'An entity 9 units away with radius 5 is left out of the teaching snapshot.', 'Name the bandwidth product, the relevance rule, and the pop-in risk.', 'Smaller interest saves bandwidth and can hide a nearby threat too long.', 'the match has only a few entities', 'full replication collapses under player density.', null],
  ['security', 'sec-0083', 'client-is-not-trusted-for-hits', 'A Competitive Game Must Not Trust the Client Hit Result', 'Why should a ranked match reject a client message that simply says the shot hit?', 'beginner', 'technical_explanation', 'Server authority', 'Client trust', ['LES-114'], 'The client can be modified. The server should receive input or a shot request, simulate or validate the shot against authoritative state, and then apply damage.', 'The player computer can lie. The match server has to check the claim against the official world.', 'LES-114 teaches trust boundaries. Client prediction can still show a local hit effect. The official score waits for the server. This answer is defensive. It does not describe how to bypass a live anti-cheat product.', 'A modified client reports a headshot through a wall. The server rewinds or ray-tests the authoritative poses and rejects it.', 'Name the trust boundary, server validation, and local presentation.', 'Server checks add latency handling and stop many simple cheats.', 'the game is a local single-player puzzle', 'trusted client hits destroy ranked integrity.', null],
  ['security', 'sec-0084', 'speed-hack-detected-by-server-limits', 'A Speed Hack Is Limited by Server Movement Checks', 'A client reports a position that would require running twice as fast as the rules allow. What should a defensive server do?', 'intermediate', 'scenario_based', 'Movement validation', 'Speed', ['LES-114'], 'Compare the reported or simulated movement with the allowed speed, tick time, and collisions. Reject or correct the illegal move, log evidence, and avoid trusting the client position as truth.', 'If the official rules say the character cannot be that far yet, the server refuses the jump.', 'The check uses server time and last accepted state. Lag compensation must not become a free teleport. False positives can come from a hitch or a bad clock, so evidence should be reviewed. This is detection and mitigation, not a bypass guide.', 'A player who appears across the map in one tick fails a distance-over-time check.', 'Name allowed speed, last state, correction, and logging.', 'Strict checks stop teleports and need lag tolerance.', 'the move is a server-authored dash ability', 'unchecked client positions break the match.', null],
  ['security', 'sec-0085', 'replayed-packet-needs-freshness', 'A Replayed Packet Needs a Freshness Check', 'An attacker resends an old authenticated fire packet. What defensive checks reduce replay?', 'intermediate', 'technical_explanation', 'Replay', 'Freshness', ['LES-114', 'LES-086'], 'Bind the command to a session, a sequence number or nonce, and a time window. Reject duplicates and stale commands. Authentication alone does not stop replay of a captured valid packet.', 'A stolen old message can still be a real message. The server must notice it is old or already used.', 'LES-086 covers replay windows for webhooks. Game packets need a similar freshness idea. Encryption without sequence checks can still replay. This answer does not provide packet injection steps for a live game.', 'A duplicated ultimate ability packet is ignored because that sequence number was already applied.', 'Name session binding, sequence, and window.', 'Freshness stops replay and needs clock and wrap handling.', 'the command is already idempotent and harmless', 'replayed spends or shots duplicate effects.', null],
  ['security', 'sec-0086', 'anticheat-privacy-and-false-positives', 'Anti-Cheat Design Must Weigh Privacy and False Positives', 'Why is a client anti-cheat scan not enough by itself, and what privacy limit should the design keep?', 'advanced', 'architecture', 'Anti-cheat', 'Privacy', ['LES-114'], 'Client scans can be tampered with, so the server remains the authority. Scans that collect unrelated personal files create privacy harm. Detection should stay tied to game integrity, with review for false positives.', 'A scanner on the player computer can be fooled, and it should not rummage through unrelated private files.', 'Behavioral signals such as impossible accuracy need thresholds and human review. Bans from noisy signals harm legitimate players. Kernel-level tools raise extra trust and privacy questions. This course does not teach bypass methods.', 'A sudden perfect tracking score starts a review. It does not instantly ban without evidence.', 'Keep server authority, limit collection, and plan review.', 'Stronger client scans catch some cheats and raise privacy and stability risk.', 'the title is offline and has no competitive integrity need', 'an opaque ban with no appeal harms players.', null],
  ['security', 'sec-0087', 'lag-compensated-hit-validation', 'Lag Compensation Still Needs Server Hit Validation', 'The server rewinds targets to the shooter time and then accepts a hit. What must still be validated?', 'advanced', 'scenario_based', 'Hit validation', 'Rewind', ['LES-114', 'LES-071'], 'The server must check that the rewind window is bounded, the shooter could see or fire, the weapon rules allow the shot, and the reported time is plausible. Rewind is not permission to invent a hit.', 'Looking into the recent past helps a lagged shooter. The server still has to prove the shot was legal.', 'Unbounded rewind lets a cheater shoot into an old vulnerable pose. The client effect can appear immediately. Official damage waits for the check. The reconciliation laboratory is a teaching error threshold, not a live hit service.', 'A shot timestamp far outside the allowed window is rejected even if the client claims a hit.', 'Name bounded rewind, weapon rules, and plausible time.', 'Rewind feels fair and can be abused if unbounded.', 'the game has no competitive hit detection', 'unbounded rewind creates unfair deaths.', null],
  ['security', 'sec-0088', 'anticheat-false-positive-review', 'An Anti-Cheat False Positive Needs Evidence and Appeal', 'A skilled player is flagged because accuracy spiked in one match. How should operations handle the flag?', 'expert', 'troubleshooting', 'False positives', 'Review', ['LES-114', 'LES-110'], 'Treat the flag as a signal, not a verdict. Collect match evidence, compare with the player history, and provide an appeal path. Automatic permanent bans from one noisy metric create harm.', 'One unusual match is a reason to look closer. It is not automatic proof of cheating.', 'LES-110 covers measurable service goals. Integrity operations also need precision and recall thinking. Behavioral models drift. Privacy limits still apply to collected evidence. No real player analytics are used in this course.', 'A tournament player has one outlier match after a hardware change. Review checks replays before a ban.', 'Separate signal from verdict, keep evidence, and allow appeal.', 'Fast bans deter cheaters and punish false positives.', 'the evidence already shows a confirmed modified client in a reviewed case', 'noisy automation bans legitimate players.', null],
  ['sre', 'sre-0049', 'label-example-telemetry', 'Example Game Telemetry Must Stay Labeled', 'A dashboard shows retention 42 from a teaching dataset. Why must that number stay labeled as an example?', 'beginner', 'technical_explanation', 'Live operations', 'Telemetry honesty', ['LES-110'], 'The number is an educational example. It is not a measurement from real players. A live operations claim needs a named product, a time range, and a real collection path.', 'A classroom number can teach the metric. It is not proof about a live game.', 'Retention, queue time, and crash rate need definitions. LES-110 teaches SLIs and SLOs. Mixing example data with production claims misleads decisions. The telemetry laboratory rejects retention above 100 and labels values as examples.', 'A review that quotes teaching retention as last week live retention is a false operations claim.', 'Define the metric, label the example, and refuse invented live analytics.', 'Labeled examples teach safely and must not be copied into incident reports.', 'the number came from a real reviewed pipeline', 'unlabeled examples become fake KPIs.', null],
  ['sre', 'sre-0050', 'feature-flags-need-cohorts', 'A Live Game Feature Flag Needs a Cohort and a Rollback', 'Why should a double-XP weekend not be enabled for every player with one unchecked flag?', 'intermediate', 'technical_explanation', 'Feature flags', 'Rollout', ['LES-110', 'LES-086'], 'A flag should name the cohort, the start, the end, and the rollback. Enabling a reward for everyone can break the economy. Config changes need the same care as code releases.', 'A switch that turns a reward on for the whole world can flood the economy before anyone notices.', 'Flags help live operations when they are audited. A missing cohort rule is a common defect. LES-086 covers idempotent and limited writes. The live operations module does not change a real game config.', 'A 5 percent cohort receives the event first. Error and economy metrics are watched before widening.', 'Name cohort, watch metrics, and rollback.', 'Flags speed experiments and can ship a bad economy instantly.', 'the change is a local single-player cosmetic with no economy', 'an unbounded flag becomes an incident.', null],
  ['sre', 'sre-0051', 'crash-symbols-need-matching-build', 'Crash Symbols Must Match the Shipped Build', 'A crash report shows only addresses. Why are matching symbols required before the stack is trusted?', 'intermediate', 'technical_explanation', 'Crash reporting', 'Symbols', ['LES-018', 'LES-110'], 'Addresses become function names only with the symbol file from that exact build. A mismatched symbol file names the wrong functions and sends the fix to the wrong place.', 'The crash list is numbers until the matching map of the build turns them into function names.', 'Each platform build needs its symbols stored with the version. LES-018 covers debugging. A stripped shipping build without archived symbols is hard to diagnose. This answer does not claim a local symbol server.', 'Version 1.4.2 crashes need 1.4.2 symbols, not the symbols from 1.4.1.', 'Match version, archive symbols, and distrust a mismatched stack.', 'Symbols make crashes readable and must be stored securely.', 'the report already contains a verified source stack from that build', 'wrong symbols waste an incident.', null],
  ['sre', 'sre-0052', 'queue-spike-incident-review', 'A Matchmaking Queue Spike Starts an Incident Review', 'Queue time jumps from a teaching target to a much larger value. What should live operations inspect first?', 'advanced', 'scenario_based', 'Incident response', 'Queue time', ['LES-110'], 'Confirm the metric definition and time range, then inspect matchmaking capacity, region health, recent config, and server allocation failures. Do not invent a root cause from the spike alone.', 'First make sure the queue number is real and defined. Then look at capacity, regions, and recent changes.', 'LES-110 teaches SLIs. A queue spike can come from a playlist change, a region outage, or a skill-window bug. Mitigation may widen a window or add servers, with player-impact notes. The matchmaking laboratory is a teaching queue, not a live service.', 'A new ranked playlist launched without extra allocators, and queue time rose in one region.', 'Verify the metric, list recent changes, and name capacity.', 'Fast mitigation helps players and can hide the cause if review stops early.', 'the spike is only in an unlabeled example chart', 'an unreviewed config change repeats the incident.', null],
  ['sre', 'sre-0053', 'patch-rollback-needs-compatibility', 'A Game Patch Rollback Needs Version Compatibility', 'A client patch crashes on launch. Why is rolling back the client not always enough?', 'advanced', 'architecture', 'Release', 'Rollback', ['LES-110'], 'Servers, assets, and save formats may already expect the new version. Rollback needs a compatibility plan for clients, servers, and stored data.', 'Putting the old game back can fail if the servers and saves already moved forward.', 'Release channels, staged rollout, and hotfix paths reduce blast radius. Semantic versioning helps only if compatibility is actually defined. A rollback that corrupts saves is worse than a short outage. No live patch was shipped by this course.', 'A new save field written by the bad client cannot be read by the previous client.', 'Name client, server, and save compatibility.', 'Rollback recovers launch and needs format planning.', 'the patch never reached players or servers', 'an incompatible rollback damages accounts.', null],
  ['sre', 'sre-0054', 'game-server-capacity-from-tick-budget', 'Game Server Capacity Can Be Estimated from a Tick Budget', 'A tick budget is 16 ms and each player costs 0.5 ms in a teaching model. How many players fit, and what is missing from that estimate?', 'expert', 'mathematical', 'Capacity', 'Tick budget', ['LES-110', 'LES-096'], 'floor(16 / 0.5) = 32 players. The estimate leaves out snapshot bandwidth, interest management, spikes, and other processes on the machine. It is not a load test.', 'Divide the tick time by the cost of one player. That gives a classroom player count, not a proven live capacity.', 'A 20 Hz tick lasts 50 ms, so a 16 ms budget leaves room for other work. Worst-case cost matters more than average cost. LES-096 covers capacity constraints. The capacity laboratory uses teaching costs.', 'If the per-player cost rises to 1 ms, the same 16 ms budget fits 16 players.', 'Compute the floor, name omitted costs, and refuse a fake load-test claim.', 'A simple budget is useful and incomplete.', 'a real load test already measured the machine', 'average-only capacity drops ticks at peak.', null],
  ['distributed-systems', 'ds-0073', 'dedicated-versus-listen-server', 'A Dedicated Server and a Listen Server Place Authority Differently', 'How does a dedicated game server differ from a listen server?', 'beginner', 'comparison', 'Multiplayer architecture', 'Server types', ['LES-071', 'LES-096'], 'A dedicated server is a separate process that usually holds authority and is not a player client. A listen server is a player machine that also hosts the match.', 'One setup has a separate referee machine. The other lets a player host and play.', 'Listen servers are simpler for small co-op sessions and put host advantage and host disconnect risk into the design. Dedicated servers cost infrastructure and are easier to keep authoritative. The laboratories do not allocate a real server.', 'A ranked shooter usually wants dedicated authority. A living-room co-op session may use a listen server.', 'Name authority, host disconnect, and cost.', 'Listen servers save hosting cost and weaken fairness and uptime.', 'the session is local split-screen with no network', 'a host quit can end the match.', null],
  ['distributed-systems', 'ds-0074', 'matchmaking-widens-with-wait', 'Matchmaking Widens Skill Range as Wait Time Grows', 'A queue allows a skill gap of 50 at first and adds 10 every 10 seconds of wait. After 30 seconds, what gap is allowed?', 'intermediate', 'technical_explanation', 'Matchmaking', 'Queue window', ['LES-096'], 'The allowed gap is 50 + floor(30 / 10) * 10 = 80. The queue trades stricter skill matching for shorter waits.', 'The longer someone waits, the more the matchmaker may accept a wider skill difference.', 'Skill ratings, region, party size, and playlist rules all constrain a match. A window that widens too fast makes unfair matches. A window that never widens makes long queues. The matchmaking laboratory uses this teaching rule and does not allocate a server.', 'Two players 40 points apart can match immediately if the initial window is 50.', 'Compute the widened window and name fairness versus wait.', 'Wider windows shorten queues and reduce match quality.', 'the playlist is a private custom lobby', 'a frozen window creates long queues.', null],
  ['distributed-systems', 'ds-0075', 'mmo-sharding-and-zones', 'An MMO Can Shard Worlds and Partition Zones', 'Why does a persistent MMO often split players across shards and zones?', 'intermediate', 'architecture', 'MMO', 'Shards and zones', ['LES-096'], 'One process cannot simulate an unbounded world for every concurrent player. Shards copy the world for separate populations. Zones split one world so each server owns a region.', 'Too many players in one world are split into copies or into map regions.', 'A shard is a parallel world instance. A zone is a spatial partition, sometimes with handoff when a player crosses a border. Interest management still applies inside a zone. Failure of one zone server must not corrupt the whole persistent world. No live MMO is running in this course.', 'A busy city zone can have its own process while a quiet island zone runs elsewhere.', 'Separate shard copies from zone ownership and name handoff.', 'More partitions raise scale and add border and consistency work.', 'the game is a 10-player session', 'one world process saturates.', null],
  ['distributed-systems', 'ds-0076', 'inventory-writes-must-be-idempotent', 'An Inventory Grant Must Be Idempotent', 'A reward service retries a grant after a timeout. How can the player avoid receiving the item twice?', 'advanced', 'scenario_based', 'Inventory', 'Idempotency', ['LES-086'], 'Give the grant an idempotency key or a unique grant id. The inventory service applies the grant once and returns the same result on retry.', 'The second copy of the same reward request must be recognized as a repeat, not as a new gift.', 'LES-086 teaches idempotency keys. Match servers should not be the only writers of durable inventory if retries and crashes are possible. A cache is not the source of truth for owned items. The backend laboratory names this rule and does not contact a database.', 'A match reward with grant id match-19-player-7 is stored once even if the message is delivered twice.', 'Name the key, the durable write, and the retry result.', 'Idempotency needs storage and stops duplicate grants.', 'the operation is a pure read', 'retried rewards duplicate items.', null],
  ['distributed-systems', 'ds-0077', 'zone-server-failover', 'A Zone Server Failure Needs Ownership Transfer', 'A zone server crashes with players inside. What should recovery restore, and what can be lost?', 'advanced', 'troubleshooting', 'Failure recovery', 'Zone failover', ['LES-110', 'LES-096'], 'Restore the last durable world snapshot and player checkpoints, reassign ownership, and reconnect sessions. Unsaved tick state since the last checkpoint can be lost and must be bounded.', 'Bring the region back from the last saved safe point. Recent unsaved motion may disappear.', 'Persistent inventory should already be in durable storage, not only in zone memory. Chat and ephemeral projectiles may be dropped. LES-110 covers availability. A teaching diagram is not a live failover.', 'Players reconnect to a replacement zone that loads the last checkpoint of NPCs and doors.', 'Name durable state, checkpoint interval, and lost unsaved ticks.', 'Shorter checkpoints lose less state and cost more writes.', 'the zone holds only ephemeral match state that can restart', 'memory-only inventory disappears on crash.', null],
  ['distributed-systems', 'ds-0078', 'cross-region-multiplayer-tradeoff', 'Cross-Region Multiplayer Trades Population Against Latency', 'When should a game allow a cross-region match, and what cost must it accept?', 'expert', 'architecture', 'Cross region', 'Latency', ['LES-071', 'LES-096'], 'Allow it when a region cannot fill a fair match in time. Accept higher latency, harder hit validation, and more complex session routing.', 'If not enough nearby players are waiting, the game may match farther away and the delay grows.', 'Region selection, ping limits, and party constraints interact. A competitive playlist may refuse high-latency matches. A social playlist may accept them. The latency laboratory computes teaching delay and does not measure a real route.', 'A party split across two continents may wait for a host region with an explicit ping cap.', 'Name population, ping cap, and fairness.', 'Cross-region matching fills games and can make competitive play unfair.', 'the local region already fills fair matches quickly', 'unbounded cross-region play raises lag complaints.', null],
  ['high-level-design', 'hld-0051', 'authoritative-multiplayer-architecture', 'Design an Authoritative Small Multiplayer Match', 'How would you structure clients and a dedicated server for a small authoritative match?', 'beginner', 'system_design', 'Multiplayer', 'Match architecture', ['LES-096', 'LES-071'], 'Clients send inputs, predict locally, and render. The dedicated server runs the tick, owns official state, replicates snapshots, and rejects illegal actions. A session service creates the match and records the result.', 'Players send what they tried to do. The server decides what actually happened and tells everyone.', 'LES-096 covers requirements. Separate lobby, match, and durable results. Prediction hides latency. Reconciliation corrects error. Disconnect recovery needs a session token and a rejoin window. This design is a teaching architecture, not a deployed service.', 'A 8-player match keeps movement authority on the server and shows local prediction on each client.', 'Draw client, server, session, and result storage.', 'Authority adds server cost and protects fairness.', 'the game is offline single player', 'client-owned scores break ranked play.', null],
  ['high-level-design', 'hld-0052', 'game-backend-services', 'Design a Game Backend Around Durable Player State', 'Which services belong in a game backend outside the match server?', 'intermediate', 'system_design', 'Game backend', 'Services', ['LES-079', 'LES-086'], 'Authentication, profiles, inventory, progression, leaderboards, match history, friends, and configuration usually live outside the match process. The match server should not be the only durable store.', 'The fight happens on the match server. The account, items, and ranks live in backend services.', 'LES-079 covers request lifecycle. LES-086 covers idempotency and rate limits. Caches speed reads and must not become the only copy of inventory. Queues absorb match results. Rate limits protect login and purchase paths. This answer does not claim a live backend.', 'After a match, the server publishes a result event. The backend writes history and updates rating.', 'Separate match state from durable account state.', 'Split services scale and add operational seams.', 'the product is a local prototype with no accounts', 'match-only storage loses items on crash.', null],
  ['high-level-design', 'hld-0053', 'matchmaking-service-design', 'Design a Matchmaking Service with Capacity Limits', 'What should a matchmaking service do from queue join to server allocation?', 'intermediate', 'system_design', 'Matchmaking', 'Service flow', ['LES-096', 'LES-086'], 'Accept a queue ticket with playlist, region, party, and skill. Form a match when rules pass. Allocate a server, return connection data, and handle allocation failure by requeueing safely.', 'Players wait in a line. The service groups a fair match, finds a server, and tells them where to connect.', 'Queue time and skill windows must be visible metrics. Parties should stay together. Capacity limits prevent allocating servers that do not exist. Idempotent tickets avoid duplicate joins. The matchmaking laboratory is a skill-window model, not this full service.', 'If allocation fails, the players return to the queue with the same ticket rather than disappearing.', 'Name ticket, rules, allocation, and failure.', 'Automatic allocation speeds play and needs capacity control.', 'players join a private lobby by code only', 'failed allocation strands players.', null],
  ['high-level-design', 'hld-0054', 'open-world-asset-streaming', 'Design Open-World Asset Streaming Around a Memory Budget', 'How should an open world load terrain and props without exceeding memory?', 'advanced', 'architecture', 'Streaming', 'Open world', ['LES-096', 'LES-010'], 'Split the world into chunks, load nearby chunks, unload distant chunks, and keep the resident set inside a memory budget. Prefetch along movement and fail visibly if a required chunk is late.', 'Load the land around the player, drop land far away, and never keep the whole world in memory.', 'LES-010 explains why memory traffic matters. LOD reduces distant detail. A hitch happens if the main thread waits on a large load. The streaming laboratory rejects a load that would exceed the teaching budget.', 'A player moving east loads the next terrain chunk and unloads the chunk two cells behind.', 'Name chunks, budget, prefetch, and failure.', 'Streaming enables large worlds and adds pop-in risk.', 'the whole level already fits in memory', 'unbounded loads exhaust memory.', null],
  ['high-level-design', 'hld-0055', 'live-ops-safe-rollout', 'Design a Safe Live Operations Rollout', 'How should a studio roll out a live event without treating example metrics as production truth?', 'advanced', 'architecture', 'Live operations', 'Rollout', ['LES-110', 'LES-086'], 'Ship the event behind a flag, start with a cohort, watch defined metrics, and keep a rollback. Label any classroom numbers as examples. Do not invent live player analytics.', 'Turn the event on for a small group first, watch real defined numbers, and be ready to turn it off.', 'LES-110 covers SLIs and error budgets. Config and content delivery must be versioned. An economy event needs abuse limits. Incident response needs an owner. This course does not operate a live game.', 'A weekend event starts in one region. Queue, crash, and economy metrics are reviewed before a global enable.', 'Name flag, cohort, metrics, and rollback.', 'Staged rollout reduces blast radius and slows the launch.', 'the change is a local teaching fixture', 'a global unwatched event becomes an incident.', null],
  ['high-level-design', 'hld-0056', 'persistent-mmo-world-design', 'Design a Persistent MMO World with Zone Ownership', 'How would you design a persistent world that supports many concurrent players and survives a zone failure?', 'expert', 'system_design', 'MMO', 'Persistent world', ['LES-096', 'LES-086'], 'Partition the world into zones with clear ownership, replicate only interested entities, store durable player and world state outside zone memory, and recover a zone from checkpoints and durable records.', 'Split the map, let each region have an owner, save the important state, and rebuild a region if its server dies.', 'Player density, chat, guilds, and economy services have different scale paths. Inventory writes stay idempotent. Cross-zone movement needs a handoff protocol. Capacity planning uses peak concurrent players, not an invented benchmark. This is a teaching design.', 'A city zone owns local NPCs. Inventory remains in the durable backend. A crash reloads the city checkpoint.', 'Name zones, interest, durable storage, and failover.', 'Partitioning scales the world and complicates borders and transactions.', 'the game is a short session match', 'one process cannot hold a large persistent population.', null],
  ['low-level-design', 'lld-0038', 'ecs-versus-inheritance-entities', 'ECS and Inheritance Model Game Objects Differently', 'When is an Entity Component System a better fit than a deep enemy class tree?', 'beginner', 'comparison', 'ECS', 'World model', ['LES-026', 'LES-016'], 'ECS is a better fit when many entities share combinations of data and systems can run over those combinations. A deep inheritance tree becomes painful when behaviors cross-cut types.', 'If many different objects share movement or health, store those pieces as data instead of copying them down a family tree.', 'An entity is an id. Components store data. Systems query the components they need. Inheritance can still fit a small game with few types. LES-026 covers arrays that suit packed components. The ECS laboratory counts movers that have both position and velocity.', 'A flying enemy and a walking enemy can share health and velocity without a common deep subclass.', 'Name composition, queries, and team size.', 'ECS improves reuse and needs tooling and discipline.', 'the game has three simple types and no shared systems', 'copy-paste subclasses drift apart.', null],
  ['low-level-design', 'lld-0039', 'scene-graph-world-transform', 'A Scene Graph Combines Parent and Local Transforms', 'A child sits at local X 3 under a parent at world X 10. What is the child world X in a translation-only teaching model?', 'beginner', 'technical_explanation', 'Scene graph', 'World transform', ['LES-022'], 'World X is 10 + 3 = 13. The child stores a local transform. The scene graph combines it with the parent transform.', 'The child position is relative to the parent. Add the parent place and the child offset.', 'A full scene graph multiplies transform matrices, including rotation and scale. Moving a parent moves children. LES-022 covers trees. The scene laboratory uses a one-dimensional teaching transform, not a full matrix stack.', 'A weapon attached to a hand uses a local offset so it follows the hand animation.', 'Add the teaching offsets and mention full matrix composition.', 'Local transforms make attachment easy and need a clear parent rule.', 'the object has no parent', 'a missing parent update leaves children behind.', null],
  ['low-level-design', 'lld-0040', 'animation-state-machine-events', 'An Animation State Machine Accepts Only Declared Events', 'An idle animation can move to walk or jump. What happens if a stop event arrives while idle?', 'intermediate', 'technical_explanation', 'Animation', 'State machine', ['LES-022'], 'The stop event is rejected because idle has no stop transition. Valid events change the active clip. Skinning then poses the mesh from that clip.', 'The animation controller only follows the arrows that exist. A nonsense event does nothing useful and should be rejected.', 'Blend trees mix clips. Root motion can move the character from the animation. Gameplay and physics must agree on who owns the transform. The animation laboratory is a teaching state machine and does not play a GPU skinning pass.', 'Move from idle starts walk. Land from jump returns to idle.', 'Name states, events, and rejected transitions.', 'Explicit transitions are clear and need authoring.', 'the character has only one clip', 'an undeclared transition leaves the character stuck.', null],
  ['low-level-design', 'lld-0041', 'aabb-overlap-test', 'Axis-Aligned Boxes Overlap Only If Both Axes Overlap', 'How do you test two axis-aligned boxes for overlap?', 'intermediate', 'coding', 'Collision', 'AABB', ['LES-022'], 'The boxes overlap if they overlap on X and on Y. If either axis is separate, there is no overlap. Width and height must be positive.', 'Check left-right overlap and up-down overlap. Both must be true.', 'For boxes A and B, overlap on X if A.x < B.x + B.w and A.x + A.w > B.x, and the same for Y. This test does not resolve a physics contact. The collision laboratory implements this teaching test.', 'Boxes at (0,0,2,2) and (1,1,2,2) overlap. Boxes at (0,0,1,1) and (3,3,1,1) do not.', 'Write the axis tests and reject non-positive sizes.', 'AABB tests are cheap and loose for rotated shapes.', 'the shapes need oriented boxes or meshes', 'a missing axis check reports false overlaps.', { language: 'typescript', title: 'AABB overlap', code: 'function overlap(a, b) {\n  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;\n}', expectedOutput: 'True only when both axes overlap.', explanation: 'Separation on either axis means no overlap.' }],
  ['low-level-design', 'lld-0042', 'game-state-gates-input', 'Game State Must Gate Input Handling', 'Why should jump input be ignored while the game is in a menu state?', 'advanced', 'technical_explanation', 'Game state', 'Input gating', ['LES-016'], 'The play state owns gameplay input. A menu or pause state should consume or ignore jump so the world does not change under the menu.', 'If the pause menu is open, pressing jump should not launch the character.', 'A state machine or stack can hold menu, play, and pause. Transitions create and destroy the listeners that belong to each state. Mixing states is a common defect. The programming module covers this rule. No native input device is read by the laboratories.', 'Pause sets state to pause. The update loop skips player movement until play resumes.', 'Name the active state, the allowed actions, and the transition.', 'Explicit states prevent stray input and need clear transitions.', 'the product has only one screen and no pause', 'ungated input mutates a paused world.', null],
  ['low-level-design', 'lld-0043', 'component-query-design', 'A System Query Selects Entities That Have the Needed Components', 'How should a movement system find the entities it may update?', 'expert', 'architecture', 'ECS queries', 'Systems', ['LES-026', 'LES-010'], 'The system queries entities that have both position and velocity. It should not scan unrelated entities or require a specific class name.', 'The movement code asks for every object that has a place and a speed. It does not care about the object name.', 'Packed component storage helps the query walk caches well. Optional components such as frozen can exclude an entity. LES-010 and LES-026 support the data layout argument. The ECS laboratory counts matching movers and rejects impossible component counts.', 'Ten entities with eight positions and six velocities yield at most six movers.', 'Name the required components, the exclusion rule, and packed storage.', 'Queries keep systems generic and need a fast matching structure.', 'the world has one hard-coded player object', 'class-name scans miss composed entities.', null],
];

function renderQuestion(row) {
  const [subject, id, slug, title, prompt, difficulty, questionType, topic, subtopic, lessons, direct, simple, technical, example, interview, tradeoff, avoid, growth, code] = row;
  const codeBlock = code
    ? `,\n      code: { language: ${tsString(code.language)}, title: ${tsString(code.title)}, code: ${tsString(code.code)}, expectedOutput: ${tsString(code.expectedOutput)}, explanation: ${tsString(code.explanation)} }`
    : '';
  return `  gameQuestion(${tsString(subject)}, {
    id: ${tsString(id)},
    slug: ${tsString(slug)},
    title: ${tsString(title)},
    prompt: ${tsString(prompt)},
    difficulty: ${tsString(difficulty)},
    questionType: ${tsString(questionType)},
    topic: ${tsString(topic)},
    subtopic: ${tsString(subtopic)},
    lessons: ${JSON.stringify(lessons)},
    direct: ${tsString(direct)},
    simple: ${tsString(simple)},
    technical: ${tsString(technical)},
    example: ${tsString(example)},
    interview: ${tsString(interview)},
    tradeoff: ${tsString(tradeoff)},
    avoid: ${tsString(avoid)},
    growth: ${tsString(growth)}${codeBlock},
  })`;
}

const bySubject = {
  dsa: 'GAME_DSA_QUESTIONS',
  'cs-architecture': 'GAME_CS_QUESTIONS',
  'operating-systems': 'GAME_OS_QUESTIONS',
  'programming-languages': 'GAME_PL_QUESTIONS',
  'computer-networking': 'GAME_NET_QUESTIONS',
  security: 'GAME_SEC_QUESTIONS',
  sre: 'GAME_SRE_QUESTIONS',
  'distributed-systems': 'GAME_DS_QUESTIONS',
  'high-level-design': 'GAME_HLD_QUESTIONS',
  'low-level-design': 'GAME_LLD_QUESTIONS',
};

let qbank = `import type { QBankQuestion } from '@/domain/qbank-schema';

function gameQuestion(
  subject: QBankQuestion['subject'],
  input: {
    id: string;
    slug: string;
    title: string;
    prompt: string;
    difficulty: QBankQuestion['difficulty'];
    questionType: QBankQuestion['questionType'];
    topic: string;
    subtopic: string;
    lessons: string[];
    direct: string;
    simple: string;
    technical: string;
    example: string;
    interview: string;
    tradeoff: string;
    avoid: string;
    growth: string;
    code?: QBankQuestion['answer']['codeExample'];
    codeExample?: QBankQuestion['answer']['codeExample'];
  },
): QBankQuestion {
  const technical = \`\${input.technical} Trade-off: \${input.tradeoff} Avoid this approach when \${input.avoid}. As the product grows, \${input.growth} Review the mechanism against the frame budget, the authority rule, and whether any number was calculated or only simulated for \${input.topic}. Teaching laboratories stay labeled educational models for \${input.subtopic}. A production claim names the engine, the measurement, and the limitation before a result is treated as verified. A teaching laboratory can compute the named example. It does not run Unity, Unreal Engine, Godot, Vulkan, Direct3D, Metal, a native GPU, a live multiplayer server, or a measured game benchmark.\`;
  return {
    id: input.id,
    slug: input.slug,
    title: input.title,
    prompt: input.prompt,
    subject,
    topic: input.topic,
    subtopic: input.subtopic,
    difficulty: input.difficulty,
    questionType: input.questionType,
    requiredKnowledge: ['Game engineering vocabulary', 'Published hardware, OS, networking, algorithm, or security lesson context'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: input.direct,
      simpleExplanation: input.simple,
      technicalExplanation: technical,
      realWorldExample: input.example,
      codeExample: input.code ?? input.codeExample,
      commonMistakes: [
        'Treating a teaching simulator result as a native engine run, a GPU capture, or a live match trace.',
        'Equating render frame rate with simulation rate, or trusting the client for competitive state.',
      ],
      edgeCases: [
        'A hitch, a lost packet, an equal depth, or an illegal client claim changes the correct answer.',
      ],
      interviewReadyAnswer: \`\${input.direct} \${input.interview}\`,
      followUps: [
        { question: input.interview, answer: input.direct },
        { question: 'What should stay out of the answer?', answer: 'Do not invent a benchmark, claim a laboratory ran a native engine, or describe bypassing a live anti-cheat system.' },
      ],
      relatedLessonIds: input.lessons,
      relatedQuestionIds: [],
      references: [],
    },
  };
}
`;

for (const [subject, exportName] of Object.entries(bySubject)) {
  const rows = questions.filter((row) => row[0] === subject).map(renderQuestion);
  qbank += `\nexport const ${exportName}: QBankQuestion[] = [\n${rows.join(',\n')},\n];\n`;
}

writeFileSync(join(root, 'src/data/qbank/game-engineering-items.ts'), qbank);

const cases = `import type { CaseDomain, EngineeringCaseStudy } from '@/domain/engineering-case';

function gameCase(input: {
  id: string;
  title: string;
  shortDescription: string;
  difficulty: EngineeringCaseStudy['difficulty'];
  domain: CaseDomain;
  architectureType: string;
  problem: string;
  components: Array<{ name: string; responsibility: string }>;
  decisionTitle: string;
  chosenApproach: string;
  failureTitle: string;
  failureWhat: string;
  failureResponse: string;
  followUp: string;
  lessons: string[];
  paths: string[];
  glossary: string[];
  security: string;
  performance: string;
  testing: string;
  scaling: string[];
  lessonLearned: string;
  context: string;
  constraints: string[];
  investigation: string;
  implementation: string;
  alternative: string;
  foundations: string;
  derivation: string;
}): EngineeringCaseStudy {
  return {
    id: input.id,
    title: input.title,
    shortDescription: input.shortDescription,
    domain: input.domain,
    difficulty: input.difficulty,
    learningObjectives: [
      'Separate this hypothetical game scenario from any named company design.',
      'Name the authority rule, the budget, and the remaining limitation.',
      'State which result was simulated and which claim would need a real engine or live service.',
    ],
    prerequisites: input.lessons.slice(0, 2),
    estimatedReadingMinutes: 18,
    technicalConcepts: ['Server authority', 'Frame or tick budget', 'Failure recovery'],
    architectureComponents: input.components.map((item) => item.name),
    relatedLessonIds: input.lessons,
    relatedPathIds: input.paths,
    glossaryTerms: input.glossary,
    practiceLabIds: [],
    followUpCaseIds: [input.followUp],
    publicationStatus: 'published',
    evidenceClass: 'hypothetical_scenario',
    architectureType: input.architectureType,
    studySequence: [
      \`Read \${input.lessons.join(' and ')}.\`,
      'Study this hypothetical game scenario.',
      'Complete the game challenge.',
      'Open the game laboratories and trace the related model.',
    ],
    problemBackground: {
      system: 'A hypothetical teaching system, not a named company architecture.',
      purpose: input.context,
      users: 'Engineers connecting game loops, networking, and live operations.',
      problem: input.problem,
      whyInteresting: input.investigation,
    },
    requirements: {
      functional: ['Keep the declared game rule.', 'Reject an unsafe shortcut.', 'Record the constraint and the recovery path.', input.implementation],
      nonFunctional: ['Label educational assumptions.', 'Do not invent production measurements.', ...input.constraints],
      performance: [input.performance, 'Do not treat this case as a measured SLA or a game benchmark.'],
      availability: ['A failed check should fail visibly and keep competitive state on the authority.'],
      security: [input.security, 'Do not access a live game, player account, or anti-cheat product from this case.'],
      data: ['The teaching model keeps only the documented subset state.'],
      operational: [input.testing, 'Troubleshooting uses labeled simulations. This case does not inspect a live game.'],
    },
    claims: [
      { statement: 'This case is a hypothetical engineering scenario created for teaching.', kind: 'hypothetical_example', sourceIds: [] },
      { statement: 'A teaching simulation is not by itself a native engine run or a live match measurement.', kind: 'engineering_interpretation', sourceIds: [] },
      { statement: 'The identifiers and numbers in this case are educational assumptions, not measurements from a live system.', kind: 'educational_assumption', sourceIds: [] },
    ],
    architecture: {
      components: input.components,
      dataFlow: ['Name the game constraint.', 'Place the authority.', 'Apply the recovery or validation rule.', 'Name the remaining limitation.'],
      communication: ['Teaching notes, labeled snapshots, and local decision records.'],
      storage: ['Synthetic records and design notes for the teaching design.'],
      externalDependencies: ['A real product would use an engine and measured data. This case does not collect them.'],
      failureBoundaries: ['A laboratory result is not a native engine frame.', 'A simulated snapshot is not a live packet capture.'],
    },
    diagrams: [
      {
        id: \`\${input.id}-flow\`,
        kind: 'flowchart',
        title: input.title,
        caption: 'Hypothetical game flow for teaching.',
        explanation: 'The constraint is named, the authority rule is applied, and the remaining limitation is recorded.',
        items: input.components.map((item) => ({ label: item.name, detail: item.responsibility, tone: 'default' as const })),
      },
    ],
    decisions: [
      {
        id: \`\${input.id}:game-choice\`,
        title: input.decisionTitle,
        context: input.context,
        problem: input.problem,
        constraints: input.constraints,
        alternatives: [
          { name: input.alternative, summary: 'This shortcut is faster to write and leaves the named game failure in place.' },
          { name: input.decisionTitle, summary: input.chosenApproach },
        ],
        chosenApproach: input.chosenApproach,
        reasoning: \`\${input.foundations} \${input.derivation} \${input.investigation}\`,
        tradeoffs: ['A stated constraint takes more writing and prevents an unsupported claim.', 'A shortcut can ship sooner and hide the real failure.'],
        risks: ['A later change can still skip the same check or treat a simulation as a measurement.'],
        consequences: [input.implementation, 'Reviewers inspect the constraint and the recovery path, not only the happy result.'],
        reconsiderWhen: ['The product has no need for the named game constraint.'],
      },
    ],
    scalingChallenges: input.scaling,
    failureScenarios: [
      { title: input.failureTitle, whatHappens: input.failureWhat, architectureResponse: input.failureResponse, remainingVulnerability: 'A later change can still skip the same game check.' },
      { title: 'Teaching result treated as a measurement', whatHappens: 'An educational simulation is copied into a production claim.', architectureResponse: 'The case labels assumptions separately from measurements.', remainingVulnerability: 'A real engine or live service still needs a real investigation.' },
    ],
    lessons: {
      important: [input.lessonLearned, 'Separate a teaching model from a live game.', 'Keep this case hypothetical.'],
      misconceptions: ['A laboratory result is a game benchmark.', 'A simulated snapshot is a live packet capture.'],
      tradeoffs: ['Stronger authority checks slow a shortcut and prevent a wrong claim.'],
      recommendations: ['Use the game laboratories.', 'Label simulations.', 'Do not treat this case as certification.'],
      relatedConcepts: ['Server authority', 'Frame or tick budget', 'Failure recovery'],
      furtherQuestions: ['Which constraint does the design use?', 'What remains untested without a real engine or live service?'],
    },
    challenges: [
      {
        id: \`\${input.id}:game-review\`,
        title: input.decisionTitle,
        kind: 'architecture_decision',
        prompt: 'Choose how this hypothetical system should handle the named game constraint.',
        requirements: ['Name the constraint.', 'Write the authority or budget rule.', 'State remaining limitation.'],
        alternatives: ['Ship the shortcut.', 'Keep the constraint and record the decision.'],
        evaluationCriteria: ['The answer names a testable game rule.', 'The answer stays hypothetical.'],
        referenceDiscussion: 'Name the constraint, reject the unsafe shortcut, and keep the scenario hypothetical.',
      },
    ],
    assessmentQuestions: [
      { id: \`\${input.id}:q1\`, question: 'What should an engineer inspect first in this case?', options: ['Only the happy-path output', input.decisionTitle], correctIndex: 1, explanation: input.lessonLearned },
      { id: \`\${input.id}:q2\`, question: 'Why is this case labeled hypothetical?', options: ['It copies a confidential company design', 'It is a teaching scenario and not a documented company architecture'], correctIndex: 1, explanation: 'The case must stay separate from named production infrastructure.' },
    ],
    sources: [],
  };
}

export const GAME_ENGINEERING_CASES: EngineeringCaseStudy[] = [
  gameCase({
    id: 'ecs-game-multiplayer-hypothetical',
    title: 'Hypothetical: a large multiplayer match trusts client scores',
    shortDescription: 'A hypothetical ranked match accepts client-reported scores and later cannot explain impossible results.',
    difficulty: 'advanced',
    domain: 'Distributed systems',
    architectureType: 'Authoritative multiplayer match',
    problem: 'The match server stores whatever score each client uploads.',
    components: [{ name: 'Client', responsibility: 'Send inputs and present prediction.' }, { name: 'Match server', responsibility: 'Own official score and state.' }, { name: 'Result service', responsibility: 'Store the durable match result.' }],
    decisionTitle: 'Keep official score on the match server',
    chosenApproach: 'Clients send inputs. The server simulates or validates outcomes and writes the durable result.',
    failureTitle: 'A modified client uploads an impossible score',
    failureWhat: 'The result service stores the client score without a server check.',
    failureResponse: 'The server ignores client scores and writes only the authoritative result.',
    followUp: 'ecs-game-mmo-hypothetical',
    lessons: ['LES-096', 'LES-071'],
    paths: ['path-game-online', 'path-game-network'],
    glossary: ['Consistency', 'Latency'],
    security: 'Do not trust a client score in a competitive match.',
    performance: 'Server validation must fit the tick budget. That claim is a budget, not a measured match trace.',
    testing: 'Replay a teaching input log and confirm the server score. Do not invent a live match trace.',
    scaling: ['More players raise snapshot and validation cost.', 'Interest management limits replication.', 'A result write must survive a match server crash.'],
    lessonLearned: 'Competitive score belongs on the authority, not on the client.',
    context: 'A hypothetical ranked playlist with dedicated match servers.',
    constraints: ['No live match is contacted.', 'Numbers are teaching budgets.'],
    investigation: 'Impossible scores appeared after a client update, and the server had no validation log.',
    implementation: 'The server writes score only after validating the match rules.',
    alternative: 'Accept client scores to save server work',
    foundations: 'LES-096 scopes authority and constraints.',
    derivation: 'A client can be modified, so official outcomes need a server check.',
  }),
  gameCase({
    id: 'ecs-game-mmo-hypothetical',
    title: 'Hypothetical: an MMO zone keeps durable inventory only in memory',
    shortDescription: 'A hypothetical persistent world stores inventory on the zone server and loses items when that process crashes.',
    difficulty: 'advanced',
    domain: 'Distributed systems',
    architectureType: 'MMO zone ownership',
    problem: 'A zone crash restores movement from a checkpoint but inventory lived only in zone memory.',
    components: [{ name: 'Zone server', responsibility: 'Simulate local entities.' }, { name: 'Inventory service', responsibility: 'Store durable items.' }, { name: 'Checkpoint store', responsibility: 'Save recoverable zone state.' }],
    decisionTitle: 'Keep inventory in a durable service outside zone memory',
    chosenApproach: 'Zone servers own local simulation. Inventory writes go to a durable idempotent service.',
    failureTitle: 'The zone process crashes and items disappear',
    failureWhat: 'Inventory was never written outside the zone process.',
    failureResponse: 'Recovery reloads durable inventory and the last zone checkpoint.',
    followUp: 'ecs-game-shooter-hypothetical',
    lessons: ['LES-086', 'LES-096'],
    paths: ['path-game-online'],
    glossary: ['Durability', 'Partitioning'],
    security: 'Inventory writes stay authoritative and idempotent.',
    performance: 'Checkpoint interval is a recovery budget, not a measured outage.',
    testing: 'Crash a teaching zone model and reload durable inventory. Do not invent a live outage.',
    scaling: ['Player density raises zone CPU.', 'Interest management limits replication.', 'A hot zone may need a split.'],
    lessonLearned: 'Durable items must not live only in zone memory.',
    context: 'A hypothetical persistent world with zone servers.',
    constraints: ['No live MMO is contacted.', 'Checkpoints are teaching records.'],
    investigation: 'Players reconnected after a crash and found missing items that the zone had acknowledged.',
    implementation: 'The zone calls the inventory service with a grant id before acknowledging the item.',
    alternative: 'Keep inventory in zone RAM for speed',
    foundations: 'LES-086 teaches idempotent writes.',
    derivation: 'A process crash loses memory that was never made durable.',
  }),
  gameCase({
    id: 'ecs-game-shooter-hypothetical',
    title: 'Hypothetical: a competitive shooter accepts client hit messages',
    shortDescription: 'A hypothetical shooter applies damage when a client says a shot hit, without a server check.',
    difficulty: 'advanced',
    domain: 'Performance engineering',
    architectureType: 'Competitive shooter networking',
    problem: 'Lagged clients predict locally, and the server trusts the client hit flag.',
    components: [{ name: 'Client predictor', responsibility: 'Show local movement and effects.' }, { name: 'Hit validator', responsibility: 'Check shots against authoritative or rewound state.' }, { name: 'Snapshot sender', responsibility: 'Replicate official poses.' }],
    decisionTitle: 'Validate hits on the server with a bounded rewind',
    chosenApproach: 'The client may predict. The server rewinds within a bound, tests the shot, and applies official damage.',
    failureTitle: 'A client reports a hit through a wall',
    failureWhat: 'The server applies damage from the client flag alone.',
    failureResponse: 'The validator rejects the shot after the authoritative test fails.',
    followUp: 'ecs-game-rts-hypothetical',
    lessons: ['LES-071', 'LES-114'],
    paths: ['path-game-network', 'path-game-security'],
    glossary: ['Latency', 'Consistency'],
    security: 'Do not provide bypass steps for a live anti-cheat product.',
    performance: 'Rewind and validation must fit the tick. Teaching times are not a measured shooter trace.',
    testing: 'Feed a teaching shot with an illegal wall hit and confirm rejection.',
    scaling: ['Higher tick rates raise CPU and bandwidth.', 'Interest management limits poses sent.', 'Rewind windows must stay bounded.'],
    lessonLearned: 'Prediction is presentation. Official hits stay on the server.',
    context: 'A hypothetical competitive shooter with dedicated servers.',
    constraints: ['No live shooter is contacted.', 'Rewind windows are teaching bounds.'],
    investigation: 'Kill counts rose after a client patch that added a local hit flag.',
    implementation: 'Damage is applied only after server validation.',
    alternative: 'Trust client hits to hide latency',
    foundations: 'LES-114 places a trust boundary at the client.',
    derivation: 'A predicted effect can be local while official damage waits.',
  }),
  gameCase({
    id: 'ecs-game-rts-hypothetical',
    title: 'Hypothetical: a real-time strategy match desynchronizes after unordered iteration',
    shortDescription: 'A hypothetical lockstep strategy game iterates a hash map in different orders and the simulations drift.',
    difficulty: 'advanced',
    domain: 'Distributed systems',
    architectureType: 'Deterministic lockstep',
    problem: 'Clients exchange inputs, but unit updates walk an unordered map.',
    components: [{ name: 'Input relay', responsibility: 'Deliver the same inputs to each client.' }, { name: 'Deterministic sim', responsibility: 'Apply inputs in a stable order.' }, { name: 'Desync detector', responsibility: 'Compare teaching hashes of state.' }],
    decisionTitle: 'Apply simulation updates in a stable order',
    chosenApproach: 'Sort entity ids before updates and hash the resulting state each tick.',
    failureTitle: 'Two clients hash different states after the same inputs',
    failureWhat: 'Unordered iteration applies damage in different sequences.',
    failureResponse: 'The simulation sorts ids and the teaching hashes match again.',
    followUp: 'ecs-game-streaming-hypothetical',
    lessons: ['LES-021', 'LES-022'],
    paths: ['path-game-simulation', 'path-game-network'],
    glossary: ['Consistency', 'Serialization'],
    security: 'Do not treat a desync as permission to inspect a live client.',
    performance: 'Hash checks cost tick time. The cost is a teaching budget.',
    testing: 'Run two teaching simulations with the same inputs and compare hashes.',
    scaling: ['More units raise sort cost.', 'A late input stalls lockstep.', 'Large maps need interest or fog rules.'],
    lessonLearned: 'Lockstep fails if the same inputs do not produce the same state.',
    context: 'A hypothetical strategy match using deterministic lockstep.',
    constraints: ['No live strategy game is contacted.', 'Hashes are teaching checks.'],
    investigation: 'Players saw different unit deaths after identical recorded inputs.',
    implementation: 'The update loop sorts entity ids before applying damage.',
    alternative: 'Ignore order because the inputs already match',
    foundations: 'LES-022 treats the unit graph as a structure with stable traversal needs.',
    derivation: 'Same inputs plus different update order can still diverge.',
  }),
  gameCase({
    id: 'ecs-game-streaming-hypothetical',
    title: 'Hypothetical: an open world loads every chunk at startup',
    shortDescription: 'A hypothetical open world keeps all terrain resident and exceeds the memory budget.',
    difficulty: 'intermediate',
    domain: 'Performance engineering',
    architectureType: 'Open-world streaming',
    problem: 'Startup loads the whole map, and later travel hitches when memory pressure begins.',
    components: [{ name: 'Chunk index', responsibility: 'Name nearby cells.' }, { name: 'Streamer', responsibility: 'Load and unload within budget.' }, { name: 'Memory budget', responsibility: 'Reject a load that would overflow.' }],
    decisionTitle: 'Stream nearby chunks and unload distant chunks',
    chosenApproach: 'Keep a resident set around the player and refuse a load that would exceed the budget.',
    failureTitle: 'The whole map stays resident',
    failureWhat: 'Memory use grows until loads hitch or fail.',
    failureResponse: 'Distant chunks unload before a new chunk is admitted.',
    followUp: 'ecs-game-physics-hypothetical',
    lessons: ['LES-010', 'LES-096'],
    paths: ['path-game-performance', 'path-game-graphics'],
    glossary: ['Caching', 'Throughput'],
    security: 'Do not load untrusted remote assets without a content check.',
    performance: 'The memory budget is a teaching limit, not a measured device capture.',
    testing: 'Attempt a teaching load that exceeds the budget and confirm rejection.',
    scaling: ['Larger worlds need more chunks.', 'Prefetch must follow movement.', 'LOD reduces distant cost.'],
    lessonLearned: 'An open world must bound the resident set.',
    context: 'A hypothetical open-world client with chunked terrain.',
    constraints: ['No native engine streams assets here.', 'Budgets are teaching values.'],
    investigation: 'Travel far from spawn and memory never fell.',
    implementation: 'The streamer unloads chunks outside the radius before loading the next cell.',
    alternative: 'Load everything so travel never waits',
    foundations: 'LES-010 explains why memory traffic matters.',
    derivation: 'A finite memory budget cannot hold an unbounded world.',
  }),
  gameCase({
    id: 'ecs-game-physics-hypothetical',
    title: 'Hypothetical: a physics-heavy game uses render delta as the physics step',
    shortDescription: 'A hypothetical physics game integrates with the render frame time and tunnels after a hitch.',
    difficulty: 'intermediate',
    domain: 'Performance engineering',
    architectureType: 'Fixed timestep physics',
    problem: 'A load hitch produces one 80 ms physics step and a body passes through a floor.',
    components: [{ name: 'Accumulator', responsibility: 'Collect frame time.' }, { name: 'Fixed stepper', responsibility: 'Run whole simulation steps.' }, { name: 'Renderer', responsibility: 'Interpolate for display.' }],
    decisionTitle: 'Integrate physics with a fixed timestep',
    chosenApproach: 'Accumulate time, run whole 1/60 s steps, clamp a hitch, and interpolate for rendering.',
    failureTitle: 'One hitch becomes one huge integration',
    failureWhat: 'The body moves too far in one step and misses the floor contact.',
    failureResponse: 'The stepper clamps the accumulated time and runs small steps.',
    followUp: 'ecs-game-matchmaking-hypothetical',
    lessons: ['LES-036', 'LES-025'],
    paths: ['path-game-simulation', 'path-game-foundations'],
    glossary: ['Latency', 'Concurrency'],
    security: 'Do not treat a physics bug as a security finding without evidence.',
    performance: 'Step count must fit the frame. Teaching dt is not a measured physics capture.',
    testing: 'Feed a teaching hitch and confirm the step is clamped or split.',
    scaling: ['More bodies raise step cost.', 'Continuous collision costs extra.', 'A spiral of death happens if steps never catch up.'],
    lessonLearned: 'Render rate and physics rate are separate clocks.',
    context: 'A hypothetical physics-driven game with destructible floors.',
    constraints: ['No physics engine runs in the browser.', 'Hitch times are teaching values.'],
    investigation: 'Players fell through floors only after texture streaming hitches.',
    implementation: 'Physics uses a fixed step and rejects an unbounded variable dt.',
    alternative: 'Keep using render delta because it is simpler',
    foundations: 'LES-036 separates latency and throughput.',
    derivation: 'A 120 FPS render does not require 120 physics steps.',
  }),
  gameCase({
    id: 'ecs-game-matchmaking-hypothetical',
    title: 'Hypothetical: matchmaking never widens and queues stall',
    shortDescription: 'A hypothetical playlist keeps a frozen skill window, so some regions never form a match.',
    difficulty: 'intermediate',
    domain: 'Distributed systems',
    architectureType: 'Matchmaking queue',
    problem: 'Players wait without a widening skill window or a capacity check.',
    components: [{ name: 'Ticket queue', responsibility: 'Hold waiting players.' }, { name: 'Matcher', responsibility: 'Apply skill, region, and party rules.' }, { name: 'Allocator', responsibility: 'Assign a server or requeue.' }],
    decisionTitle: 'Widen the skill window with wait time and requeue failed allocation',
    chosenApproach: 'Start with a strict window, widen with wait, and return players to the queue if allocation fails.',
    failureTitle: 'Allocation fails and tickets disappear',
    failureWhat: 'Players leave the queue and never receive a server.',
    failureResponse: 'The same ticket returns to the queue with a recorded failure.',
    followUp: 'ecs-game-inventory-hypothetical',
    lessons: ['LES-096', 'LES-086'],
    paths: ['path-game-online'],
    glossary: ['Latency', 'Backpressure'],
    security: 'Queue tickets stay bound to authenticated sessions.',
    performance: 'Queue time is a teaching metric, not a live playlist measurement.',
    testing: 'Fail a teaching allocation and confirm the ticket returns.',
    scaling: ['More playlists split the population.', 'Parties reduce match flexibility.', 'Region outages need a documented fallback.'],
    lessonLearned: 'Matchmaking must balance wait, fairness, and allocation failure.',
    context: 'A hypothetical ranked playlist with regional queues.',
    constraints: ['No live matchmaker is contacted.', 'Skill numbers are teaching values.'],
    investigation: 'A region showed rising wait and no allocation errors were recorded.',
    implementation: 'Failed allocation requeues the ticket and increments a failure metric.',
    alternative: 'Drop the ticket and ask the player to queue again',
    foundations: 'LES-096 scopes queue and capacity constraints.',
    derivation: 'A frozen window cannot fill a thin region.',
  }),
  gameCase({
    id: 'ecs-game-inventory-hypothetical',
    title: 'Hypothetical: a retried match reward grants an item twice',
    shortDescription: 'A hypothetical backend retries a reward after a timeout and the player receives two copies.',
    difficulty: 'advanced',
    domain: 'Database engineering',
    architectureType: 'Inventory consistency',
    problem: 'The reward worker retries a grant that already succeeded.',
    components: [{ name: 'Match result', responsibility: 'Publish a unique reward id.' }, { name: 'Inventory writer', responsibility: 'Apply the grant once.' }, { name: 'Grant ledger', responsibility: 'Remember applied grant ids.' }],
    decisionTitle: 'Apply each grant id once',
    chosenApproach: 'Store the grant id with the inventory write and return the original result on retry.',
    failureTitle: 'A timeout retry duplicates the item',
    failureWhat: 'The writer cannot tell a retry from a new grant.',
    failureResponse: 'The ledger finds the grant id and skips a second write.',
    followUp: 'ecs-game-anticheat-hypothetical',
    lessons: ['LES-086', 'LES-079'],
    paths: ['path-game-online'],
    glossary: ['Idempotency', 'Durability'],
    security: 'Reward grants stay authenticated and rate limited.',
    performance: 'Ledger lookup is a teaching design, not a measured database timing.',
    testing: 'Retry a teaching grant id and confirm one item.',
    scaling: ['More matches raise grant volume.', 'Caches must not be the only ledger.', 'A lost ledger write can duplicate later.'],
    lessonLearned: 'A retried reward needs an idempotency key.',
    context: 'A hypothetical game backend that writes match rewards.',
    constraints: ['No live inventory database is contacted.', 'Grant ids are teaching values.'],
    investigation: 'Players who lagged on result upload later saw duplicate rewards.',
    implementation: 'The writer records the grant id in the same durable transaction as the item.',
    alternative: 'Retry blindly because timeouts are rare',
    foundations: 'LES-086 teaches idempotency keys.',
    derivation: 'At-least-once delivery needs an apply-once write.',
  }),
  gameCase({
    id: 'ecs-game-anticheat-hypothetical',
    title: 'Hypothetical: anti-cheat bans from one noisy accuracy spike',
    shortDescription: 'A hypothetical integrity pipeline permanently bans a player after one unusual match metric.',
    difficulty: 'advanced',
    domain: 'Security engineering',
    architectureType: 'Authoritative anti-cheat review',
    problem: 'A single accuracy spike triggers an automatic permanent ban.',
    components: [{ name: 'Server validator', responsibility: 'Reject illegal actions.' }, { name: 'Signal collector', responsibility: 'Record bounded integrity signals.' }, { name: 'Review queue', responsibility: 'Hold flags for evidence and appeal.' }],
    decisionTitle: 'Treat a noisy signal as a review, not a verdict',
    chosenApproach: 'Keep server authority, collect limited evidence, review flags, and provide appeal.',
    failureTitle: 'One spike becomes a permanent ban',
    failureWhat: 'A skilled or lucky match is treated as proven cheating.',
    failureResponse: 'The flag enters review with match evidence and an appeal path.',
    followUp: 'ecs-game-liveops-hypothetical',
    lessons: ['LES-114', 'LES-110'],
    paths: ['path-game-security'],
    glossary: ['Observability', 'Availability'],
    security: 'Teaching stays defensive and does not describe bypassing a live anti-cheat system.',
    performance: 'Review delay is an operations budget, not a measured ban latency.',
    testing: 'Feed a teaching outlier and confirm it creates a review rather than an automatic ban.',
    scaling: ['More matches raise signal volume.', 'Privacy limits what is collected.', 'False positives need staffing.'],
    lessonLearned: 'Integrity operations need evidence, privacy limits, and appeal.',
    context: 'A hypothetical competitive title with server validation and review.',
    constraints: ['No live anti-cheat product is contacted.', 'Signals are teaching examples.'],
    investigation: 'A tournament player was banned after one outlier match with no replay review.',
    implementation: 'Automatic action is limited to temporary holds pending review.',
    alternative: 'Ban immediately to look strict',
    foundations: 'LES-114 requires a threat model before controls.',
    derivation: 'A noisy metric is not the same as a proven modified client.',
  }),
  gameCase({
    id: 'ecs-game-liveops-hypothetical',
    title: 'Hypothetical: a live event flag enables a reward for every player',
    shortDescription: 'A hypothetical live operations change enables double rewards globally with no cohort or rollback.',
    difficulty: 'intermediate',
    domain: 'Engineering operations',
    architectureType: 'Live game operations',
    problem: 'A feature flag turns on an economy event for the whole player base at once.',
    components: [{ name: 'Config service', responsibility: 'Store versioned flags.' }, { name: 'Cohort rule', responsibility: 'Limit who receives the event.' }, { name: 'Rollback switch', responsibility: 'Disable the event quickly.' }],
    decisionTitle: 'Roll out the event to a cohort and keep a rollback',
    chosenApproach: 'Enable the flag for a small cohort, watch defined metrics, and widen only after review.',
    failureTitle: 'The reward is enabled for everyone at once',
    failureWhat: 'The economy inflates before operators can react.',
    failureResponse: 'The rollback switch disables the flag and the cohort rule is restored.',
    followUp: 'ecs-game-multiplayer-hypothetical',
    lessons: ['LES-110', 'LES-086'],
    paths: ['path-game-online', 'path-game-performance'],
    glossary: ['Observability', 'Availability'],
    security: 'Config changes stay authenticated and audited.',
    performance: 'Example telemetry stays labeled. This case does not report real player analytics.',
    testing: 'Enable a teaching flag for one cohort and confirm other cohorts stay unchanged.',
    scaling: ['More regions need staged flags.', 'Economy metrics need definitions.', 'A missing rollback extends the incident.'],
    lessonLearned: 'Live events need cohorts, metrics, and rollback.',
    context: 'A hypothetical live game with configuration flags.',
    constraints: ['No live game config is changed.', 'Metrics are educational examples.'],
    investigation: 'Reward claims spiked immediately after a global flag change.',
    implementation: 'The flag evaluation checks cohort membership before granting the reward.',
    alternative: 'Enable the event globally to save rollout time',
    foundations: 'LES-110 teaches measurable service goals.',
    derivation: 'A global unwatched flag can become an economy incident.',
  }),
];
`;

writeFileSync(join(root, 'src/data/engineering-cases/game-engineering.ts'), cases);

const studio = `import type { StudioCategory, StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface GameStudioSpec {
  id: string;
  title: string;
  shortDescription: string;
  difficulty: StudioDifficulty;
  hours: number;
  folder: string;
  exportName: string;
  problem: string;
  caseId: string;
  skill: string;
  lessons: string[];
  category: StudioCategory;
  phaseFocus: string[];
}

function buildProject(spec: GameStudioSpec): StudioProject {
  const path = \`examples/studio-starters/\${spec.folder}\`;
  return {
    id: spec.id,
    title: spec.title,
    shortDescription: spec.shortDescription,
    category: spec.category,
    projectType: 'simulation',
    difficulty: spec.difficulty,
    estimatedHours: spec.hours,
    learningObjectives: [
      \`Turn the \${spec.title.toLowerCase()} brief into a deterministic teaching model.\`,
      'Keep results labeled as local educational models.',
      'Reject invalid input without inventing a native engine run or a live match.',
      'State that the starter does not run Unity, Unreal Engine, Godot, Vulkan, Direct3D, Metal, a native GPU, a live multiplayer server, or a measured game benchmark.',
    ],
    prerequisites: spec.lessons.slice(0, 2),
    requiredSkills: [spec.skill, 'Deterministic validation', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: 'A game model that prints a happy result can still skip a budget, an authority check, or a failure path.',
    educationalShortcuts: [
      'The starter keeps the teaching game model in one process. It does not run Unity, Unreal Engine, Godot, Vulkan, Direct3D, Metal, a native GPU, a live multiplayer server, or a measured game benchmark.',
      'The web app does not execute this project code.',
    ],
    requirements: {
      functional: [
        'Publish a deterministic result for valid input.',
        'Reject invalid input.',
        'Keep a decision trace.',
        spec.problem,
      ],
      nonFunctional: [
        'The same input always publishes the same output.',
        'An invalid input is rejected.',
        'The published result stays deterministic and labeled as a local educational model.',
        'No native engine or live server is claimed.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter ran a native engine or a live match.',
        'A valid input publishes.',
        'The README says this is not a native engine or a live game server.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid input publishes a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid input.' },
        { id: 'acc-reject', statement: 'Invalid input is rejected.', howToVerify: 'Run the acceptance test named rejects invalid input.' },
        { id: 'acc-trace', statement: 'The published result includes a decision trace.', howToVerify: 'Run the acceptance test named keeps a trace.' },
      ],
    },
    architecture: {
      overview: \`A local \${spec.phaseFocus[0]} receives synthetic input, validates the game rule, and publishes a small result with a trace.\`,
      whyThisShape: 'An in-memory model is enough to teach the game rule without pretending an engine or live server is attached.',
      alternatives: [
        { name: 'Accept every input', limitation: 'Invalid input is published as if it were valid.' },
        { name: 'Talk to a real engine or live server from the course', limitation: 'The course would claim execution it does not have.' },
      ],
      dataFlow: ['Validate the input.', 'Apply the game rule.', 'Publish a deterministic result.', 'Attach a decision trace.'],
      apiDesign: [\`\${spec.exportName}() returns run and inspect helpers.\`, 'Valid input returns ok true.', 'Invalid input returns ok false.'],
      dataDesign: ['Teaching records keep the input, the result, and the trace.'],
      failureBoundaries: ['Invalid input is rejected.', 'A fault path must not invent a live match result.'],
      security: ['Use synthetic input only.', 'Do not contact a live game, player account, or anti-cheat product.'],
      scaling: ['Keep the teaching input bounded.', 'Do not claim a measured game benchmark.'],
      tradeoffs: ['In-memory state is easy to test and disappears when the process exits.', 'Unit test the valid path and the reject path.'],
    },
    phases: spec.phaseFocus.map((focus, index) =>
      phase(
        index + 1,
        \`\${spec.folder}-\${index + 1}\`,
        focus,
        [\`Complete the \${focus.toLowerCase()} step for \${spec.title}.\`],
        [
          \`Write the \${focus.toLowerCase()} behavior for \${spec.id}.\`,
          \`Keep the \${spec.folder} records synthetic and deterministic.\`,
          \`Record one invalid input that \${focus.toLowerCase()} must reject.\`,
        ],
        \`A \${focus.toLowerCase()} note or implementation for \${spec.title}.\`,
        index === 3 ? [\`\${path}/starter.mjs\`] : [\`docs/\${spec.folder}-\${index + 1}.md\`],
        [\`The \${focus.toLowerCase()} step has a named success and failure result.\`],
        [\`Skipping validation or evidence in \${spec.folder}.\`],
        [\`A reviewer can explain the \${focus.toLowerCase()} decision.\`],
      ),
    ),
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', \`The starter exports \${spec.exportName}. You implement validation, a deterministic result, and a trace. This does not run Unity, Unreal Engine, Godot, Vulkan, Direct3D, Metal, a native GPU, a live multiplayer server, or a measured game benchmark.\`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: \`node --test \${path}/smoke.test.mjs\`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'integration', command: \`node --test \${path}/acceptance.test.mjs\`, proves: 'Publish, reject, and trace cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: \`node --test \${path}/acceptance.test.mjs\`, proves: 'Invalid input stays out of the published result.' },
    ],
    qualityChecklist: [
      'Invalid input is rejected without inventing a result.',
      'The published result includes a decision trace.',
      'The same input produces the same output.',
      'The README says the model is not a native engine or a live server.',
      'Tests use synthetic input only.',
      'Which game rule was implemented?',
      'Which input was rejected?',
      'What does this starter not do?',
    ],
    extensions: [
      { id: 'ext-failure', title: 'Add a second failure case', whenUseful: 'The design needs a negative path.', operationalCost: 'The extra fixture must stay synthetic.', instructions: 'Add one invalid example and prove the checker reports it.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: ['Which game rule was implemented?', 'Which input was rejected?', 'What does this starter not do?'],
    relatedLessonIds: spec.lessons,
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: GameStudioSpec[] = [
  { id: 'stu-game-2d-engine', title: 'Build a 2D Game Engine', shortDescription: 'Model a teaching game loop, input, entities, components, transforms, collisions, and game states.', difficulty: 'Beginner', hours: 18, folder: 'game-2d-engine', exportName: 'createGame2dEngine', problem: 'A teaching 2D engine mixes menu input with play state and never rejects a missing transform. Cover the loop, input, entities, components, transforms, collisions, rendering abstraction, and game states. This is a software model, not a native engine.', caseId: 'ecs-game-physics-hypothetical', skill: 'Game loop and entity components', lessons: ['LES-016', 'LES-026'], category: 'Programming language engineering', phaseFocus: ['Loop contract', 'Entity rule', 'State rule', 'Core implementation', 'Invalid state reject', 'Review and report'] },
  { id: 'stu-game-physics', title: 'Build a Physics-Based Game', shortDescription: 'Model fixed timestep, gravity, velocity, collision, response, and an unstable step reject.', difficulty: 'Beginner', hours: 16, folder: 'game-physics', exportName: 'createGamePhysics', problem: 'A teaching physics game integrates with a hitch-sized delta and tunnels through a floor. Cover fixed timestep, gravity, velocity, collision, response, controls, and stability. This is not a physics engine.', caseId: 'ecs-game-physics-hypothetical', skill: 'Fixed timestep physics', lessons: ['LES-036', 'LES-025'], category: 'Algorithm engineering', phaseFocus: ['Step contract', 'Gravity rule', 'Collision rule', 'Core implementation', 'Unstable dt reject', 'Review and report'] },
  { id: 'stu-game-pathfinding', title: 'Build a Pathfinding Game AI', shortDescription: 'Search a teaching grid, move an NPC, and recalculate when a dynamic obstacle appears.', difficulty: 'Intermediate', hours: 20, folder: 'game-pathfinding', exportName: 'createGamePathfinding', problem: 'A teaching NPC keeps an old path after a wall appears. Cover the grid, obstacles, A star, movement, dynamic obstacles, recalculation, and performance notes. This does not drive a native game character.', caseId: 'ecs-game-rts-hypothetical', skill: 'A star pathfinding', lessons: ['LES-032', 'LES-022'], category: 'Algorithm engineering', phaseFocus: ['Grid contract', 'Search rule', 'Recalc rule', 'Core implementation', 'Blocked start reject', 'Review and report'] },
  { id: 'stu-game-multiplayer', title: 'Build a Multiplayer Game Architecture', shortDescription: 'Model an authoritative server, inputs, snapshots, prediction, reconciliation, and disconnect recovery.', difficulty: 'Advanced', hours: 24, folder: 'game-multiplayer', exportName: 'createGameMultiplayer', problem: 'A teaching match trusts client positions and has no rejoin rule. Cover client architecture, dedicated server, sessions, inputs, snapshots, tick loop, prediction, reconciliation, and disconnect recovery. This is a controlled simulation, not live networking.', caseId: 'ecs-game-shooter-hypothetical', skill: 'Authoritative match design', lessons: ['LES-071', 'LES-096'], category: 'Distributed systems', phaseFocus: ['Session contract', 'Input rule', 'Reconcile rule', 'Core implementation', 'Illegal client reject', 'Review and report'] },
  { id: 'stu-game-matchmaking', title: 'Build a Matchmaking Service', shortDescription: 'Queue players, widen skill windows, allocate a teaching server, and requeue a failed allocation.', difficulty: 'Intermediate', hours: 20, folder: 'game-matchmaking', exportName: 'createGameMatchmaking', problem: 'A teaching matchmaker drops tickets after a failed allocation and never widens skill range. Cover queues, skill, region, wait, match formation, allocation, failure, and capacity. This does not allocate a real server.', caseId: 'ecs-game-matchmaking-hypothetical', skill: 'Matchmaking and allocation', lessons: ['LES-096', 'LES-086'], category: 'Distributed systems', phaseFocus: ['Ticket contract', 'Skill rule', 'Alloc rule', 'Core implementation', 'Failed allocation requeue', 'Review and report'] },
  { id: 'stu-game-mmo-world', title: 'Build an MMO World Architecture', shortDescription: 'Partition a teaching world into zones, limit interest, and recover durable state after a zone failure.', difficulty: 'Expert', hours: 32, folder: 'game-mmo-world', exportName: 'createGameMmoWorld', problem: 'A teaching MMO keeps inventory in zone memory and replicates every entity to every player. Cover zones, distribution, ownership, replication, interest, persistence, data design, and failure recovery.', caseId: 'ecs-game-mmo-hypothetical', skill: 'Zone ownership and interest', lessons: ['LES-096', 'LES-086'], category: 'Distributed systems', phaseFocus: ['Zone contract', 'Interest rule', 'Durable rule', 'Core implementation', 'Memory inventory reject', 'Review and report'] },
  { id: 'stu-game-perf-analyzer', title: 'Build a Game Performance Analyzer', shortDescription: 'Analyze synthetic frame, CPU, GPU, memory, draw-call, and asset values and label estimates.', difficulty: 'Intermediate', hours: 18, folder: 'game-perf-analyzer', exportName: 'createGamePerfAnalyzer', problem: 'A teaching analyzer reports a bottleneck from unlabeled numbers and treats them as a profiler capture. Cover frame times, CPU, GPU, memory, draw calls, asset sizes, and labeled estimates.', caseId: 'ecs-game-streaming-hypothetical', skill: 'Frame budget analysis', lessons: ['LES-010', 'LES-036'], category: 'Computer architecture', phaseFocus: ['Sample contract', 'Budget rule', 'Label rule', 'Core implementation', 'Unlabeled capture reject', 'Review and report'] },
  { id: 'stu-game-procgen', title: 'Build a Procedural World Generator', shortDescription: 'Generate deterministic teaching chunks from a seed and reject a mismatched seed.', difficulty: 'Intermediate', hours: 18, folder: 'game-procgen', exportName: 'createGameProcgen', problem: 'A teaching generator uses an unseeded random source and two clients see different worlds. Cover seeds, noise teaching hashes, terrain, chunks, determinism, streaming, and memory limits.', caseId: 'ecs-game-streaming-hypothetical', skill: 'Deterministic world generation', lessons: ['LES-021', 'LES-022'], category: 'Algorithm engineering', phaseFocus: ['Seed contract', 'Hash rule', 'Chunk rule', 'Core implementation', 'Unseeded generate reject', 'Review and report'] },
  { id: 'stu-game-backend', title: 'Build a Game Backend', shortDescription: 'Model profiles, inventory grants, leaderboards, history, caching, and idempotent retries.', difficulty: 'Advanced', hours: 24, folder: 'game-backend', exportName: 'createGameBackend', problem: 'A teaching backend retries a reward and grants the item twice. Cover profiles, authentication notes, inventory, leaderboards, match history, progression, events, caching, persistence, and rate limits. This does not contact a database.', caseId: 'ecs-game-inventory-hypothetical', skill: 'Idempotent inventory grants', lessons: ['LES-079', 'LES-086'], category: 'Backend engineering', phaseFocus: ['Grant contract', 'Auth rule', 'Retry rule', 'Core implementation', 'Duplicate grant reject', 'Review and report'] },
  { id: 'stu-game-liveops', title: 'Build a Live Game Operations System', shortDescription: 'Model flags, labeled telemetry, server health, live events, and a safe cohort rollout.', difficulty: 'Expert', hours: 30, folder: 'game-liveops', exportName: 'createGameLiveops', problem: 'A teaching live-ops tool enables a reward for every player and treats example metrics as live analytics. Cover configuration, flags, telemetry labels, player metrics, server health, events, incidents, and safe rollout.', caseId: 'ecs-game-liveops-hypothetical', skill: 'Safe configuration rollout', lessons: ['LES-110', 'LES-086'], category: 'Infrastructure engineering', phaseFocus: ['Flag contract', 'Cohort rule', 'Metric rule', 'Core implementation', 'Global flag reject', 'Review and report'] },
];

export const STUDIO_GAME_ENGINEERING_PROJECTS: StudioProject[] = SPECS.map(buildProject);
`;

writeFileSync(join(root, 'src/data/studio-projects/game-engineering.ts'), studio);

const starters = [
  ['game-2d-engine', 'createGame2dEngine', 'Build a 2D Game Engine'],
  ['game-physics', 'createGamePhysics', 'Build a Physics-Based Game'],
  ['game-pathfinding', 'createGamePathfinding', 'Build a Pathfinding Game AI'],
  ['game-multiplayer', 'createGameMultiplayer', 'Build a Multiplayer Game Architecture'],
  ['game-matchmaking', 'createGameMatchmaking', 'Build a Matchmaking Service'],
  ['game-mmo-world', 'createGameMmoWorld', 'Build an MMO World Architecture'],
  ['game-perf-analyzer', 'createGamePerfAnalyzer', 'Build a Game Performance Analyzer'],
  ['game-procgen', 'createGameProcgen', 'Build a Procedural World Generator'],
  ['game-backend', 'createGameBackend', 'Build a Game Backend'],
  ['game-liveops', 'createGameLiveops', 'Build a Live Game Operations System'],
];

for (const [folder, exportName, title] of starters) {
  const dir = join(root, 'examples/studio-starters', folder);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'starter.mjs'), `/** Educational starter. You implement ${exportName}. This is a single-process teaching model. It does not run Unity, Unreal Engine, Godot, Vulkan, Direct3D, Metal, a native GPU, a live multiplayer server, or a measured game benchmark. */
export function ${exportName}() {
  return {
    run() {
      throw new Error("NOT_IMPLEMENTED: run");
    },
    inspect() {
      throw new Error("NOT_IMPLEMENTED: inspect");
    },
  };
}
`);
  writeFileSync(join(dir, 'smoke.test.mjs'), `import assert from "node:assert/strict";
import test from "node:test";
import { ${exportName} } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = ${exportName}();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
`);
  writeFileSync(join(dir, 'acceptance.test.mjs'), `import assert from "node:assert/strict";
import test from "node:test";
import { ${exportName} } from "./starter.mjs";

test("publishes valid input", () => {
  const app = ${exportName}();
  const result = app.run({ id: "ok-1", valid: true });
  assert.equal(result.ok, true);
  assert.equal(result.id, "ok-1");
});

test("rejects invalid input", () => {
  const app = ${exportName}();
  const result = app.run({ id: "bad-1", valid: false });
  assert.equal(result.ok, false);
});

test("keeps a trace", () => {
  const app = ${exportName}();
  const result = app.run({ id: "ok-1", valid: true });
  assert.ok(Array.isArray(result.trace) && result.trace.length > 0);
});
`);
  writeFileSync(join(dir, 'README.md'), `# ${folder}

Educational starter for Design for Scale. Implement \`${exportName}\` so \`run\` and \`inspect\` validate input, publish a deterministic result, and keep a trace.

Project: ${title}

This is a single-process teaching model. It does not run Unity, Unreal Engine, Godot, Vulkan, Direct3D, Metal, a native GPU, a live multiplayer server, or a measured game benchmark. The Design for Scale web app does not execute this project code.
`);
}

console.log(`Wrote ${questions.length} Question Bank items, 10 cases, 10 Studio projects, and ${starters.length} starters.`);
