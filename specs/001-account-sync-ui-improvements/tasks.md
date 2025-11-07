# Tasks: Improve Account Sync UI

**Input**: Design documents from `/specs/001-account-sync-ui-improvements/`
**Prerequisites**: plan.md (required), spec.md (required for user stories)

**Tests**: Tests are not explicitly requested in the spec.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Frontend**: `apps/client/src/`

## Phase 1: Setup

**Purpose**: Identify the components to be modified.

- [x] T001 [P] Identify all Angular components related to account sync in `apps/client/src/app/pages/account-sync/`.

---

## Phase 2: Foundational

**Purpose**: No foundational tasks are required for this feature.

---

## Phase 3: User Story 1 - Consistent Synced Accounts List (Priority: P1) 🎯 MVP

**Goal**: The account sync list should be visually consistent with other list pages in the application.

**Independent Test**: Navigate to the account sync page and visually compare the list with other tables in the application.

### Implementation for User Story 1

- [x] T002 [US1] Refactor `apps/client/src/app/pages/account-sync/components/account-sync-list/account-sync-list.component.html` to align with the styling of other list pages.
- [x] T003 [US1] Refactor `apps/client/src/app/pages/account-sync/components/account-sync-list/account-sync-list.component.scss` to use existing CSS classes for consistent styling.

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently.

---

## Phase 4: User Story 2 - Consistent Account Sync Form (Priority: P1)

**Goal**: The account sync form should be visually consistent with other forms in the application.

**Independent Test**: Navigate to the create account sync page and visually compare the form with other forms in the application.

### Implementation for User Story 2

- [x] T004 [US2] Refactor `apps/client/src/app/pages/account-sync/components/add-account-sync/add-account-sync.component.html` to align with the styling of other forms.
- [x] T005 [US2] Refactor `apps/client/src/app/pages/account-sync/components/add-account-sync/add-account-sync.component.scss` to use existing CSS classes for consistent styling.

**Checkpoint**: At this point, User Story 2 should be fully functional and testable independently.

---

## Phase 5: User Story 3 - Dynamic Provider-Specific Form (Priority: P1)

**Goal**: The form should dynamically update to show only the fields relevant to the selected provider.

**Independent Test**: Create a new account sync and select different providers to see the form update.

### Implementation for User Story 3

- [x] T006 [US3] Implement logic in `apps/client/src/app/pages/account-sync/components/add-account-sync/add-account-sync.component.ts` to dynamically render form fields based on the selected provider.
- [x] T007 [US3] Update `apps/client/src/app/pages/account-sync/components/add-account-sync/add-account-sync.component.html` to include a container for the dynamically rendered form fields.

**Checkpoint**: At this point, User Story 3 should be fully functional and testable independently.

---

## Phase 6: User Story 4 - Create Synced Account (Priority: P2)

**Goal**: The user should be able to submit the form and create a new synced account.

**Independent Test**: Create a new account sync and verify that it appears in the list.

### Implementation for User Story 4

- [x] T008 [US4] Ensure the form submission logic in `apps/client/src/app/pages/account-sync/components/add-account-sync/add-account-sync.component.ts` correctly gathers and sends the provider-specific parameters to the backend.

**Checkpoint**: At this point, User Story 4 should be fully functional and testable independently.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories.

- [x] T009 Review all UI changes for consistency and adherence to the spec.
- [x] T010 Implement error handling for the account sync creation process in `apps/client/src/app/pages/account-sync/components/add-account-sync/add-account-sync.component.ts`.

---

## Dependencies & Execution Order

- User Stories 1 and 2 can be implemented in parallel.
- User Story 3 depends on User Story 2.
- User Story 4 depends on User Story 3.

---

## Implementation Strategy

The implementation will be done in phases, following the user story priorities. The MVP will consist of User Story 1 and 2. Each user story will be implemented and tested independently.

---

## Notes

- The file `apps/client/src/app/pages/account-sync/components/account-sync-list/account-sync-list.component.ts` is the component for the list view.
- The file `apps/client/src/app/pages/account-sync/components/add-account-sync/add-account-sync.component.ts` is the component for the create/edit view.
