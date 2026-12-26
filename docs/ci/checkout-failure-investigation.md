# CI checkout failure investigation

Date: 2026-12-26

Repository: `AlleyNawaz/design-for-scale`

Workflow: `CI Quality Gates` (`.github/workflows/ci.yml`)

Failed run: https://github.com/AlleyNawaz/design-for-scale/actions/runs/51955458245

This report covers a GitHub Actions checkout failure. It does not claim that the remote CI pipeline is passing.

## 1. Root cause

The repository uses Git SHA-256 object IDs. The failed workflow checked the repository out with `actions/checkout@v4`.

`actions/checkout@v4`, including the current `v4.4.0` release that the floating `v4` tag points at, initializes the runner workspace with plain `git init`. On current GitHub-hosted runners that default creates a SHA-1 repository. The action then tries to fetch the event commit from the SHA-256 remote. Git cannot resolve that 64-character object ID in a SHA-1 client repository and reports:

```text
fatal: couldn't find remote ref 156b4e6ff50d70bab17f47fe42629655ba33eaeb1a8b189a7b1e3b4503edb781
```

The commit itself is valid and currently available. The fetch target is the SHA-256 object ID of the pushed `main` commit. The checkout action version is what made that valid ID look unavailable.

SHA-256 repository initialization support was added in `actions/checkout` v6.0.3 (`Fix checkout init for SHA-256 repositories`, pull request 2439). `actions/checkout@v7` includes that fix. The current `v7` tag resolves to v7.0.1.

## 2. Exact location of the incorrect configuration

The only GitHub Actions workflow in this repository is `.github/workflows/ci.yml`.

The committed workflow on `origin/main` uses:

```yaml
- uses: actions/checkout@v4
```

That step has no `ref`, `repository`, or `fetch-depth` override. Triggers are only:

- `push` to `main`
- `pull_request` targeting `main`

There is no `workflow_dispatch`, `workflow_call`, or `workflow_run` trigger. There are no reusable workflows and no scripts that pass a commit SHA into checkout.

The unavailable SHA did not come from a hardcoded workflow value. It came from the GitHub `push` event for commit `156b4e6ff50d70bab17f47fe42629655ba33eaeb1a8b189a7b1e3b4503edb781`. That value is current local `HEAD`, current `origin/main`, and the failed run's `head_sha`.

The local working copy of `.github/workflows/ci.yml` already contained extra uncommitted quality-gate steps from later local work. Those extra steps were preserved. They are unrelated to the checkout failure: the failed remote run used the committed workflow and stopped at checkout before any validation step ran.

`.github/PULL_REQUEST_TEMPLATE.md` contains a checklist only. `src/data/practices/briefs.ts` contains an educational CI sketch that mentions `actions/checkout@v4`. That sketch is lesson content, not the live workflow, and was left unchanged.

## 3. Changes made

The live workflow checkout step was changed from `actions/checkout@v4` to `actions/checkout@v7`.

No `ref`, `repository`, `fetch-depth`, retry loop, permission change, or branch-protection change was added. Default checkout behavior remains in place, so `actions/checkout@v7` still uses the event `github.ref` and `github.sha` for the triggering workflow repository.

Existing quality gates were left intact. Application code was not changed to address this infrastructure failure.

The change is local and uncommitted. It has not been pushed.

## 4. Why the original checkout failed

Verified facts:

- Local Git reports object format `sha256`.
- GitHub API `GET /repos/AlleyNawaz/design-for-scale/hash-algorithm` returns `{"hash_algorithm":"sha256"}`.
- `git cat-file -t 156b4e6ff50d70bab17f47fe42629655ba33eaeb1a8b189a7b1e3b4503edb781` returns `commit`.
- `git rev-parse HEAD` is that same SHA.
- `git ls-remote origin HEAD refs/heads/main` returns that same SHA for both refs.
- The SHA is an ancestor of current `main` because it is current `main`.
- The failed run is the only recorded `CI Quality Gates` run. It was triggered by `push` to `main` for that SHA. The `verify` job failed at `Run actions/checkout@v4`. Later steps were skipped.
- Public check-run annotations for that job include the same three `couldn't find remote ref` messages, then `The process '/usr/bin/git' failed with exit code 128`.
- `actions/checkout@v4.4.0` `init()` still runs `git init` with no `--object-format=sha256`.
- `actions/checkout@v7.0.1` `init()` passes `--object-format=sha256` when the repository is SHA-256.
- A local SHA-1 `git init` followed by `git fetch` of the failed SHA from `https://github.com/AlleyNawaz/design-for-scale.git` reproduced the exact error and exit code 128.
- The same fetch after `git init --object-format=sha256` succeeded and `FETCH_HEAD` was a commit.

The action's built-in fetch retry repeated the same incompatible fetch. Those retries did not indicate a transient missing ref.

## 5. Validation performed

Workflow inspection:

- Final local YAML still triggers on `push` and `pull_request` to `main`.
- Checkout is `actions/checkout@v7` with no `with:` block.
- No commit SHA is hardcoded in the workflow.
- Quality-gate commands remain: `npm ci`, lesson validation, question-bank validation, the additional local validators already present in the working tree, typecheck, lint, example tests, unit tests, build, and dist smoke check.
- `js-yaml` parsed the workflow successfully.
- `actionlint` 1.7.7 reported no findings for `.github/workflows/ci.yml`.

Checkout behavior after the version bump:

- With no `ref` input, `actions/checkout@v7` uses `github.context.ref` and `github.context.sha` when checking out the workflow repository.
- For a `push` to `main`, that is the pushed commit.
- For a `pull_request`, that remains the pull-request event ref and SHA supplied by GitHub, including the merge ref behavior of a default checkout.
- The workflow does not substitute `main` and does not pin an unrelated SHA.

Local quality gates on the current working tree, after the checkout version change:

- `npm run validate:lessons`: 0 errors
- `npm run validate:qbank`: 0 errors
- `npm run validate:assessment`: 0 errors
- `npm run validate:cases`: passed
- `npm run validate:studio`: passed
- `npm run validate:practices`: passed
- `npm run validate:collaboration`: passed
- `npm run validate:knowledge`: passed
- `npm run validate:platform`: passed
- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test:examples`: 136 passed
- `npm test`: 65 files, 315 tests passed
- `npm run build`: passed
- `npm run smoke:dist`: 0 errors

`npm ci` was not rerun locally because dependencies were already installed. These local results show the existing quality gates still run. They do not prove that GitHub Actions checkout now succeeds.

## 6. Whether GitHub Actions was successfully rerun

GitHub Actions was not rerun.

The workflow fix is uncommitted. Pushing was not authorized. `gh` is not logged in. A later public API query still showed only the original failed run, `51955458245`.

The remote CI pipeline is not confirmed passing.

## 7. Remaining uncertainty

- The checkout fix has not been verified by a GitHub Actions run on this repository.
- Full job logs could not be downloaded. The public logs endpoint returned 403. The diagnosis uses the public jobs API, public check-run annotations, repository hash-algorithm metadata, action source, and a local reproduction of the same Git error.
- Branch protection and required status checks could not be inspected. The unauthenticated branch-protection API returned 401, and `gh` is not logged in.
- After a successful checkout, later steps such as `actions/setup-node@v4` have not been observed on this SHA-256 repository in GitHub Actions. The failed run skipped those steps.
- The floating `v7` tag currently points at v7.0.1. A later `v7` move would change the resolved action revision.
- The educational CI sketch in lesson content still shows `actions/checkout@v4`. That sketch is not executed by GitHub Actions.
- The local working tree still contains uncommitted Steps 29–37 changes, including extra workflow validators. Those files were preserved and were not part of this checkout fix.
