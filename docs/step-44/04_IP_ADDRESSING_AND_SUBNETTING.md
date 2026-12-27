# IP Addressing and Subnetting

## Implementation

- `parseIpv4`, `ipv4FromBinary`, and `classifyIpv4` in `src/domain/networking-engineering/engines.ts`.
- `calculateSubnet` wraps the existing `calculateCidr` engine.
- `prefixToMask`, `divideSubnet`, and `addressInSubnet`.
- `parseIpv6` expands, compresses, and classifies IPv6 addresses.
- The Addressing lab lets a learner enter CIDR, check the network address, convert binary, compress IPv6, and divide a subnet.

## Verified calculations

Automated tests cover:

- `192.0.2.10/26` mask `255.255.255.192`, network `192.0.2.0`, broadcast `192.0.2.63`, usable `192.0.2.1` to `192.0.2.62`, 62 hosts.
- `/31` usable host count 2.
- `/32` usable host count 1.
- Invalid octet, invalid prefix, and invalid binary input.
- Division of `10.0.0.0/24` into four `/26` subnets.
- Private, loopback, and link-local classification.
- IPv6 expansion of `2001:db8::1` and rejection of `2001:db8:::1`.

## Scope

IPv4 and IPv6 teaching coverage includes public and private space, loopback, link-local, CIDR, SLAAC, DHCPv6, Neighbor Discovery, dual stack, and NAT concepts. The interactive calculator is IPv4. IPv6 support is parse, format, and classification, not a full IPv6 subnet planner.
