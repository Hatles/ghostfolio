# Feature Specification: Portfolio Plan Simulation

**Feature Branch**: `001-portfolio-plan`
**Created**: 2025-11-04
**Status**: Draft
**Input**: User description: "i would like to add a new page "plan" into the page "portfolio", in this page user could create multiple plans, a plan has a name and a start date. The aim of a plan is to let the user see a simulation of the future of his portfolio, user can create milestons with a name, a date and an icon. user will see a list off its holdings (at the date of plan start date) and for each holding he can define a previsional performance, by defining manually the value or clicking on a button to calculate the average of last years performance. user will have the possibility to create plan activities, a plan activity has the same structure as the activities in the activities page, but the user can configure a start and an end, and a frequency. With those activities configured, the app can do a projection of the configured plan, day by day, by calculating each day the evolution. user will see the projection on charts"

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Create and View a Plan (Priority: P1)

As a user, I want to create a new investment plan with a name and a start date so that I can start building a simulation of my portfolio's future.

**Why this priority**: This is the foundational step for the entire feature. Without a plan, no other actions can be taken.

**Independent Test**: A user can create a plan, and it appears in a list of plans. This can be tested independently of any projection logic.

**Acceptance Scenarios**:

1. **Given** I am on the new "Plan" page within my portfolio, **When** I click "Create Plan", **Then** I should see a form to enter a plan name and a start date.
2. **Given** I have filled out the plan name and start date, **When** I click "Save", **Then** the new plan should appear in my list of plans.

---

### User Story 2 - Define Holding Performance (Priority: P2)

As a user, I want to see my holdings at the start date of my plan and define a provisional performance for each holding.

**Why this priority**: This is essential for the projection calculation.

**Independent Test**: A user can select a plan and see the holdings for that plan's start date. They can then enter a performance value for each holding.

**Acceptance Scenarios**:

1. **Given** I have created a plan, **When** I select it, **Then** I should see a list of my portfolio holdings as of the plan's start date.
2. **Given** I am viewing the holdings for a plan, **When** I enter a value in the "Provisional Performance" field for a holding, **Then** the value should be saved.
3. **Given** I am viewing the holdings for a plan, **When** I click the "Calculate Average" button for a holding, **Then** the system should calculate the average performance based on a user-configurable number of past years and populate the "Provisional Performance" field.

---

### User Story 3 - Manage Plan Activities and Projections (Priority: P3)

As a user, I want to create recurring activities for my plan and see the day-by-day projection of my portfolio's value on a chart.

**Why this priority**: This is the core of the simulation feature, providing the user with the projected outcome.

**Independent Test**: A user can add an activity to a plan and see the chart update with the projected values.

**Acceptance Scenarios**:

1. **Given** I have a plan with defined holding performances, **When** I create a plan activity (e.g., a recurring investment), **Then** the activity is added to the plan.
2. **Given** a plan with activities, **When** I view the plan, **Then** I should see a chart showing the day-by-day projection of my portfolio's value.

---

### Edge Cases

- What happens if a user sets a plan's start date in the future?
- How does the system handle incomplete data for performance calculation?
- What happens if a user's holdings change after the plan's start date?

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: The system MUST allow users to create, view, edit, and delete investment plans.
- **FR-002**: Each plan MUST have a name and a start date.
- **FR-003**: The system MUST display a user's portfolio holdings as of the plan's start date.
- **FR-004**: Users MUST be able to set a provisional performance for each holding, either manually or by triggering an automatic calculation.
- **FR-005**: The system MUST allow users to create, view, edit, and delete plan activities with a start date, end date, and frequency.
- **FR-006**: The system MUST calculate and display a day-by-day projection of the portfolio's value based on the plan's parameters.
- **FR-007**: The projection MUST be displayed on a chart.
- **FR-008**: Users MUST be able to create milestones for a plan, with a name, date, and icon, which will be displayed as visual markers on the projection chart.
- **FR-009**: The structure of a `PlannedOrder` (referred to as "Plan Activity" in the UI) MUST include all fields from the existing Order object (e.g., `accountId`, `assetClass`, `assetSubClass`, `comment`, `currency`, `customCurrency`, `dataSource`, `date`, `fee`, `quantity`, `symbol`, `tags`, `type`, `unitPrice`, `updateAccountBalance`).

### Key Entities _(include if feature involves data)_

**Note**: The term "Plan Activity" is used in the UI to refer to a `PlannedOrder` entity in the backend. This is to maintain consistency with the existing "Activities" page, which is the UI representation of `Order` entities.

- **Plan**: Represents a user's investment plan. Attributes: `name`, `startDate`.
- **Milestone**: A significant point in a plan's timeline. Attributes: `name`, `date`, `icon`.
- **PlannedOrder (Plan Activity)**: A recurring activity within a plan, mirroring the structure of an Order. Attributes: `accountId`, `assetClass`, `assetSubClass`, `comment`, `currency`, `customCurrency`, `dataSource`, `date`, `fee`, `quantity`, `symbol`, `tags`, `type`, `unitPrice`, `updateAccountBalance`.
- **Holding Performance**: The provisional performance for a holding within a plan. Attributes: `value`.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: 95% of users can create a plan and define holding performances in under 5 minutes.
- **SC-002**: The portfolio projection for a 5-year plan with 10 activities should be calculated and displayed in under 5 seconds.
- **SC-003**: The feature should be used by at least 20% of active users within 3 months of its release.
