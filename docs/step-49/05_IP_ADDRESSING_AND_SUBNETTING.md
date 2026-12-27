# IP Addressing and Subnetting

## IPv4

The Addressing section keeps the Step 44 calculator for mask, network, broadcast, usable range, binary conversion, and equal subnet division.

Step 49 adds VLSM. Known example: `192.0.2.0/24` for 100, 50, and 20 hosts allocates `192.0.2.0/25`, `192.0.2.128/26`, and `192.0.2.192/27`. A request that no longer fits is rejected.

## IPv6

The existing parser still compresses and classifies addresses. Step 49 adds prefix bounds.

Known example: `2001:db8:1::abcd/64` belongs to `2001:db8:1::/64`. The first address is `2001:db8:1::`. The last address is `2001:db8:1:0:ffff:ffff:ffff:ffff`. The last address is not an IPv4-style broadcast.

Address counts use BigInt so a `/64` is not truncated to a JavaScript number.

## Limits

The IPv6 planner does not run SLAAC, DHCPv6, or Neighbor Discovery. NAT remains the Step 44 PAT rewrite lab.
