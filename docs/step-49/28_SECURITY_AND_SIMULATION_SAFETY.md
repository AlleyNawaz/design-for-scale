# Security and Simulation Safety

## Rules kept

- No external network scan
- No private traffic capture
- No host network command execution
- No packet injection
- No private key display
- No claim that a visualization transmitted packets
- Defensive troubleshooting only
- Bounded simulation sizes
- Synthetic identifiers such as `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`, and `example.test`

Studio starters state that they do not send packets, query live DNS, or probe external hosts.

## Limits

If a learner wants real packet inspection, that work stays outside this app and only on systems they are allowed to inspect.
