# 21 Content Quality and Accuracy

- Date: 2026-12-26

## Checks performed

- Git fetch, pull, and restore behavior was checked against current git-scm.com documentation.
- Local Git version observed: 2.98.0.
- Current `git pull` documentation says the default is fast-forward only when no merge or rebase method is requested. Lesson and hub text were corrected to say that, and to note that older Git versions often merged by default.
- `git restore` documentation says it restores working tree files and is distinct from revert.
- API examples use standard status-code meanings: 201 create, 400 invalid input, 404 missing, no success status for an error body.
- CI teaching distinguishes this repository workflow from labeled educational sketches.
- Security examples reject committed secrets and token logging.
- Release teaching requires verification after deploy and a rollback path.
- Studio starters remain honest non-execution until the learner implements them.

## Remaining accuracy limits

- `LES-052` shell example is still not execution-verified (`LV-08W`).
- Git simulation conflict detection is based on commit messages in the model, not on a real three-way merge.
- Educational CI YAML is simplified and labeled.
- Practices review comments are checked for length and a reasoning word. They are not graded by a human or a forge.
- No live advisory feed is queried.
