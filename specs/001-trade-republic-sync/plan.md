# Implementation Plan: Account Sync Provider for Trade Republic

**Branch**: `001-trade-republic-sync` | **Date**: 2025-11-02 | **Spec**: [./spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-trade-republic-sync/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

This feature introduces a new account synchronization provider for Trade Republic, integrated into the existing account sync API. No new database entities will be added; the existing `AccountSync` entity will be extended to store Trade Republic specific configuration. Users will be able to add their Trade Republic accounts, identified by their phone number, with a mandatory "Never" sync frequency. Manual synchronization will extend the existing `/account-syncs/{id}/sync` endpoint to accept the user's PIN (as a manual parameter) and other dynamic manual parameters in a single modal. The `SyncProviderParameter` interface will be updated to accept a "manual" option. These manual parameters will not be stored in the system but passed directly to the Trade Republic API. The system will ensure secure transmission of sensitive data, provide specific error messages for invalid manual parameters, and allow manual retries for API unavailability.

## Technical Context

**Language/Version**: TypeScript
**Primary Dependencies**: NestJS (backend), Angular (frontend), Prisma (ORM), Nx (monorepo)
**Storage**: PostgreSQL (inferred from Prisma)
**Testing**: Jest (unit), Cypress (e2e)
**Target Platform**: Web
**Project Type**: Monorepo (web application)
**Performance Goals**: The system successfully synchronizes the user's Trade Republic account data within 2 minutes of a successful manual sync.
**Constraints**: Sync frequency for Trade Republic accounts MUST be "Never" and read-only. PIN and manual parameters are not stored in the system.
**Scale/Scope**: Initial implementation for a single new provider (Trade Republic).

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

- **Monorepo Architecture**: ✅ The proposed change respects the `apps` and `libs` structure, with changes in `apps/api` and `apps/client`. No new library will be created.
- **Framework-Specific Structure**: ✅ The backend code will follow NestJS conventions (new module) and the frontend code will follow Angular conventions (new components).
- **Prisma for Database**: ✅ All database interactions will be handled through Prisma services, and any schema changes will be accompanied by migrations.
- **Observable-Based State Management**: ✅ Client-side state management will use observables.
- **Consistent Code Style**: ✅ Code style will be enforced by Prettier and ESLint during implementation.
- **Reusable Libraries**: ✅ Shared functionality for Trade Republic integration will be implemented directly within `apps/api/src/app/sync/providers/` and existing `libs` will be utilized where appropriate.
- **Modern and Consistent UI**: ✅ The UI will follow the style of the existing app pages and adhere to Material Design principles.

## Project Structure

### Documentation (this feature)

```text
specs/001-trade-republic-sync/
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
│       │   └── sync/
│       │       └── providers/ # Trade Republic provider will be implemented here
│       └── main.ts
└── client/               # Angular frontend
    └── src/
        ├── app/
        ├── main.ts
        └── environments/

libs/
└── ui/
    └── src/

tests/
# No new dedicated test directory for a library, tests will be part of api tests
```

**Structure Decision**: The feature will involve modifications to the `apps/api` for the new provider logic, specifically adding the Trade Republic provider directly under `apps/api/src/app/sync/providers/`, and `apps/client` for the UI components (forms, modals). Existing `libs` will be utilized where appropriate, but no new library will be created for Trade Republic-specific integration. Corresponding tests will be integrated into the existing `api` test suite.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation                | Why Needed         | Simpler Alternative Rejected Because |
| ------------------------ | ------------------ | ------------------------------------ |
| [e.g., Direct DB access] | [specific problem] | [why Prisma is insufficient]         |
