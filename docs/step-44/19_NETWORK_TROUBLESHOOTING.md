# Network Troubleshooting

The Troubleshoot lab presents controlled example outputs for DNS failure, timeout, connection refused, TLS expiry, and MTU mismatch. Tool notes cover ping, traceroute, dig, curl, ss, and tcpdump, including what each tool cannot prove.

The page states that no command runs against an external target. The application does not execute those tools.

Timeout and refused are treated as different signals. DNS is checked before path and port when a name never resolved.
