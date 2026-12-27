# TCP and UDP

## TCP

The TCP section keeps the Step 44 state table. Step 49 adds a connection simulator with teaching sequence numbers.

Known sequence:

- Handshake: `SYN`, `SYN,ACK`, `ACK`
- A lost 100-byte segment leaves the ACK uncovered
- Retransmission and ACK advance the client sequence to 1101
- A third send waits when the teaching window is 200 and 200 bytes are unacked
- Close reaches `TIME_WAIT` on the client

RFC 9293 is the current TCP specification cited on the Standards section and in case `ecs-rfc9293-tcp`.

## UDP

The socket lifecycle model shows UDP bind, sendto, recvfrom, and close. Datagram boundaries stay intact. The model does not retransmit.

## Limits

The simulator is not a kernel TCP stack. Congestion control is a separate teaching queue. No packets are sent.
