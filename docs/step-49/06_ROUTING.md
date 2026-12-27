# Routing and Network Layer Engineering

## Existing longest-prefix lab

The Routing section keeps the Step 44 teaching table and NAT rewrite.

## Routing workbench

The workbench uses a deterministic topology with routers `r1`, `r2`, and `r3`. Link costs are 1, 1, and 5.

- Healthy path to `198.51.100.20`: `r1`, `r2`, `r3`
- After `r2-r3` fails: `r1`, `r3`
- A destination with no route is not delivered
- A static default-route example detects a loop between `r1` and `r2`

Tables are built from shortest paths on the teaching graph. Longest prefix match then selects the next hop.

## Limits

The workbench is not OSPF, IS-IS, or BGP. Learners cannot draw an arbitrary topology. BGP is explained in the routing module and in Question Bank item `net-0030`.
