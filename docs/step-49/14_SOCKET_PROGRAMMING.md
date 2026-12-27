# Socket Programming and Network Application Development

The TCP section includes a socket lifecycle simulator.

## TCP lifecycle

The teaching steps are socket, bind, listen, connect, accept, send, recv, readiness, and close. The lab states that a read can return fewer bytes than requested and that the browser does not call the host kernel.

## UDP lifecycle

The teaching steps are socket, bind, sendto, recvfrom, and close.

## Integration

Step 45 already teaches blocking, non-blocking, and readiness I/O. This route adds the labeled lifecycle and does not open a host socket.

## Limits

There is no verified isolated loopback environment in the web app. The simulator is not real network communication.
