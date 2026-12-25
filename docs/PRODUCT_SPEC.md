# Design for Scale — Product Specification (v2)

## Vision

**Learn it. Visualize it. Build it. Break it. Fix it. Explain it.**

**Design for Scale** is a comprehensive, interactive system design and software engineering learning platform. It connects foundational computer science (how CPUs, memory, networks, and storage actually behave) with production architecture (how global distributed systems scale, fail, and recover).

## Target Audience

1. **Beginners / CS Students** — Building accurate mental models from zero without memorizing disconnected jargon.
2. **Backend & Full-Stack Engineers** — Deepening database internals, networking, caching, concurrency, and architecture review skills.
3. **Senior Engineers & Architects** — Practicing capacity math, trade-off analysis, failure recovery, ADRs, and mock interviews.

## Differentiators

- Structured **13-part teaching format** on every lesson (Simple Intro → Why It Matters → Analogy → Technical Explanation → Internal Working → Interactive Visual → Practical Example → Failure Scenarios → Alternatives & Trade-offs → Interview Questions → Knowledge Check → Summary → Next Lesson).
- **Real, working interactive labs** (Networking, Load Balancing, Caching, B-Tree & ACID, Quorum/CAP, Message Queues).
- Integrated **System Design Playground** combining the visual topology editor, transparent capacity estimator, weighted ADR matrix, and Markdown/JSON RFC export with **8 evaluated real-world case studies**.
- **Mastery-driven progress**: tracks knowledge-check quiz accuracy, weak topics, streaks, bookmarks, personal notes, and explainable next-lesson recommendations.
- **Grounded Study Assistant** with 5 teaching modes (`Beginner`, `Technical`, `Interview`, `Architect`, `Practice`) backed by verified curriculum content and clean provider abstraction for future LLM API integration.
- **Honest scope**: zero fake user counts, testimonials, or certificates. Clearly distinguishes local-first implemented features from planned backend services.

## Core Information Architecture

| Section | Purpose | Status in v2 Client Build |
| --- | --- | --- |
| **Home** | Editorial value proposition with interactive Request Lifecycle hero map | Implemented |
| **Dashboard** | Action-first learner home: continue learning, daily goal, weak topics, bookmarks, notes | Implemented (local-first) |
| **Curriculum** | Hierarchical Domain → Module → Topic → Lesson browser with filters, prerequisites, paths | Implemented |
| **Lesson Reader** | 3-column reading environment with 13-part format, quizzes, ToC, notes, Study Assistant | Implemented |
| **Labs** | 6 interactive client-side engineering simulations + link to Architecture Canvas | Implemented |
| **Playground** | Topology Canvas, Capacity Estimator, Trade-offs/ADRs, Spec Export, 8 evaluated case studies | Implemented |
| **Interviews** | Categorized interview bank + one-question-at-a-time mock interview simulator | Implemented |
| **Resources** | Trustworthy RFCs, papers, books, and official documentation with filters & save toggles | Implemented |
| **Auth / Cloud Sync / Sandboxed Code Runner / Live LLM API / CMS Admin** | Production multi-user backend services | Specified in docs, planned |
