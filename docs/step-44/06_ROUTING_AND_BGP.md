# Routing and BGP

## Implementation

`longestPrefixMatch` selects the longest matching prefix, then the lowest metric. The Routing lab uses a teaching table with `10.0.0.0/8`, `10.1.0.0/16`, and `0.0.0.0/0`. For `10.1.2.3` the selected prefix is `10.1.0.0/16`. Removing the default route leaves unmatched destinations without a route.

Route content covers static and dynamic routing, distance-vector and link-state ideas, OSPF, IS-IS, BGP, autonomous systems, eBGP, iBGP, prefix filters, route policy, route leaks, and hijacks.

## Boundary

The lab is a routing table lookup. It is not a router operating system and does not speak BGP to the internet.

The Meta 2021 case cites the public engineering write-up for the BGP withdrawal that made DNS unreachable.
