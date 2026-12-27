# Step 59 Game Engine Architecture Coverage

## Game engine architecture

The engine module compares inheritance-based entities, component models, and Entity Component Systems. It names scene graphs, resource managers, asset pipelines, memory, event buses, job systems, multithreaded execution, serialization, reflection, plugins, and editors. The module says ECS is a choice, not a requirement for every game.

The ECS laboratory counts movers from entity, position, and velocity counts. Ten entities, eight positions, and six velocities yield 6 movers. A component count above the entity count is rejected.

The scene graph laboratory adds a parent X and a child local X. Parent 10 and local 3 yield child world X 13. The model is one-dimensional. It is not a full matrix stack.

## Programming languages for game development

The language module compares C++ for engines, C# for gameplay, and scripting for designer-facing rules. It covers ownership, RAII, pointers, lifetime, templates, generics, data-oriented layout, reflection, serialization, native and managed boundaries, builds, and debugging. The route shows sketches. It does not compile a native binary.

## Game development tools and engine ecosystems

The engines module compares Unity, Unreal Engine, Godot, custom engines, Cocos, Bevy, SDL, and Raylib. It separates engine familiarity from loop, asset, and budget knowledge. It names scene editors, prefabs, visual scripting, importers, animation tools, physics tools, profilers, and build tools. The route does not launch any of these engines.

## Related laboratories and projects

Engine teaching uses the ECS explorer and the scene graph explorer. Project `stu-game-2d-engine` asks the learner to implement a teaching 2D engine model in a Studio starter. The starter throws `NOT_IMPLEMENTED: run` until the learner implements it. The web app does not execute that starter.

## Limits

Route modules are 4 technical paragraphs each. They name the engine topics. They are not a full engine textbook. Laboratories do not run a native engine.
