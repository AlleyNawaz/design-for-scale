# 13. Engineering Leadership and Technical Communication Syllabus

Project: Design for Scale
Phase: Step 03 (Complete University-Level Curriculum Architecture)
Canonical Source: `docs/curriculum/curriculum-data.json`

Covers RFCs, ADRs, code review leadership, mentorship, estimation, tech debt framing, Staff/Principal strategy, conflict resolution, and authentic STAR behavioral preparation.

**Scope:** DOM-24 | **Courses:** 1 | **Lessons:** 3 | **Estimated Time:** 14 hours

---
## CRS-39: Technical Communication, Design Docs and Staff/Principal Leadership

- **Domain:** DOM-24 (Engineering Leadership and Technical Communication)
- **Difficulty:** Advanced
- **Estimated Time:** 14 hours
- **Target Audience:** Senior engineers growing into Staff, Principal, and Architect roles.
- **Prerequisites:** CRS-12, CRS-28, CRS-36
- **Expected Prior Knowledge:** Team collaboration, incidents, trade-off analysis, and architecture specs.
- **Skills Gained:** RFC/ADR writing, Technical strategy, Conflict resolution, Mentorship
- **Related Courses:** CRS-36
- **Next Recommended Course:** End of track / specialization

Develop crisp RFC/ADR writing, design-review leadership, mentorship, project estimation, debt strategy, conflict resolution, and behavioral interview mastery.

### Measurable Learning Outcomes

1. Write concise RFCs and ADRs capturing context, alternatives, costs, risks, and rollback plans.
2. Navigate cross-team ambiguity, technical disagreements, and prioritization without relying on formal authority.
3. Structure authentic, metric-backed behavioral stories showcasing ownership and systemic impact.

**Final Project / Capstone:** Author a complete RFC + 3 ADRs + 6 authentic STAR story outlines grounded in real engineering experiences.

### MOD-39-01: Writing, Alignment and Senior Impact

#### LES-158: Writing Technical Design Documents, RFCs and Architecture Decision Records

- **Type:** `architecture` | **Difficulty:** Intermediate | **Est. Time:** 55 min | **Prereqs:** LES-051
- **Learning Objectives:** Structure an RFC clearly around problem, non-goals, options, risks, observability, and rollout. Record lasting ADRs capturing why rejected alternatives lost so teams stop re-litigating.
- **Concepts Covered:** Non-goals, Options considered, Pre-mortem, ADR immutability
- **Practical Relevance:** Writing multiplies an engineer influence across multiple teams asynchronously.
- **Code / Demo:** Concise RFC and ADR templates
- **Diagram:** Inline SVG: Proposal -> Async Review -> ADR -> Execution -> Retrospective
- **Lab / Activity:** Rewrite a messy Slack proposal into a 1-page ADR
- **Knowledge Check & Assessment:** 3 missing-risk RFC critiques
- **Interview Mapping:** behavioral-leadership: driving alignment
- **Glossary Terms:** RFC, ADR, Non-Goals
- **Existing Repo Asset:** Level 4 lesson `writing-rfcs-and-adrs`

#### LES-159: Code Review Leadership, Mentorship, Estimation and Managing Technical Debt

- **Type:** `conceptual` | **Difficulty:** Advanced | **Est. Time:** 50 min | **Prereqs:** LES-054, LES-158
- **Learning Objectives:** Separate blocking correctness bugs from stylistic nits during design and code reviews. Quantify risk-weighted project ranges and frame tech debt in business delivery cost terms.
- **Concepts Covered:** Mentorship loops, Blocking vs nit comments, Risk buffers, Debt framing
- **Practical Relevance:** Scales engineering quality beyond one engineer keyboard.
- **Code / Demo:** Example feedback rewrites (harsh vs constructive)
- **Diagram:** Inline SVG: Effort vs delivery-drag debt quadrant
- **Lab / Activity:** Draft a quarterly pitch replacing a fragile billing cron
- **Knowledge Check & Assessment:** 3 review-comment tone rewrites
- **Interview Mapping:** behavioral-leadership: mentoring & tech debt
- **Glossary Terms:** Technical Drag, Blocking Review
- **Existing Repo Asset:** Planned (syllabus blueprint ready)

#### LES-160: Staff/Principal Strategy, Conflict Resolution and Behavioral Interview Prep

- **Type:** `interview` | **Difficulty:** Expert | **Est. Time:** 60 min | **Prereqs:** LES-112, LES-132, LES-159
- **Learning Objectives:** Resolve cross-team architecture conflicts using shared constraints and small reversible experiments. Communicate Staff/Principal scope, ownership, failure recovery, and tradeoffs cleanly via STAR.
- **Concepts Covered:** Disagree and commit, Reversible vs irreversible doors, System ownership, STAR reflection
- **Practical Relevance:** Essential for senior/staff promotions and leadership interview loops.
- **Code / Demo:** STAR outline template with real metric placeholders (no fabrication)
- **Diagram:** Inline SVG: Situation -> Task -> Action -> Result -> Learning loop
- **Lab / Activity:** Draft 4 authentic engineering decision stories
- **Knowledge Check & Assessment:** 3 conflict-resolution judgment scenarios
- **Interview Mapping:** behavioral-leadership: Staff scope & conflict
- **Glossary Terms:** Two-Way Door, STAR Framework
- **Existing Repo Asset:** Planned (syllabus blueprint ready)
