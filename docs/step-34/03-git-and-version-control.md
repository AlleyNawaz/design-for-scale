# 03 Git and Version Control

- Date: 2026-12-26
- Sources checked: `https://git-scm.com/docs/git-fetch`, `https://git-scm.com/docs/git-pull`, `https://git-scm.com/docs/git-restore`
- Local Git used for version context: 2.98.0

## Canonical lesson

`LES-052` remains the Git lesson. It was deepened to content version 1.1.0. It now covers fetch versus pull, restore versus checkout versus switch, stash, cherry-pick, tags, conflict continue and abort, and reset versus restore versus revert.

## Command contrasts

| Commands | Teaching |
| --- | --- |
| `git fetch` vs `git pull` | fetch updates remote-tracking refs. pull fetches, then integrates. |
| `git pull` default | On current Git docs, pull defaults to fast-forward only and fails if the local branch has diverged, unless merge or rebase is requested or configured. Older Git versions often merged by default. |
| `git restore` vs `git checkout` | restore recovers file contents. checkout can also switch branches. `git switch` is the clearer branch command. |
| `git reset` vs `git revert` | reset moves the branch pointer and can rewrite history. revert adds a new inverse commit and is the shared-branch undo. |
| `git merge` vs `git rebase` | merge keeps original commit IDs. rebase replays commits and creates new IDs. Do not rebase shared main. |

## Safety

The lesson and hub reject force-pushing shared main as a normal undo. `--force-with-lease` is mentioned only for a private remote branch the learner owns, after the learner understands the consequence.

## Exercises and simulation

- Lesson exercises: `ex-les052-1`, `ex-les052-2`
- Hub exercises: `prc-ex-git-fetch-pull`, `prc-ex-git-reset-revert`
- Assessment: `prc-as-git`
- Simulation: `prc-sim-git-branch`

The Git simulation is an in-memory model. It does not run Git and does not modify a real repository. The `LES-052` shell example remains unverified (`LV-08W`).
