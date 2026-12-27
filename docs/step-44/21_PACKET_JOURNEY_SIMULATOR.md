# Packet Journey Simulator

`simulatePacketJourney` walks a teaching request through client, switch, router, firewall, NAT, load balancer, reverse proxy, application, and database, then returns through reverse NAT.

Learners can step through hops and inspect addresses, ports, protocol, headers, and the forwarding decision. Failure scenarios include missing route, incorrect subnet, DNS failure, blocked port, firewall reject, packet loss, MTU mismatch, unavailable destination, and expired certificate.

Every result is labeled an educational simulation. The simulator does not send packets. It is a fixed teaching path, not a general network emulator.
