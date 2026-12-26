# 16 Future Integration Architecture

- Date: 2026-12-26

## Reusable interface

A future provider record should include:

- provider
- authentication method
- permissions
- data accessed
- events supported
- connection state
- failure behavior
- disconnection behavior

## Candidate categories

| Category | Current status |
| --- | --- |
| Source control | GitHub metadata lookup only |
| Developer documentation | Not implemented |
| Learning management systems | Not implemented |
| Communication platforms | Not implemented |
| Project management tools | Not implemented |
| External identity providers | Blocked until hosted auth exists |
| Developer analytics | Not implemented |

No empty provider cards were added. A provider appears in the portal only when its connection state can be reported honestly.
