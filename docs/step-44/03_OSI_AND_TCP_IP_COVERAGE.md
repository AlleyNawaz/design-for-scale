# OSI and TCP/IP Coverage

Published `LES-067` already teaches OSI, TCP/IP, encapsulation, ARP, and MTU. Step 44 reuses that lesson and adds route content for:

- Seven OSI layers and the four TCP/IP layers.
- A warning that real protocols do not always fit one simplified box.
- Encapsulation from application data to frame, and decapsulation on receive.
- MTU, fragmentation limits, and ICMP black holes.

The existing `http-dns-lab` still shows an OSI encapsulation walk. The packet journey simulator shows hop-by-hop decisions rather than replacing that lesson.

Limitation: the route cards are concise engineering explanations. They do not rewrite `LES-067` into a new structured lesson.
