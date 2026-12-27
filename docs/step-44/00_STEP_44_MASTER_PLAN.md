# Step 44 Master Plan

## Mission

Add a Networking Engineering and Internet Architecture learning area inside Design for Scale. The area teaches how networks, the internet, protocols, routing, and distributed communication work, and it gives learners deterministic practice with addressing, packet journeys, DNS, HTTP, TCP, and troubleshooting.

This plan was written after inspecting the live repository. Step 05 and Step 08 already published networking lessons and labs. Step 44 reuses that material. It does not create a second course catalog, diagram editor, notes system, or assessment engine.

## Existing foundation

- Published lessons `LES-067` through `LES-075` in `CRS-16` and `CRS-17`.
- Existing labs: `networking`, `cidr-tcp`, `http-dns-lab`, and `load-balancing`.
- Existing IPv4 CIDR calculator in `src/domain/lab-engines.ts`.
- Existing Step 38 Architecture Workbench, Step 39 SRE operations, Step 42 cloud-native route, and Step 43 security route.
- Question Bank subject `computer-networking` currently holds `net-0001` through `net-0004`.
- Project Studio categories stay within the existing six categories.
- Case domains stay within the existing case domain list. Networking cases use `Cloud infrastructure`, `Large-scale web systems`, `Performance engineering`, or `Reliability engineering`.

## Implementation decisions

1. Add a lazy `network` route, matching the Step 39 to Step 43 pattern.
2. Persist networking lab evidence in `dfs-networking-engineering-v1`. Do not merge that local score into dashboard mastery.
3. Keep mobile navigation at seven slots. Learners reach Network through Learn, search, Curriculum, or desktop navigation.
4. Implement deterministic engines for IPv4, IPv6 formatting, CIDR, subnet division, longest-prefix routing, NAT, packet journey, DNS resolution simulation, HTTP message construction, and TCP state transitions.
5. Label every simulator as an educational model. Do not execute ping, dig, curl, or packet capture against external targets.
6. Reuse published lessons and existing labs. Deepen missing topics in the networking route rather than rewriting the 16-section lesson catalog.
7. Add learning paths that point at published networking courses.
8. Extend the Question Bank, case library, and Project Studio without duplicate systems.
9. Add `validate:networking` and wire it into CI.
10. Document actual results. Do not claim live browser QA, real packet capture, or a production network.

## Out of scope

- Hosted learner API, login, or account sync.
- Real routers, cloud accounts, Kubernetes clusters, or internet probes.
- Offensive scanning, exploitation, or packet injection.
- A second architecture editor or notes workspace.
- Rewriting unpublished Step 03 lessons.
- Starting Step 45.

## Acceptance approach

Verify calculations with automated tests, including invalid input, `/31`, `/32`, longest-prefix match, NAT rewrite, DNS cache states, HTTP construction, and TCP transitions. Run the existing project validators plus `validate:networking`. Record exact results in the Step 44 reports.
