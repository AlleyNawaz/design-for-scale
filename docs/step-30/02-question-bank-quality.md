# 02 Question Bank Quality

- **Date:** 2026-12-26

## Existing banks

- Question Bank: **231** published explanatory items across 19 subjects. These remain study questions. Learners write a draft, then reveal the 15-section answer. Self-mark is not treated as a scored assessment.
- Structured lesson quizzes: **272** items.
- Legacy lesson quizzes: **65** items.
- Applied practice added in Step 30: **12** scored items covering scenario, multiple select, architecture, ordering, numerical, true/false, matching, single choice, output prediction, code interpretation, and short answer.

No hundreds of new Question Bank items were generated.

## Metadata

Applied questions carry id, title, prompt, subject, topic, lesson, learning objective, difficulty, type, choices, correct answer, explanation, misconceptions, hints, estimated seconds, lesson section, status, source, and partial-credit flag. Lesson quizzes are converted into the same assessment shape by `lessonQuizToQuestion()`. The Question Bank keeps its existing schema. A second metadata system was not created.

## Quality changes

Sampled lesson quizzes still included weak distractors that made the correct option obvious. Step 30 replaced joke or unrelated distractors in sampled items, including:

- `LES-088` split-brain
- `LES-040` fork and copy-on-write
- database replica DELETE behavior
- foundations RAM, JIT, env-var truthiness, and ISA questions
- SRE cardinality, SLI/SLO/SLA, blameless review, and chaos prerequisites
- distributed retry jitter, bank consistency, and vnodes
- OS deleted-file and fsync questions
- QUIC connection migration and epoll
- build-versus-buy hidden cost
- AES-GCM tamper behavior

Question Bank lesson links inspected in this pass: SOLID `LES-046`, dynamic programming `LES-033`, singleton `LES-048`, password hashing `LES-115`, CIA/STRIDE `LES-114`. Current `validate:qbank` reports **0** items with empty related lesson IDs.

## Manual review limit

Not every one of the 272 lesson quizzes or 231 Question Bank items was manually rewritten. Automated checks now reject missing text, invalid answers, short explanations, and a known joke-distractor list. Remaining weak distractors may still exist outside the inspected sample.

## Explanations

Applied questions explain why the correct answer is correct and why common wrong choices fail. Lesson quiz explanations remain the lesson author's text. Several sampled lesson explanations still teach the concept in one or two sentences and do not discuss every distractor.
