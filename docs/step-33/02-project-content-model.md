# 02 Project Content Model

- Date: 2026-12-26
- File: `src/domain/studio-project.ts`

Each `StudioProject` records:

- `id` matching `stu-[a-z0-9-]+`
- title, short description, category, project type, difficulty, estimated hours
- learning objectives, prerequisites, required skills, technologies
- problem, why it matters, educational shortcuts
- functional requirements, non-functional requirements, constraints, acceptance criteria
- architecture overview, alternatives, data flow, API, data design, failure boundaries, security, scaling, trade-offs
- implementation phases with objectives, instructions, expected output, files, validation, mistakes, and completion criteria
- starter path and commands
- validation items, quality checklist, extensions, rubric, report prompts
- related published lesson IDs, published case IDs, and exercise IDs
- publication status

Publication values used here are `draft` and `published`. Public UI and search read published records only.

Validation lives in `validateStudioProjects()`. `npm run validate:studio` runs that check plus starter smoke tests.
