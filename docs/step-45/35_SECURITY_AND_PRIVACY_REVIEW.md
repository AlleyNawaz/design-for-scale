# Security and Privacy Review

## Controls

- Laboratories use in-browser educational models.
- Diagnostic exercises use fixed sample output.
- The app does not run shell commands, read host processes, or execute learner code.
- Studio starters reject the idea of host inspection and use synthetic identifiers.
- Public learning stays available without login.
- Progress stays in localStorage key `dfs-operating-systems-v1`.
- Error-boundary reset clears that key.
- Security content is defensive. The Dirty COW case omits exploit steps.
- Simulation inputs are validated: unique process ids, positive bursts, bounded table sizes, permission ranges, and known diagnostic choices.

## Unchanged platform facts

There is still no hosted learner API, account login, or applied learner database. Administrative permissions and secrets handling were not expanded because Step 45 added no backend.

## Limits

Live browser security QA was not run. LocalStorage is readable by scripts on the same origin. That is the existing platform model, not a new sync service.
