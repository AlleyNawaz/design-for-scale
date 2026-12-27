# Linux Networking Internals

## Coverage

The Linux networking module extends Step 44 from the operating-system side. It covers interfaces, socket APIs, socket buffers, TCP and UDP implementation concepts, routing tables, Netfilter and connection tracking fundamentals, network namespaces, virtual Ethernet, bridges, traffic control, queues, and zero-copy ideas.

It does not repeat the Step 44 protocol curriculum. The OS route links to the networking route.

## Practice

Diagnostic exercise `diag-ss` uses a controlled `ss -lntp` sample. No packets are sent and no host sockets are listed.
