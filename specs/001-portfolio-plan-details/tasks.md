# Tasks: Portfolio Plan Details Management

**Feature**: Portfolio Plan Details Management
**Branch**: `001-portfolio-plan-details`

This file outlines the implementation tasks for the Portfolio Plan Details Management feature, generated from the feature specification.

**Note**: The backend API and data services for this feature are already implemented and available in `apps/client/src/app/services/data/plan/`. All tasks below are for the client-side implementation. Use returned types from those services in components.

## Phase 1: Setup

- [x] T001 Create Angular module for the plan page in `apps/client/src/app/pages/portfolio/plan/plan.module.ts`

## Phase 2: User Story 1 - View and Select a Plan (P1)

**Goal**: As a user, I want to be able to select an existing investment plan from a dropdown on the "Plan" page, so that I can view its details.
**Test Criteria**: Can be tested by navigating to the "Plan" page and selecting a plan from the dropdown. The holdings and planned orders for the selected plan should be displayed.

- [x] T002 [US1] Implement UI for plan selection dropdown in `apps/client/src/app/pages/portfolio/plan/plan.component.html`
- [x] T003 [US1] Implement component logic for plan selection in `apps/client/src/app/pages/portfolio/plan/plan.component.ts`, using the existing data service.
- [x] T004 [US1] Implement UI for displaying holdings in a table in `apps/client/src/app/pages/portfolio/plan/plan.component.html`
- [x] T005 [US1] Implement UI for displaying planned orders in a table in `apps/client/src/app/pages/portfolio/plan/plan.component.html`
- [x] T006 [US1] Connect UI to data services to fetch and display plan data in `apps/client/src/app/pages/portfolio/plan/plan.component.ts`

## Phase 3: User Story 3 - Manage Planned Orders (P1)

**Goal**: As a user, I want to be able to create, edit, and delete planned orders for a selected plan, so that I can manage my investment strategy.
**Test Criteria**: Can be tested by creating, editing, and deleting a planned order and verifying the changes in the planned orders table and the projection chart.

- [x] T007 [US3] Implement "Add Planned Order" button in `apps/client/src/app/pages/portfolio/plan/plan.component.html`
- [x] T008 [US3] Create new dialog component for additional planned order properties in `apps/client/src/app/pages/portfolio/plan/planned-order-details-dialog/planned-order-details-dialog.component.ts`
- [x] T009 [US3] Implement the UI for the new dialog to capture `endDate` and `frequency` in `apps/client/src/app/pages/portfolio/plan/planned-order-details-dialog/planned-order-details-dialog.component.html`
- [x] T010 [US3] In `apps/client/src/app/pages/portfolio/plan/plan.component.ts`, implement the logic to open `CreateOrUpdateActivityDialogComponent` and then `planned-order-details-dialog` to gather all required data for a new planned order.
- [x] T011 [US3] Implement "Edit" button for planned orders in `apps/client/src/app/pages/portfolio/plan/plan.component.html`
- [x] T012 [US3] In `apps/client/src/app/pages/portfolio/plan/plan.component.ts`, implement the logic for editing a planned order, reusing the dialogs and connecting to the data service.
- [x] T013 [US3] Implement "Delete" button and confirmation for planned orders in `apps/client/src/app/pages/portfolio/plan/plan.component.html`
- [x] T014 [US3] Implement component logic for deleting a planned order in `apps/client/src/app/pages/portfolio/plan/plan.component.ts`, using the existing data service.

## Phase 4: User Story 4 - View Updated Projection Chart (P1)

**Goal**: As a user, I want the projection chart to update automatically whenever I add, edit, or delete a planned order, so that I can immediately see the impact of my changes on my portfolio's future value.
**Test Criteria**: Can be tested by modifying a planned order and observing the projection chart for changes.

- [x] T015 [US4] Integrate projection chart component in `apps/client/src/app/pages/portfolio/plan/plan.component.html`
- [x] T016 [US4] Update chart data when planned orders change in `apps/client/src/app/pages/portfolio/plan/plan.component.ts` by subscribing to the data service.

## Phase 5: User Story 2 - Create a New Plan (P2)

**Goal**: As a user, I want to be able to create a new investment plan, so that I can start planning my future investments.
**Test Criteria**: Can be tested by clicking the "Create New Plan" button and entering a name for the new plan.

- [x] T017 [US2] Implement "Create New Plan" button and dialog/form in `apps/client/src/app/pages/portfolio/plan/plan.component.html`
- [x] T018 [US2] Implement component logic for creating a new plan in `apps/client/src/app/pages/portfolio/plan/plan.component.ts`, using the existing data service.
- [x] T019 [US2] Update UI to select the new plan after creation in `apps/client/src/app/pages/portfolio/plan/plan.component.ts`

## Final Phase: Polish & Cross-cutting Concerns

- [x] T020 Implement skeleton loaders for tables and chart in `apps/client/src/app/pages/portfolio/plan/plan.component.html`
- [x] T021 Implement error handling for data service calls and chart loading in `apps/client/src/app/pages/portfolio/plan/plan.component.ts`
- [x] T022 UI refinement and styling in `apps/client/src/app/pages/portfolio/plan/plan.component.scss`

## Dependencies

- User Story 1 is a prerequisite for all other user stories.
- User Story 3 and 4 can be developed in parallel after User Story 1 is complete.
- User Story 2 can be developed independently of User Stories 3 and 4.

## Implementation Strategy

The implementation will follow an MVP-first approach, focusing on delivering User Story 1 first to provide core value. Subsequent user stories will be implemented incrementally.
