# Network Performance and Capacity Engineering

The Capacity section estimates offered load from request size, response size, request rate, and link capacity.

Known example: 500-byte requests, 1500-byte responses, and 100 requests per second produce 1,600,000 bits per second.

The estimator states that the result ignores extra headers, TLS overhead, and retransmissions. It is a theoretical estimate, not measured throughput.

The Addressing delay lab and the congestion simulator support the same performance discussion.

## Limits

Geographic latency and failure capacity are explained conceptually. The estimator does not measure a live path.
