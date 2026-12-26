# 09 Webhook Infrastructure

- Date: 2026-12-26
- Availability: local API process only

## Events

| Event | Trigger | Payload data |
| --- | --- | --- |
| `learning.progress.updated` | `POST /api/v1/me/progress` | `lessonId`, `status` |
| `project.submission.created` | `POST /api/v1/me/project-submissions` | `submissionId`, `projectId` |
| `assessment.completed` | `POST /api/v1/me/assessments` | `assessmentId`, `score` |

`review.completed` and `team.invitation.created` are not published. Live reviews and invitations do not exist.

## Envelope

```json
{
  "id": "evt_...",
  "type": "learning.progress.updated",
  "createdAt": "2026-12-26T18:23:48.067Z",
  "data": { "lessonId": "LES-001", "status": "completed" }
}
```

The payload does not include note bodies or another learner's records.

## Registration

`POST /api/v1/me/webhooks` requires `webhooks:manage`. The signing secret is returned once. Later reads show only `secretPrefix`.

Default URL policy:

- `https` required
- credentials in the URL rejected
- private, loopback, link-local, and metadata hosts rejected

Local tests may use `http://127.0.0.1` when `DFS_ALLOW_LOOPBACK_WEBHOOKS=1`.

## Signatures

Headers:

- `X-DFS-Webhook-Id`
- `X-DFS-Webhook-Timestamp`
- `X-DFS-Webhook-Signature: v1=<hex>`

The signature is HMAC-SHA256 of `{timestamp}.{rawBody}`. Consumers should reject timestamps older than 300 seconds. That window is the replay control.

## Secret handling

The durable record stores a hash and prefix. The local process also keeps the signing secret in memory because HMAC delivery needs the original secret. A future database design needs encrypted secret storage. Secrets are not written to the repository.
