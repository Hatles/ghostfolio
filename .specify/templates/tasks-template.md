---
description: 'Task list template for feature implementation'
---

# Tasks: [FEATURE NAME]

**Input**: Design documents from `/specs/[###-feature-name]/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: The examples below include test tasks. Tests are REQUIRED by the constitution.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `apps/api/src/`
- **Frontend**: `apps/client/src/`
- **Shared Libraries**: `libs/`

<!--
  ============================================================================
  IMPORTANT: The tasks below are SAMPLE TASKS for illustration purposes only.

  The /speckit.tasks command MUST replace these with actual tasks based on:
  - User stories from spec.md (with their priorities P1, P2, P3...)
  - Feature requirements from plan.md
  - Entities from data-model.md
  - Endpoints from contracts/

  Tasks MUST be organized by user story so each story can be:
  - Implemented independently
  - Tested independently
  - Delivered as an MVP increment

  DO NOT keep these sample tasks in the generated tasks.md file.
  ============================================================================
-->

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Update existing Nx libraries in `libs/common` or `libs/ui` for the feature
- [ ] T002 [P] Configure new modules in `apps/api` and `apps/client`
- [ ] T003 [P] Add new dependencies to `package.json`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

Examples of foundational tasks (adjust based on your project):

- [ ] T004 Update `prisma/schema.prisma` and run migrations
- [ ] T005 [P] Implement authentication/authorization updates in `apps/api`
- [ ] T006 [P] Setup new API routes in `apps/api`
- [ ] T007 Create base data models in the `libs/common` library
- [ ] T008 Update error handling and logging infrastructure

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - [Title] (Priority: P1) 🎯 MVP

**Goal**: [Brief description of what this story delivers]

**Independent Test**: [How to verify this story works on its own]

### Tests for User Story 1 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T010 [P] [US1] Jest unit test for [service] in `libs/[lib]/src/lib/[service].spec.ts`
- [ ] T011 [P] [US1] Cypress e2e test for [user journey] in `apps/client-e2e/src/integration/[feature].spec.ts`

### Implementation for User Story 1

- [ ] T012 [P] [US1] Create [DTO] in `libs/common/src/lib/dtos/[dto].ts`
- [ ] T013 [P] [US1] Create [Component] in `libs/ui/src/lib/components/[component].component.ts`
- [ ] T014 [US1] Implement [Service] in `apps/api/src/app/[feature]/[service].service.ts`
- [ ] T015 [US1] Implement [Controller] in `apps/api/src/app/[feature]/[controller].controller.ts`
- [ ] T016 [US1] Implement [Component] in `apps/client/src/app/[feature]/[component].component.ts`
- [ ] T017 [US1] Add validation and error handling

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

[Add more user story phases as needed, following the same pattern]

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] TXXX [P] Documentation updates
- [ ] TXXX Code cleanup and refactoring
- [ ] TXXX Performance optimization across all stories
- [ ] TXXX [P] Additional unit tests
- [ ] TXXX Security hardening

---

## Dependencies & Execution Order

[...]

---

## Implementation Strategy

[...]

---

## Notes

[...]
