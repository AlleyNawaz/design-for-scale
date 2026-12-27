# Load Balancing and Proxy Architecture

`LES-074` and the existing `load-balancing` lab remain in place. The networking route explains forward proxy, reverse proxy, Layer 4 and Layer 7 balancing, health checks, balancing algorithms, draining, TLS termination, and traffic splitting.

The packet journey includes a load balancer choosing a healthy backend and a reverse proxy terminating TLS. An unavailable-destination scenario stops the journey when health checks fail.

The workbench remains the diagram editor. The networking route links to it and does not add a second canvas.
