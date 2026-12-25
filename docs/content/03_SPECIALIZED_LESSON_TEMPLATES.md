# 03. Specialized Lesson Templates (11 Types)

Project: Design for Scale
Phase: Step 04 (Companion to `02_MASTER_LESSON_TEMPLATE.md`)

A single rigid outline weakens specialized topics. Choose the matching template alongside the 16-section core contract:

## A. Conceptual (`conceptual`)
Focus on intuition, exact definitions, competing mental models, real-world analogies (explicitly noting where analogies break), everyday software examples, misconceptions, and plain-English recall checks.

## B. Programming (`programming`)
Focus on language-independent execution rules, runtime/memory diagram (stack/heap/scope), working code in an appropriate primary language (plus concise cross-language notes where semantics differ), common buggy attempt, line-by-line explanation, expected output, debugging exercise, and unit assertions.

## C. Algorithm (`algorithm`)
Include: problem statement, intuition, brute-force baseline, improved/optimal approach (explicitly stating assumptions rather than claiming one universal best), step-by-step trace on a small non-trivial input, working code, time and space complexity (best/average/amortized/worst), edge cases (empty, single item, duplicates, skewed), testing notes, and common mistakes.

## D. Database (`database`)
Include: schema/sample rows, query examples, execution behavior (pages/buffer pool/scans), index impact, transaction/isolation implications, query-plan reading (`EXPLAIN`), write/storage overhead, and consistency trade-offs.

## E. Operating Systems (`os`)
Include: observable app symptom, kernel vs user-space boundary, process/thread/memory impact, execution/state diagram, practical POSIX/Linux commands, hardware interaction (cache, TLB, interrupts, `fsync`), and failure/recovery patterns.

## F. Networking (`networking`)
Include: sender and receiver, layer placement, protocols and key headers, message sequence ladder, connection setup/teardown lifecycle, failure scenarios (loss, timeout, MTU, stale TTL), and diagnostic CLI commands (`dig`, `curl -w`, `ss`, `mtr`).

## G. Distributed Systems (`distributed`)
Include: exact assumption that breaks across a network, node/network failure model, consistency guarantees, message timeline under normal and partition conditions, state transitions, trade-offs (latency vs consistency vs availability), and recovery mechanisms.

## H. System Design (`system-design`)
Include: problem definition, functional and measurable non-functional requirements, assumptions, step-by-step capacity estimation, API design, data model, architecture diagram, read/write request flows, scaling bottlenecks, failure handling, security, observability, and trade-offs.

## I. Architecture (`architecture`)
Include: architectural problem, context and constraints, component responsibilities, dependency direction, design alternatives, explicit decision reasoning (ADR style), evolution/migration path, and operational costs.

## J. Practical Lab (`lab`)
Include: learning objectives, honest environment label (`browser-simulation`, `code-exercise`, `external-lab`, or `written-design`), starting conditions, tools, step-by-step tasks, expected results, validation criteria, and simulation limitations.

## K. Case Study (`case-study`)
Follow the 13-part Design for Scale deep-case structure: problem statement, requirements, assumptions, constraints, proposed design, alternatives, trade-offs, failure scenarios, scaling improvements, security/observability, and follow-up challenges.
