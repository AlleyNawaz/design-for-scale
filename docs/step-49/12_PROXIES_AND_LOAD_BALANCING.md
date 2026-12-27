# Proxies, Load Balancers, and Network Gateways

The Traffic section includes a load balancing simulator.

## Lab behavior

- Round robin, least connections, and weighted selection
- Skip unhealthy backends
- Skip draining backends
- Report when no backend is eligible

The older Practice load balancing lab remains available.

The Learn traffic module explains forward proxy, reverse proxy, Layer 4 and Layer 7 balancing, TLS termination, and NAT.

## Limits

The simulator does not configure a real balancer. Consistent hashing is explained in modules and in Step 48 algorithm material. It is not a separate balancer canvas on this route.
