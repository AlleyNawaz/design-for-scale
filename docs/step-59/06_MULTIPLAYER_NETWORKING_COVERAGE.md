# Step 59 Multiplayer Networking Coverage

## Game networking fundamentals

The networking module compares client-server and peer-to-peer play, dedicated authority, TCP, UDP, and WebSockets. It explains that many real-time games use UDP or a UDP-based protocol because a reliable ordered stream can stall later snapshots behind a lost packet. Inventory and login writes still need reliability.

The module covers packet serialization, snapshots, inputs, interpolation, extrapolation, latency, jitter, loss, bandwidth, and tick rate. Network tick rate need not equal render rate.

The latency laboratory treats one-way teaching delay as half of a symmetric RTT. RTT 80 ms and 20 Hz yield one way 40 ms and tick 50 ms. Tick rate 0 is rejected. The laboratory does not send packets.

The packet-loss laboratory records delivered count, loss percent, and supplied jitter. 100 sent and 5 lost yield delivered 95 and loss 5 percent. Lost packets above sent packets are rejected.

A snapshot bandwidth estimator multiplies players, bytes, and ticks. 32 players, 200 bytes, and 20 ticks yield 128000 bytes/s. The estimator is labeled as an estimate, not a packet capture. It is an extra teaching control on the Online section. It is not one of the 38 `GAME_LABS` entries.

## Multiplayer game architecture

The multiplayer module covers dedicated and listen servers, sessions, lobbies, matchmaking, parties, allocation, replication, interest management, spectators, reconnection, and cross-region play. The module lists LES-071 and published LES-074 as prerequisites. LES-074 teaches proxies and load balancing.

The interest laboratory replicates an entity only inside a radius. Distance 4 and radius 5 replicate. Distance 9 and radius 5 fail.

The matchmaking laboratory matches when the skill delta is inside `maxDelta + floor(waitSeconds / 10) * 10`. Skills 1000 and 1080, window 50, and wait 30 seconds are accepted because the allowed window is 80. The same skills with wait 0 are rejected. The laboratory does not allocate a live server.

The capacity laboratory computes `floor(tickBudgetMs / costPerPlayerMs)`. Budget 16 ms and cost 0.5 ms yield 32 players. A tick budget larger than the tick period is rejected. The result is a teaching estimate, not a load test.

## Network prediction and lag compensation

The prediction module covers client prediction, server reconciliation, interpolation, extrapolation, rollback, deterministic simulation, input buffers, lag compensation, server rewind, hit validation, smoothing, clocks, packet reordering, and loss recovery.

The prediction laboratory applies local input immediately. Local 10 plus input 2 yields predicted 12. Input 80 is rejected.

The reconciliation laboratory treats the server as authority. Predicted 12 and server 11.5 with threshold 1 reconcile with error 0.5. A larger error is rejected.

The rollback laboratory requires the remote frame to be behind the local frame and inside the saved window. Local 20, remote 16, and max 8 yield rollback 4 frames. A remote frame ahead of the local frame is rejected.

## Multiplayer security and anti-cheat engineering

The security module is defensive. It covers threat modeling, client trust limits, server authority, input and state validation, speed and teleport checks, resource manipulation, replay, packet tampering, bot detection, false positives, session security, and privacy. It does not teach bypassing a live anti-cheat system or attacking a live game.

## Related cases and projects

Hypothetical cases cover client-trusted scores, shooter hit trust, lockstep desync, and matchmaking that never widens. Projects `stu-game-multiplayer` and `stu-game-matchmaking` are Studio scaffolds. They do not run live networking.

## Limits

Networking laboratories are deterministic educational models. They do not transmit packets, join a match, or measure a live RTT.
