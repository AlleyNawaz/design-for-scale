# 10 Project Validation

- Date: 2026-12-26

Each project lists validation commands and what each command proves.

CI and `npm run validate:studio` verify:

- studio metadata
- starter file presence
- starter smoke tests

Learner acceptance tests are local. The reader lets a learner check an acceptance box after running the command. That checkbox is a self-report. The platform does not inspect the learner machine.

Completion stays blocked until every phase and every acceptance ID is checked.
