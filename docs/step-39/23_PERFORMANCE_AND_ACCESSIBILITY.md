# 23 Performance and Accessibility

The SRE operations view is lazy-loaded. The production build emitted `sre-ops-view` at 85.63 kB, gzip 25.44 kB. The main `index` chunk is 724.78 kB, gzip 215.96 kB.

Telemetry datasets are small and deterministic. Charts are CSS bars, not a charting library.

Accessibility work that exists:

- Section tabs use `role="tab"` and `aria-selected`
- Form controls have labels
- Health badges use text, not color alone
- Empty log results have a text state
- Layout stacks on smaller screens

Mobile navigation still has seven slots and no dedicated SRE icon. Learners reach SRE from desktop navigation, search, or Curriculum.

Live responsive screenshot QA was not run.
