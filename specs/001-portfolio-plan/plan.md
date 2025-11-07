# Implementation Plan: Portfolio Plan Simulation

**Branch**: `001-portfolio-plan` | **Date**: 2025-11-04 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-portfolio-plan/spec.md`

## Summary

The user wants to add a "plan" page to the "portfolio" page. This plan allows users to create simulations of their portfolio's future by defining provisional performance for holdings and creating recurring activities. The projection will be displayed on a chart.

## Technical Context

**Language/Version**: TypeScript
**Primary Dependencies**: NestJS (backend), Angular (frontend), Prisma (ORM), Nx (monorepo), Chart.js (charting)
**Storage**: PostgreSQL (inferred from Prisma)
**Testing**: Jest (unit), Cypress (e2e)
**Target Platform**: Web
**Project Type**: Monorepo (web application)
**Performance Goals**: Projection calculation for a 5-year plan with 10 activities in under 5 seconds.
**Constraints**: The projection calculation should be performed on the backend to avoid client-side performance issues.
**Scale/Scope**: The feature should be usable by at least 20% of active users.

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

- **Monorepo Architecture**: Yes, the proposed changes will be structured within the `apps` and `libs` directories.
- **Framework-Specific Structure**: Yes, the backend will use NestJS and the frontend will use Angular.
- **Prisma for Database**: Yes, all database interactions will be handled through Prisma, and schema changes will be done via migrations.
- **Observable-Based State Management**: Yes, client-side state will be managed using an observable store.
- **Consistent Code Style**: Yes, Prettier and ESLint will be used.
- **Reusable Libraries**: Yes, the projection logic is a candidate for a reusable library.
- **Modern and Consistent UI**: Yes, the UI will follow the existing style.

## Project Structure

### Documentation (this feature)

```text
specs/001-portfolio-plan/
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
│       │   └── plan/     # New module for this feature
│       └── main.ts
└── client/               # Angular frontend
    └── src/
        ├── app/
        │   └── plan/     # New module for this feature
        ├── main.ts
        └── environments/

libs/
├── projection/           # New reusable library for projection logic
│   └── src/
└── ui/
    └── src/

tests/
├── projection/           # Tests for the new library
│   └── e2e/
│   └── unit/
```

**Structure Decision**: A new `plan` module will be created in both the `api` and `client` apps. A new `projection` library will be created to encapsulate the projection calculation logic. New tests will be added for the `projection` library.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
| --------- | ---------- | ------------------------------------ |
|           |            |                                      |
