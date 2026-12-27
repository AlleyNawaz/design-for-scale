# Networking Curriculum Architecture

Step 49 extends the existing lazy `network` route. It does not create a second networking product.

## Published foundation reused

- `CRS-16` and `CRS-17` publish `LES-067` through `LES-075`.
- Practice labs `networking`, `cidr-tcp`, `http-dns-lab`, and `load-balancing` remain.
- Step 38 workbench, Step 39 SRE, Step 42 cloud route, Step 43 security route, Step 45 operating systems, Step 46 database pools, Step 47 runtime I/O, and Step 48 graph vocabulary are linked, not duplicated.

## Route structure

The route sections are Learn, Addressing, Switch, Routing, Packet, DNS, HTTP, TCP, Secure, Traffic, Troubleshoot, Capacity, Observe, Paths, Interview, and Standards.

Progress stays in `dfs-networking-engineering-v1`. That evidence is not merged into dashboard mastery.

## What Step 49 added on the route

- VLSM, IPv6 prefix, and delay calculations
- Ethernet switching with VLAN separation
- A three-router teaching workbench with link failure and a static loop example
- Encapsulation explorer
- TCP session, congestion queue, and socket lifecycle models
- Richer DNS record and cache lab
- HTTP request inspector
- TLS handshake explorer
- Load balancing and CDN journey
- Troubleshooting scenarios with root cause, correction, and prevention
- Capacity estimator

Journey headings `Subnetting and addressing lab`, `Routing and NAT lab`, `Packet journey simulator`, and `State: CLOSED` were preserved.

## Limits

Course modules remain concise. Published lessons were not rewritten. Simulations are educational and do not send packets.
