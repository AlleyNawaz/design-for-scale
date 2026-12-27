# Initial Repository Audit

Inspected on 2026-12-27 against the live working tree. Earlier step reports were used only as maps. Planned features were not assumed to exist.

## Product constraints

- Design for Scale is a local-first React, Vite, and TypeScript SPA.
- There is still no hosted learner API or account sync.
- Learner progress stays in browser localStorage.
- Anonymous public learning must remain available.
- Mobile navigation is limited to seven slots.
- Simulations must be labeled as educational.
- The product must not scan external networks, capture private traffic, run arbitrary network commands, or claim that a visualization sent packets.
- Live browser QA tooling was not available during this audit.

## What already exists

### Published networking lessons and older labs

`CRS-16` and `CRS-17` publish:

- `LES-067` OSI, TCP/IP, MAC, ARP, and switching
- `LES-068` IPv4, IPv6, CIDR, NAT, and routing
- `LES-069` DNS resolution
- `LES-070` TCP reliability and congestion control
- `LES-071` UDP, QUIC, and sockets
- `LES-072` TLS and HTTP versions
- `LES-073` long polling, SSE, and WebSockets
- `LES-074` proxies and load balancing
- `LES-075` CDN, packet loss, and troubleshooting

Existing Practice labs are `networking`, `cidr-tcp`, `http-dns-lab`, and `load-balancing`. Those labs remain. They are not a substitute for a multi-router workbench or a switching simulator.

### Step 44 networking route

Step 44 already added a lazy `network` route. The live implementation is:

- `src/domain/networking-engineering/engines.ts`
- `src/domain/networking-engineering/learning.ts`
- `src/domain/networking-engineering/progress.ts`
- `src/components/networking-engineering/networking-engineering-view.tsx`
- progress key `dfs-networking-engineering-v1`
- validator `npm run validate:networking`
- learning path `path-networking-engineering`
- ADR-054

The route currently teaches addressing, longest-prefix lookup, NAT rewrite, a fixed packet journey, teaching DNS, HTTP message construction, a TCP state table, five troubleshooting scenarios, and synthetic telemetry. Journey tests require the headings `Subnetting and addressing lab`, `Routing and NAT lab`, `Packet journey simulator`, and the text `State: CLOSED`.

### Related later steps

- Step 38 workbench remains the architecture editor. Networking should link to it, not add a second canvas product.
- Step 39 SRE remains the observability workspace. Network telemetry on the route is synthetic.
- Step 42 cloud-native already has Kubernetes network and NetworkPolicy teaching models. No cluster runs.
- Step 45 operating systems already explains sockets, blocking I/O, and epoll. It does not open host sockets.
- Step 46 database engineering covers connection pools. It does not replace transport teaching.
- Step 47 language engineering covers runtime I/O concepts. It does not execute learner network code.
- Step 48 algorithm engineering covers graphs and shortest paths. Routing teaching can reuse that vocabulary without duplicating the algorithm route.
- Step 43 security already covers defensive TLS and segmentation ideas. Offensive labs are out of scope.

### Question Bank, cases, and Studio

- The computer-networking shard ends at `net-0016`.
- Question Bank count after Step 48 is 346.
- Published Studio count after Step 48 is 131.
- Step 44 already published 15 networking Studio projects, including subnet planning, campus networking, DNS architecture, TCP performance, CDN architecture, Kubernetes networking, troubleshooting, and multi-region service networking.
- Cases include sourced Meta 2021 BGP and Fastly 2021 CDN incidents, plus six hypothetical networking cases.
- There is still no Networking case domain. Existing networking cases use Large-scale web systems, Performance engineering, Cloud infrastructure, or Security engineering.
- Case `relatedPathIds` must exist in the structured learning catalog.

### Platform integration after Step 48

- Dedicated routes exist through `algorithms`.
- Desktop navigation, search, Curriculum, and error-boundary reset already include the network route.
- CI validators currently end at `validate:algorithmengineering`.
- Knowledge Workspace notes and bookmarks already exist. A second notes system must not be added.
- Mobile navigation stayed at seven slots. Network is reached from desktop nav, search, Learn, or Curriculum.

## What is incomplete

- The routing lab is a teaching table. Learners cannot yet trace a packet across several routers, fail a link, or detect a loop.
- There is no Ethernet switching simulator for MAC learning, flooding, or VLAN separation.
- IPv6 support parses, compresses, and classifies addresses. It is not a prefix planner.
- Subnet division splits a parent into equal prefixes. It is not a VLSM allocator.
- The TCP lab is a state table. It does not step sequence numbers, acknowledgments, retransmission, or windows.
- There is no congestion queue model.
- DNS covers A, AAAA, CNAME, and NXDOMAIN. MX, TXT, NS, SOA, PTR, SRV, and stale cache behavior are thin.
- There is no TLS handshake explorer on the network route.
- Load balancing exists as an older Practice lab, not as a health-check and drain simulator on the network route.
- Troubleshooting has five scenarios and does not yet show root cause, correction, and prevention as a full lab record.
- There is no CDN request journey lab.
- Route curriculum cards are concise. Published lessons were reused rather than rewritten.
- Encapsulation, delay arithmetic, and bandwidth-delay product are not interactive on the route.

## Technical limitations

- The SPA cannot send packets, query live DNS, capture traffic, or probe hosts.
- There is no verified isolated environment for real loopback socket execution in the web app.
- A teaching switch, router, TCP session, DNS zone, TLS handshake, and CDN journey must stay deterministic and labeled.
- Standards-compliant protocol stacks must not be claimed.
- IPv6 address counts above 2^53 cannot be shown as ordinary JavaScript numbers without losing precision.

## Duplicate risk

Step 49 must extend the existing `network` route, reuse `calculateCidr`, keep `dfs-networking-engineering-v1`, and preserve the 15 Step 44 Studio projects and `net-0001` through `net-0016`. A second networking product, a second notes system, a second assessment engine, or a second architecture editor would duplicate existing work.

## Implementation plan

1. Keep the Step 44 route and add deterministic engines beside the existing ones.
2. Deepen the subnet calculator with VLSM and IPv6 prefixes.
3. Add switching, multi-router routing, TCP session, congestion, richer DNS, TLS, load balancing, CDN, socket lifecycle, and troubleshooting engines.
4. Expose those labs on the existing network route while preserving current journey headings.
5. Add only the Studio projects that Step 44 did not already publish.
6. Add sourced RFC cases and hypothetical cases without inventing private infrastructure.
7. Expand the Question Bank after `net-0016` with non-duplicate questions.
8. Add learning paths that reuse published lessons.
9. Validate protocol logic with known examples, then run the repository gates.
10. Document only what the live code actually does.

## Sources checked on 2026-12-27

- RFC 9293, Transmission Control Protocol, August 2022, STD 7, obsoletes RFC 793. TCP is a transport-layer protocol. Reliability uses sequence numbers, checksums, and retransmission. The window size MUST be treated as unsigned. The TCP checksum is never optional.
- RFC 8446, TLS 1.3, August 2018, obsoletes RFCs 5077, 5246, and 6961. TLS is designed to prevent eavesdropping, tampering, and message forgery. TLS 1.3 includes 0-RTT.
- RFC 9114, HTTP/3, June 2022. HTTP/3 maps HTTP semantics over QUIC. HTTP/1.1 and HTTP/2 have commonly used TLS over TCP. Streams are independent, so one blocked stream does not prevent progress on other streams. HTTP/3 uses QPACK instead of HPACK.
- RFC 8200, IPv6, July 2017. IPv6 address size is 128 bits. Hop Limit is decremented by 1. Every IPv6 link must have an MTU of at least 1280 octets.
