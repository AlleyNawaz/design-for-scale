# 67 Test and Build Verification Log (Step 23)

All checks ran cleanly on 2026-12-26:
- `npm run validate:lessons`: **135 / 160** published (`25` `not_started`), `128 / 135` code verified, `149` diagrams, `135` exercises, `272` quiz items, **0 errors**
- `npm run validate:qbank`: **231** total (`42` with code, `2` with Mermaid), `51 beg / 106 int / 49 adv / 25 exp`, **19** subjects, **0 errors**
- `npm run typecheck`: **0 errors**
- `npm run lint`: **0 errors, 0 warnings**
- `npm run test:examples`: **116 / 116** passed (**0 fail**) across **208** non-test example modules
- `npm test`: **45 / 45** Vitest files, **172 / 172** tests passed (`9.72 s`)
- `npm run build`: clean in **3.29 s** (`career-prep-data` `71.17 kB`, `career-prep-view` `29.40 kB`, `index` `447.80 kB`)
