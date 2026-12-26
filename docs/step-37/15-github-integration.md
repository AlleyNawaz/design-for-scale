# 15 GitHub Integration

- Date: 2026-12-26
- Account linking: blocked
- Public metadata lookup: implemented locally

## Decision

GitHub OAuth and GitHub App credentials are absent. Creating an OAuth application was not authorized. Account linking therefore stays unavailable.

## What works

`GET /api/v1/github/repositories/{owner}/{name}` can look up public repository metadata from the GitHub public API. The response includes `verifiedImplementation: false`. Linking a URL does not mean the project was tested.

The lookup accepts only GitHub owner and repository name patterns. It requests public metadata and rejects private repositories.

## What does not happen

- No account connect flow
- No repository clone, commit, or push
- No claim that a linked repository passed tests
- No storage of GitHub access tokens

Studio portfolio entries already allow a repository URL. That URL remains learner-supplied metadata.
