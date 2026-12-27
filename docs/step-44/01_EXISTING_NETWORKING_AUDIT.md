# Existing Networking Audit

Inspected on 2026-12-27 against the live working tree. Earlier step reports were used only as maps. Planned features were not assumed to exist.

## What already exists

### Published lessons

`CRS-16` Network Protocols, Addressing and Transport Internals publishes:

- `LES-067` OSI Model, TCP/IP Stack, MAC Addresses, ARP and Switching
- `LES-068` IPv4/IPv6, CIDR Subnetting, DHCP, NAT, Routing and Firewalls
- `LES-069` How DNS Resolves a Domain Name
- `LES-070` TCP Connection Establishment, Reliability, Flow and Congestion Control
- `LES-071` UDP, QUIC Basics and Network Socket Programming

`CRS-17` Application Protocols, Load Balancing, CDNs and Troubleshooting publishes:

- `LES-072` TLS 1.3 Handshake, Certificates and HTTP/1.1 vs HTTP/2 vs HTTP/3
- `LES-073` Long Polling, Server-Sent Events and WebSockets
- `LES-074` Proxies, Reverse Proxies, L4 vs L7 Load Balancing and Health Checks
- `LES-075` CDNs, Edge Caching, Packet Loss and Network Troubleshooting

Step 08 content notes under `docs/content/networking-backend/` describe this programme. Those lessons are published structured lessons. They are not a full network-engineering operations course.

Related published courses also touch networking:

- `CRS-18` browser request lifecycle
- `CRS-19` and `CRS-20` backend and API communication
- `CRS-25` cloud networking concepts
- `CRS-26` Kubernetes operations, including service concepts
- `CRS-28` reliability and troubleshooting
- Step 43 security route covers TLS and service communication from a defensive review angle

### Labs and calculators

- `networking` lab estimates request time from DNS cache, HTTP version, RTT, and loss. It is a simplified timing model, not a packet simulator.
- `cidr-tcp` lab uses `calculateCidr` and a TCP handshake step list. `/31` and `/32` usable-host rules are already implemented in `lab-engines.ts`.
- `http-dns-lab` builds sample HTTP requests, shows a DNS TTL toggle, and walks OSI encapsulation. It does not perform a real DNS lookup or HTTP request.
- `load-balancing` lab covers distribution behavior.
- Cloud VPC routing lab and cloud-native route include educational cloud and cluster models. They do not run a cluster.
- Step 38 workbench remains the only diagram editor. Step 39 SRE remains the observability workspace. Telemetry there is synthetic.

### Question Bank, cases, Studio, paths

- Computer networking Question Bank items: `net-0001` to `net-0004`. Total bank after Step 43: 290.
- Existing documented networking-related incident: `ecs-google-cloud-2019-network`. A Cloudflare configuration outage case also exists. There is no dedicated Networking case domain.
- Project Studio published count after Step 43: 60. Categories do not include a Networking category.
- Learning paths include `path-cloud` and `path-cloud-native`, both requiring `CRS-17`. There is no dedicated networking engineering path.
- Knowledge Workspace is the Notes route. There is no separate bookmark system to add.
- No `dfs-networking-engineering-v1` progress key exists.
- No `validate:networking` script exists.
- Mobile navigation has seven slots. Cloud and Security are reached through Learn, search, or Curriculum.

## Missing depth

The published lessons introduce the core protocols. They do not give learners one connected engineering workspace for:

- Interactive packet journey across switch, router, NAT, firewall, DNS, load balancer, and application
- Subnet division, address classification, and IPv6 compression with tested edge cases
- Longest-prefix routing tables and incorrect-route detection
- NAT source and destination rewrite examples
- DNS resolution journey with explicit cache and TTL states, labeled as not a real lookup
- HTTP/1.1, HTTP/2, and HTTP/3 message laboratories labeled as constructed examples
- TCP state transitions for loss, timeout, and close
- Enterprise, wireless, mobile, data center, cloud, and Kubernetes packet journeys beyond the introductory lessons
- Troubleshooting scenarios with controlled example outputs
- Network observability labeled synthetic and linked to SRE
- Fifteen networking Studio projects
- Additional sourced public incidents and hypothetical networking cases
- Interview and assessment depth beyond four Question Bank items
- Competency evidence from subnetting, packet analysis, and lab work rather than lesson completion alone

## Reuse rules for Step 44

- Keep `LES-067` to `LES-075` as the published lesson core.
- Link to existing labs instead of replacing them.
- Reuse `calculateCidr` where it is already correct, and add stricter engines for division, classification, IPv6, routing, NAT, DNS, HTTP, TCP, and packet journeys.
- Do not add a second diagram editor, notes system, or question-bank engine.
- Do not execute commands against external hosts.
- Do not claim the existing RTT lab is a real network measurement.
