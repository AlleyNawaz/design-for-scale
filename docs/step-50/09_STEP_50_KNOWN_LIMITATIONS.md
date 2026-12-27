# Step 50 Known Limitations

## Curriculum

- The twelve modules are Hardware route lessons. They are not new LessonV2 records.
- Published lessons remain 135 of 160. CRS-37 and CRS-38 stay unpublished.
- Module text is detailed enough to teach the topic, and it is still shorter than a full textbook chapter.

## Simulators

- Laboratories are bounded teaching models.
- The CPU laboratory steps the documented default `dfs-cpu-v1` program. It is not an ARM or x86 emulator.
- The pipeline laboratory uses one deterministic teaching program.
- The cache laboratory models reads. Write-through and write-back are taught in the lesson text.
- The coherence laboratory models one shared line. It does not model weak reordering.
- Hierarchy latencies are educational assumptions.
- Performance results are formulas.
- The I/O laboratory does not talk to a disk or NIC.
- The GPU laboratory is not a real GPU.
- HDL examples are illustrative. No synthesis or FPGA deployment was performed.
- The older `convertInt8` helper still clamps. The hardware workbench wraps.

## Content counts

- Forty new Question Bank items were added. Two hundred fifty new items were not added, because that count would have required filler or near-duplicates under the live quality gates.
- Studio briefs share one hardware template.
- All fourteen hardware cases are hypothetical.

## Platform

- Hardware progress stays in `dfs-hardware-engineering-v1` and is not account-synced.
- Mobile navigation still has seven slots. Hardware is reached through Learn, search, Curriculum, or desktop navigation.
- Live browser QA was not run.
- The work is local and was not pushed or deployed.

## Out of scope by design

- Real machine-code execution
- Host eval of learner programs
- Measured benchmarks from the learner machine
- A second notes, assessment, dashboard, or architecture-editor system
- Step 51
