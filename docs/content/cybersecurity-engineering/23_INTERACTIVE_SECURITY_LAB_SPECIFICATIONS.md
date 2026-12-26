# 23. Interactive Security Lab Specifications

All 30 interactive cybersecurity labs live in `src/data/cybersecurity/labs.ts` + `src/components/labs/cyber-labs-suite.tsx`, powered by pure deterministic models in `src/domain/security-sim-engines.ts`.

Safety posture: synthetic data only, zero network calls, zero shell execution, zero real secrets, zero exploit code. Toy crypto visualizers are explicitly labeled educational only.
