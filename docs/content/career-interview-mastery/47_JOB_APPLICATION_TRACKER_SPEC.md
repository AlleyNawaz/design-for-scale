# 47 Private Job Application Tracker Specification

Schema: `JobApplicationSchema` (`src/domain/career-prep.ts`).
- **8 Statuses:** `interested`, `preparing`, `applied`, `assessment`, `interview`, `offer`, `rejected`, `withdrawn`.
- **Security Guard:** `jobUrl` validates through `isSafeHttpUrl`, rejecting `javascript:` and `data:` schemes.
- Stored locally in `dfs-career-prep-v1`.
