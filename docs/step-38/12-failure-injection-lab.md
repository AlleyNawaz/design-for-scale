# 12 Failure Injection Lab

The original Break-it bar still mutates blueprint numbers and can restore the baseline.

The Simulate Failure panel injects educational faults into the request simulator:

- Database unavailable
- Cache unavailable
- Slow service
- Network timeout
- Queue backlog
- Consumer crash
- Instance termination
- Authentication failure
- Dependency failure

The lab reports user-visible impact and whether a component fault stayed local or became a system failure.

Failure injection does not touch real infrastructure.
