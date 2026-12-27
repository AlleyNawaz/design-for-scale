# Networking Case Study Library

## Documented cases added

- `ecs-meta-2021-bgp` cites Meta Engineering, "More details about the October 4 outage", published 2021-10-05, accessed 2026-12-27. The write-up says a backbone capacity command disconnected data centers and that DNS servers withdrew BGP advertisements and became unreachable.
- `ecs-fastly-2021-cdn` cites Fastly, "Summary of June 8 outage", published 2021-06-08, accessed 2026-12-27. Fastly reported that a valid customer configuration change triggered a bug and that 85 percent of the network returned errors.

Existing cases `ecs-google-cloud-2019-network` and the Cloudflare configuration outage remain in the library.

## Hypothetical cases added

- `ecs-campus-vlan-hypothetical`
- `ecs-nat-timeout-hypothetical`
- `ecs-mtu-blackhole-hypothetical`
- `ecs-k8s-dns-hypothetical`
- `ecs-cdn-cache-key-hypothetical`
- `ecs-multiregion-route-hypothetical`

Hypothetical titles contain "Hypothetical". Facts from public write-ups are separated from engineering interpretation. No unpublished provider topology was invented.

There is still no dedicated Networking case domain. New cases use existing domains.
