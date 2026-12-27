# TCP, UDP, and QUIC

Published `LES-070` and `LES-071` remain the lesson core. Step 44 adds:

- A TCP state lab with handshake, loss, close, and timeout events.
- Tests that the client handshake path is `CLOSED`, `SYN_SENT`, `ESTABLISHED`.
- Route content for retransmission, flow control, congestion control, UDP use cases, and QUIC.

QUIC is described as a transport over UDP used by HTTP/3. It is not described as a faster TCP implementation. The HTTP lab repeats that distinction for HTTP/3.

The existing `networking` lab still estimates request timing. Those values are illustrative, not measured production data.
