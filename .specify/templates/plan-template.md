# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]
**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

[Extract from feature spec: primary requirement + technical approach from research]

## Technical Context

**Language/Version**: TypeScript
**Primary Dependencies**: NestJS (backend), Angular (frontend), Prisma (ORM), Nx (monorepo)
**Storage**: PostgreSQL (inferred from Prisma)
**Testing**: Jest (unit), Cypress (e2e)
**Target Platform**: Web
**Project Type**: Monorepo (web application)
**Performance Goals**: [domain-specific, e.g., <200ms p95 API response, <3s initial load]
**Constraints**: [domain-specific]
**Scale/Scope**: [domain-specific]

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

- **Monorepo Architecture**: Does the proposed change respect the `apps` and `libs` structure?
- **Framework-Specific Structure**: Does the backend code follow NestJS conventions? Does the frontend code follow Angular conventions?
- **Prisma for Database**: Are all database interactions handled through Prisma services? Are schema changes accompanied by migrations?
- **Observable-Based State Management**: Does the client-side state management use the observable store?
- **Consistent Code Style**: Has the code been formatted with Prettier and passed ESLint checks?
- **Reusable Libraries**: Is shared functionality placed in `libs/common` or `libs/ui`?
- **Modern and Consistent UI**: Does the UI follow the style of the existing app pages and adhere to Material Design principles?
- **Modern and Consistent UI**: Does the UI follow the style of the existing app pages and adhere to Material Design principles?

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
apps/
├── api/                  # NestJS backend
│   └── src/
│       ├── app/
│       └── main.ts
└── client/               # Angular frontend
    └── src/
        ├── app/
        ├── main.ts
        └── environments/

libs/
â”œâ”€â”€ common/ # Reusable shared code
│   └── src/
└── ui/
    └── src/

tests/
â”œâ”€â”€ common/ # Tests for the common library
│   └── e2e/
│   └── unit/
```

**Structure Decision**: [Document the selected structure and reference the real directories captured above]

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation                | Why Needed         | Simpler Alternative Rejected Because |
| ------------------------ | ------------------ | ------------------------------------ |
| [e.g., Direct DB access] | [specific problem] | [why Prisma is insufficient]         |
