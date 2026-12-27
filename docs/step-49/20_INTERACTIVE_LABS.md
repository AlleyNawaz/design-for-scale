# Interactive Network Engineering Labs

Labs live on the existing `network` route. Protocol logic is in `src/domain/networking-engineering/protocol-labs.ts`. Presentation is in `protocol-lab-panels.tsx`.

| Lab | Surface |
| --- | --- |
| A Encapsulation | Packet section |
| B Subnet calculator | Addressing section, including VLSM and IPv6 prefixes |
| C Switching | Switch section |
| D Routing workbench | Routing section |
| E TCP connection | TCP section |
| F Congestion | TCP section |
| G DNS | DNS section |
| H HTTP inspector | HTTP section |
| I TLS | Secure section |
| J Load balancing | Traffic section |
| K Troubleshooting | Troubleshoot section |
| L CDN journey | Traffic section |

Each new lab labels itself as educational. Priority labs are the subnet calculator, routing workbench, TCP simulator, DNS resolver, and troubleshooting lab.

## Limits

Labs use bounded fixtures. They do not claim standards-compliant protocol stacks. Live browser QA was not run.
