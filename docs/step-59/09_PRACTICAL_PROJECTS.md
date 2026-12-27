# Step 59 Practical Projects and Case Studies

## Studio projects

Ten Project Studio projects were added. The live Studio schema has no Game category, so the projects use existing categories.

| Id | Title | Difficulty | Hours | Category |
| --- | --- | --- | --- | --- |
| `stu-game-2d-engine` | Build a 2D Game Engine | Beginner | 18 | Programming language engineering |
| `stu-game-physics` | Build a Physics-Based Game | Beginner | 16 | Algorithm engineering |
| `stu-game-pathfinding` | Build a Pathfinding Game AI | Intermediate | 20 | Algorithm engineering |
| `stu-game-multiplayer` | Build a Multiplayer Game Architecture | Advanced | 24 | Distributed systems |
| `stu-game-matchmaking` | Build a Matchmaking Service | Intermediate | 20 | Distributed systems |
| `stu-game-mmo-world` | Build an MMO World Architecture | Expert | 32 | Distributed systems |
| `stu-game-perf-analyzer` | Build a Game Performance Analyzer | Intermediate | 18 | Computer architecture |
| `stu-game-procgen` | Build a Procedural World Generator | Intermediate | 18 | Algorithm engineering |
| `stu-game-backend` | Build a Game Backend | Advanced | 24 | Backend engineering |
| `stu-game-liveops` | Build a Live Game Operations System | Expert | 30 | Infrastructure engineering |

Each brief includes a problem statement, requirements, architecture notes, data flow, failure boundaries, security notes, validation commands, a testing strategy, and review prompts. Studio briefs share one template. Topic coverage is named in the problem statement rather than as a unique architecture chapter for each project.

Each project has six phases. Beginner hours are 16 and 18. Intermediate hours are 18 to 20. Advanced hours are 24. Expert hours are 30 and 32. Related exercise ids reuse `rwe-lab-04`, the same published exercise id used by earlier Studio specializations.

Starters live under `examples/studio-starters/game-*`. Each starter throws `NOT_IMPLEMENTED: run` until the learner implements it. A starter acceptance run for `game-2d-engine` failed 3 tests with `NOT_IMPLEMENTED: run`, which is the expected scaffold state.

The web app does not execute Studio code. No native engine build, live multiplayer service, or deployment result was produced.

Published Studio count is 309. All Studio projects: 310. Draft Studio project `stu-draft-video-pipeline` stays unpublished.

## Case studies

Ten hypothetical cases were added. Each title contains Hypothetical. Glossary terms come from the curriculum glossary. Practice lab ids are empty. Related path ids exist in the learning catalog.

1. `ecs-game-multiplayer-hypothetical`: a large multiplayer match trusts client scores
2. `ecs-game-mmo-hypothetical`: an MMO zone keeps durable inventory only in memory
3. `ecs-game-shooter-hypothetical`: a competitive shooter accepts client hit messages
4. `ecs-game-rts-hypothetical`: a real-time strategy match desynchronizes after unordered iteration
5. `ecs-game-streaming-hypothetical`: an open world loads every chunk at startup
6. `ecs-game-physics-hypothetical`: a physics-heavy game uses render delta as the physics step
7. `ecs-game-matchmaking-hypothetical`: matchmaking never widens and queues stall
8. `ecs-game-inventory-hypothetical`: a retried match reward grants an item twice
9. `ecs-game-anticheat-hypothetical`: anti-cheat bans from one noisy accuracy spike
10. `ecs-game-liveops-hypothetical`: a live event flag enables a reward for every player

Each case names requirements, architecture, components, data flow, performance constraints, scaling, failure, security, trade-offs, and an alternative. Constraints state that no live game is contacted.

No reliable primary source was used for a named company architecture, so the cases stay hypothetical. They are teaching scenarios. They are not documented company architectures.

Published case count is 213. All cases: 214. Draft case `ecs-draft-video-pipeline` stays unpublished.
