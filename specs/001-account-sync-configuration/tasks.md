# Tasks: Account Sync Configuration

**Input**: Design documents from `/specs/001-account-sync-configuration/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are included as per the project's standard procedures.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `apps/api/src/`
- **Frontend**: `apps/client/src/`
- **Shared Libraries**: `libs/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure for the account sync feature.

- [x] T001 [P] Create a Prisma middleware for transparent encryption/decryption of the `configuration` field in `libs/common/src/lib/prisma/prisma-encryption.middleware.ts`.
- [x] T002 [P] Configure the Bull queue for background sync jobs in `apps/api/src/app/app.module.ts`.
- [x] T003 [P] Create the `SyncProvider` interface in `libs/common/src/lib/interfaces/sync-provider.interface.ts`.
- [x] T004 Create the `SyncProviderManager` service in `apps/api/src/app/sync/sync-provider.manager.ts`.
- [x] T005 Implement the `@SyncProvider()` decorator and scanner logic in `apps/api/src/app/sync/sync-provider.decorator.ts`.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented.

- [x] T006 Add the `AccountSync` model to `prisma/schema.prisma` and create a new migration.
- [x] T007 Run the Prisma migration to apply the database schema changes.
- [x] T008 Create the `AccountSync` entity in `libs/common/src/lib/entities/account-sync.entity.ts`.

**Checkpoint**: Foundation ready - user story implementation can now begin.

---

## Phase 3: User Story 4 - Use the Sample Provider (Priority: P1)

**Goal**: Implement the sample sync provider for testing and demonstration.
**Independent Test**: A developer can configure the sample provider, trigger a sync, and see random activities created.

### Implementation for User Story 4

- [x] T009 [US4] Implement the `SampleSyncProvider` in `apps/api/src/app/sync/providers/sample.sync-provider.ts`.
- [x] T010 [US4] The `SampleSyncProvider` should implement the `SyncProvider` interface and use the `@SyncProvider()` decorator.
- [x] T011 [US4] The `SampleSyncProvider` should accept an 'accountName' parameter.
- [x] T012 [US4] The sync logic in `SampleSyncProvider` should create random activities for the specified account.

---

## Phase 4: User Story 2 - Add a New Account Sync (Priority: P1)

**Goal**: Allow users to add a new account sync.
**Independent Test**: The user can successfully add a new account sync and see it in their list.

### Implementation for User Story 2

- [x] T013 [P] [US2] Create `CreateAccountSyncDto` and `UpdateAccountSyncDto` in `libs/common/src/lib/dtos/account-sync.dto.ts`.
- [x] T014 [P] [US2] Create the `AccountSyncService` in `apps/api/src/app/account-sync/account-sync.service.ts` with a `create` method.
- [x] T015 [US2] Create the `AccountSyncController` in `apps/api/src/app/account-sync/account-sync.controller.ts` with a POST endpoint for `/api/account-syncs`.
- [x] T016 [P] [US2] Create a new `account-sync` state management slice in `apps/client/src/app/state/account-sync`.
- [x] T017 [P] [US2] Create a new `AddAccountSync` component in `apps/client/src/app/account-sync/components/add-account-sync/add-account-sync.component.ts`.
- [x] T018 [US2] The `AddAccountSync` component should fetch available providers from `/api/sync/providers`.
- [x] T019 [US2] The `AddAccountSync` component should dynamically render a form based on the selected provider's parameters.
- [x] T020 [US2] Submitting the form should call the `create` method in the `AccountSyncService` and update the state.

---

## Phase 5: User Story 1 - View and Manage Sync Configurations (Priority: P1)

**Goal**: Allow users to see and manage their list of configured account syncs.
**Independent Test**: The user can navigate to the account sync page and see a list of their configured syncs.

### Implementation for User Story 1

- [x] T021 [P] [US1] Add `findAll`, `update`, and `delete` methods to `AccountSyncService` in `apps/api/src/app/account-sync/account-sync.service.ts`.
- [x] T022 [US1] Add GET, PUT, and DELETE endpoints to `AccountSyncController` in `apps/api/src/app/account-sync/account-sync.controller.ts`.
- [x] T023 [P] [US1] Create an `AccountSyncListComponent` in `apps/client/src/app/account-sync/components/account-sync-list/account-sync-list.component.ts`.
- [x] T024 [US1] The `AccountSyncListComponent` should display the list of account syncs from the state.
- [x] T025 [US1] The component should allow users to update or delete an account sync.
- [x] T026 [US1] Create the main `AccountSync` page component in `apps/client/src/app/account-sync/account-sync.component.ts` to host the list and add components.
- [x] T027 [US1] Add routing for the `AccountSync` page in `apps/client/src/app/app-routing.module.ts`.

---

## Phase 6: User Story 3 - Manual Sync (Priority: P2)

**Goal**: Allow users to trigger a manual sync for a specific account.
**Independent Test**: The user can click a "Sync Now" button and the system will attempt to sync the account.

### Implementation for User Story 3

- [x] T028 [US3] Add a `syncNow` method to `AccountSyncService` that adds a job to the Bull queue.
- [x] T029 [US3] Add a POST endpoint `/api/account-syncs/{id}/sync` to `AccountSyncController`.
- [x] T030 [US3] Create a Bull job processor `SyncProcessor` in `apps/api/src/app/sync/sync.processor.ts` to handle the sync jobs.
- [x] T031 [P] [US3] Add a "Sync Now" button to the `AccountSyncListComponent` in `apps/client/src/app/account-sync/components/account-sync-list/account-sync-list.component.ts`.
- [x] T032 [US3] The "Sync Now" button should call the manual sync endpoint.
- [x] T033 [US3] Display a visual indicator for syncs that are in progress.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories.

- [x] T034 [P] Add Jest unit tests for `AccountSyncService`.
- [x] T035 [P] Add Jest unit tests for `SyncProviderManager`.
- [x] T036 [P] Add Cypress e2e tests for the account sync user flows.
- [x] T037 Code cleanup and refactoring across the new modules.
- [x] T038 Documentation updates for the new sync provider system.

---

## Dependencies & Execution Order

1.  **Phase 1 & 2 (Setup & Foundational)** must be completed first.
2.  **Phase 3 (US4)** can start after Phase 2. It is a prerequisite for testing the whole system.
3.  **Phase 4 (US2)** can start after Phase 2.
4.  **Phase 5 (US1)** can start after Phase 4.
5.  **Phase 6 (US3)** can start after Phase 5.
6.  **Phase 7 (Polish)** can be done last.

## Parallel Execution Examples

- **Story US2**:
  - T013 (DTOs) and T016 (State) can be done in parallel.
  - T014 (Backend Service) and T017 (Frontend Component) can be worked on in parallel by different developers (backend/frontend).
- **Story US1**:
  - T021 (Backend Service) and T023 (Frontend Component) can be done in parallel.

## Implementation Strategy

The implementation will follow an MVP-first approach. The initial focus will be on completing the P1 user stories (US1, US2, US4) to deliver a functional core feature. US3 (P2) will be implemented next. The feature will be delivered incrementally, with each user story representing a testable and potentially shippable increment.
