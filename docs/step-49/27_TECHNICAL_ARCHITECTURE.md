# Technical Architecture

## Files

- Engines: `src/domain/networking-engineering/protocol-labs.ts`
- Existing engines: `src/domain/networking-engineering/engines.ts`
- UI: `src/components/networking-engineering/networking-engineering-view.tsx`
- Lab panels: `src/components/networking-engineering/protocol-lab-panels.tsx`
- Tests: `src/domain/__tests__/networking-protocol-labs.test.ts` and journey tests
- Validator: `npm run validate:networking`

## Decisions

- Extend the Step 44 route instead of adding a second networking area.
- Keep protocol logic out of the React panels.
- Bound topology, queue, backend, and request sizes.
- Reuse `calculateCidr`, `parseIpv4`, `parseIpv6`, and `longestPrefixMatch`.
- Keep `dfs-networking-engineering-v1`.

No new runtime dependency was added.
