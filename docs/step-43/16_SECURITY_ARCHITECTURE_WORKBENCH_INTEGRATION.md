# 16 Security Architecture Workbench Integration

Date: 2026-12-27

## Reused editor

The Playground remains the only diagram editor. The component library already includes a web application firewall, authentication service, API gateway, reverse proxy, object storage, and monitoring system. Those types map onto the existing node kinds. Step 43 did not add a second canvas.

## Inspector changes

`inspectSecurity` now also flags:

- a public object-store path from a client
- missing documented audit logging when services exist

The Playground Security panel now states that the educational review is not a professional security audit and that remaining operational risk stays after listed findings.

## Security route review

The Architecture section builds a sample URL shortener blueprint plus a public object-store path. `reviewSecurityArchitecture` returns:

- assets
- trust boundaries
- weaknesses
- missing controls
- risk reasoning
- suggested mitigations
- remaining risks

The label is `Educational security review. This is not a professional security audit.`

## Limits

There is no dedicated canvas overlay for trust boundaries. Secret stores, key management systems, and standalone firewalls are not separate node kinds. Learners document those controls in notes and existing component types. The review reads diagram metadata. It cannot prove runtime configuration.
