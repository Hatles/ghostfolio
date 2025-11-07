# Tasks: Portfolio Plan Simulation

This document outlines the tasks required to implement the Portfolio Plan Simulation feature.

## Phase 1: Setup

- [x] T001 Create `plan` module in `apps/api/src/app`
- [x] T002 Create `plan` module in `apps/client/src/app`
- [x] T003 Create `projection` library in `libs`

## Phase 2: Foundational

- [x] T004 [P] Define `Plan`, `Milestone`, `PlannedOrder`, and `HoldingPerformance` models in `prisma/schema.prisma`
- [x] T005 [P] Generate Prisma migration for the new models
- [x] T006 Apply the Prisma migration to the development database

## Phase 3: User Story 1 - Create and View a Plan

**Goal**: As a user, I want to create a new investment plan with a name and a start date so that I can start building a simulation of my portfolio's future.

**Independent Test**: A user can create a plan, and it appears in a list of plans. This can be tested independently of any projection logic.

- [x] T007 [US1] [P] Create `CreatePlanDto` and `UpdatePlanDto` in `apps/api/src/app/plan`
- [x] T008 [US1] Implement `PlanService` in `apps/api/src/app/plan` with methods for creating, reading, updating, and deleting plans.
- [x] T009 [US1] Implement `PlanController` in `apps/api/src/app/plan` with endpoints for plan CRUD operations.
- [x] T010 [US1] [P] Create a `PlanPageComponent` in `apps/client/src/app/plan` to serve as the main container for the feature.
- [x] T011 [US1] [P] Create a `PlanListComponent` in `apps/client/src/app/plan` to display a list of plans.
- [x] T012 [US1] [P] Create a `PlanFormComponent` in `apps/client/src/app/plan` with a form to create and edit plans.
- [x] T013 [US1] [P] Create a `PlanService` in `apps/client/src/app/plan` to handle API requests for plans.
- [x] T014 [US1] Add routing for the plan page in `apps/client/src/app/app-routing.module.ts`.
- [x] T015 [US1] Integrate the `PlanListComponent` and `PlanFormComponent` into the `PlanPageComponent`.

## Phase 4: User Story 2 - Define Holding Performance

**Goal**: As a user, I want to see my holdings at the start date of my plan and define a provisional performance for each holding.

**Independent Test**: A user can select a plan and see the holdings for that plan's start date. They can then enter a performance value for each holding.

- [x] T016 [US2] [P] Implement a method in `PlanService` (API) to get portfolio holdings at a specific date.
- [x] T017 [US2] Implement an endpoint in `PlanController` (API) to get holdings for a plan.
- [x] T018 [US2] [P] Implement a method in `PlanService` (API) to save provisional performance for a holding.
- [x] T019 [US2] Implement an endpoint in `PlanController` (API) to save provisional performance.
- [x] T020 [US2] [P] Create a `HoldingListComponent` in `apps/client/src/app/plan` to display the list of holdings for a selected plan.
- [x] T021 [US2] [P] Create a `HoldingPerformanceService` in `apps/client/src/app/plan` to handle API requests for holding performance.
- [x] T022 [US2] In the `HoldingListComponent`, allow users to input and save provisional performance for each holding.

## Phase 5: User Story 3 - Manage Plan Activities and Projections

**Goal**: As a user, I want to create recurring activities for my plan and see the day-by-day projection of my portfolio's value on a chart.

**Independent Test**: A user can add an activity to a plan and see the chart update with the projected values.

- [x] T023 [US3] [P] Implement CRUD operations for `PlannedOrder` in `PlanService` and `PlanController` (API).
- [x] T024 [US3] [P] Implement CRUD operations for `Milestone` in `PlanService` and `PlanController` (API).
- [x] T025 [US3] Implement the projection calculation logic in the `libs/projection` library.
- [x] T026 [US3] Implement a method in `PlanService` (API) to trigger the projection calculation.
- [x] T027 [US3] Implement an endpoint in `PlanController` (API) to get the projection data.
- [x] T028 [US3] [P] Create a `PlannedOrderListComponent` and `PlannedOrderFormComponent` in `apps/client/src/app/plan`.
- [x] T029 [US3] [P] Create a `MilestoneListComponent` and `MilestoneFormComponent` in `apps/client/src/app/plan`.
- [x] T030 [US3] [P] Create a `PlannedOrderService` and `MilestoneService` in `apps/client/src/app/plan`.
- [x] T031 [US3] In the `PlanPageComponent`, integrate the `PlannedOrder` and `Milestone` components.
- [x] T032 [US3] In the `PlanPageComponent`, use `ng2-charts` to display the projection chart.
- [x] T033 [US3] Connect the chart to the backend endpoint to display the projection data.

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T034 [P] Add comprehensive error handling to the backend and frontend.
- [ ] T035 [P] Implement loading indicators for asynchronous operations.
- [ ] T036 [P] Write unit tests for the `PlanService` and `ProjectionService`.
- [ ] T037 [P] Write e2e tests for the main user flows.
- [ ] T038 Review and refine the UI for the `plan` page.

## Dependencies

- User Story 2 depends on User Story 1.
- User Story 3 depends on User Story 2.

## Parallel Execution

- Within each user story phase, tasks marked with `[P]` can be executed in parallel.
- For example, in Phase 3, the frontend and backend tasks can be worked on simultaneously.

## Implementation Strategy

The implementation will follow an MVP-first approach. The initial focus will be on delivering User Story 1, which provides the core functionality of creating and viewing plans. Subsequent user stories will be implemented incrementally, adding more features and complexity. This approach allows for early feedback and reduces risk.
