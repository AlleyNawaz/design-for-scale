# Security and Execution Safety

Learner source is interpreted only by the documented `dfs-lang-v1` engines.

## Controls

- No host `eval` of learner source
- No filesystem, environment, secret, network, or shell access from the labs
- Source, token, step, depth, loop, bytecode, and heap limits
- Input validation for allocation sizes and parse errors
- Simulation state kept separate from application data
- Educational labels on every laboratory

## What is not claimed

The product does not claim a verified sandbox. Isolation is the absence of host execution APIs in the teaching engines, plus resource limits. That is not a substitute for a reviewed sandbox.

## Studio starters

Starters tell learners not to execute host JavaScript, Python, or shell commands from learner source. Acceptance tests remain the learner's work.

## Native compilation

Step 47 does not compile learner programs to native code.
