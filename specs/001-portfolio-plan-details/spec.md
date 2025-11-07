# Feature Specification: Portfolio Plan Details Management

**Feature Branch**: `001-portfolio-plan-details`
**Created**: 2025-11-05
**Status**: Draft
**Input**: User description: "in plan page, user need to select a plan in a dropdown or he can create a new plan by clicking in a button, when a plan is selected, plan all holdings will be loaded and displayed in a table, plannedOrders will also bee loaded and displayed in an other table, user can create new plannedOrder, edit existing ones and delete, on each plannedOrders modification, projection chart will be updated automatically"

## Constitution Alignment

_Before defining the feature, consider how it aligns with the project's core principles._

- **Monorepo Architecture**: This feature will involve changes in the `apps/client` for the Angular UI components. The backend API is already implemented.
- **Framework-Specific Structure**: A new Angular module for the "Plan" page will be created.
- **Observable-Based State Management**: Client-side state for plans, holdings, and planned orders will be managed using RxJS observables.
- **Consistent Code Style**: N/A (enforced during implementation).
- **Modern and Consistent UI**: The new UI will follow the existing style of the application and adhere to Material Design principles for a consistent user experience.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - View and Select a Plan (Priority: P1)

As a user, I want to be able to select an existing investment plan from a dropdown on the "Plan" page, so that I can view its details.

**Why this priority**: This is the entry point for all other actions on the page.

**Independent Test**: Can be tested by navigating to the "Plan" page and selecting a plan from the dropdown. The holdings and planned orders for the selected plan should be displayed.

**Acceptance Scenarios**:

1.  **Given** I am on the "Plan" page, **When** I click the plan selection dropdown, **Then** I should see a list of my existing plans.
2.  **Given** I have selected a plan, **When** the page loads, **Then** I should see a table with the plan's holdings and another table with its planned orders.

---

### User Story 2 - Create a New Plan (Priority: P2)

As a user, I want to be able to create a new investment plan, so that I can start planning my future investments.

**Why this priority**: Allows users to start using the planning feature if they don't have a plan yet.

**Independent Test**: Can be tested by clicking the "Create New Plan" button and entering a name for the new plan.

**Acceptance Scenarios**:

1.  **Given** I am on the "Plan" page, **When** I click the "Create New Plan" button, **Then** a dialog or form should appear to enter the new plan's name.
2.  **Given** I have entered a name for the new plan and submitted, **When** the plan is created, **Then** it should be selected in the dropdown and I should see empty tables for holdings and planned orders.

---

### User Story 3 - Manage Planned Orders (Priority: P1)

As a user, I want to be able to create, edit, and delete planned orders for a selected plan, so that I can manage my investment strategy.

**Why this priority**: This is the core functionality of the feature, allowing users to actively manage their plans.

**Independent Test**: Can be tested by creating, editing, and deleting a planned order and verifying the changes in the planned orders table and the projection chart.

**Acceptance Scenarios**:

1.  **Given** I have selected a plan, **When** I click the "Add Planned Order" button, **Then** a form should appear to enter the details of the new planned order (e.g., date, symbol, type, quantity, price).
2.  **Given** I have a planned order in the table, **When** I click the "Edit" button for that order, **Then** a form should appear pre-filled with the order's details, allowing me to modify them.
3.  **Given** I have a planned order in the table, **When** I click the "Delete" button for that order, **Then** I should be asked for confirmation and the order should be removed from the table upon confirmation.

---

### User Story 4 - View Updated Projection Chart (Priority: P1)

As a user, I want the projection chart to update automatically whenever I add, edit, or delete a planned order, so that I can immediately see the impact of my changes on my portfolio's future value.

**Why this priority**: Provides immediate feedback to the user and is a key part of the planning process.

**Independent Test**: Can be tested by modifying a planned order and observing the projection chart for changes.

**Acceptance Scenarios**:

1.  **Given** I have a selected plan with a projection chart displayed, **When** I add a new planned order, **Then** the projection chart should update to reflect the new order.
2.  **Given** I have a selected plan with a projection chart displayed, **When** I edit an existing planned order, **Then** the projection chart should update to reflect the changes.
3.  **Given** I have a selected plan with a projection chart displayed, **When** I delete a planned order, **Then** the projection chart should update to reflect the removal of the order.

---

### Edge Cases

- What happens when a user with no plans navigates to the page? (Should see a message and the "Create New Plan" button)
- How does the system handle invalid data entry for planned orders? (Should display validation errors)
- What happens if the projection chart fails to load? (Should display an error message)

### Interaction & UX Flow

- **Loading States**: When data is being fetched for tables (holdings, planned orders) and the projection chart, a skeleton loader (ghost elements) MUST be displayed for each component.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: System MUST allow users to create a new investment plan with a name.
- **FR-002**: System MUST allow users to select an existing investment plan from a dropdown.
- **FR-003**: System MUST display the holdings of the selected plan in a table.
- **FR-004**: System MUST display the planned orders of the selected plan in a table.
- **FR-005**: System MUST allow users to create, edit, and delete planned orders for the selected plan.
- **FR-006**: System MUST update the projection chart automatically when a planned order is created, edited, or deleted.

#### Explicit Out-of-Scope

- Plan sharing
- Advanced charting options
- Integration with external financial services

### Key Entities _(include if feature involves data)_

- **Plan**: Represents an investment plan. It has a name and is associated with a user. A user can have multiple plans with the same name. It contains a list of holdings and planned orders.
- **Holding**: Represents an asset held within a plan. It has attributes like symbol, name, quantity, and current value.
- **PlannedOrder**: Represents a future transaction (buy or sell) for an asset. It has attributes like date, symbol, type (buy/sell), quantity, and target price. It has a simple lifecycle and can only be created or deleted.

## Non-Functional Quality Attributes

### Security & Privacy

- Plans MUST be private to the user who created them and not be shareable.

## Integration & External Dependencies

### Market Data Source

- The projection chart MUST use the application's existing market data providers. If market data is unavailable, the chart SHOULD display a static projection based on planned orders and a message indicating data unavailability.

#### Data Import/Export

- Import/export of investment plans is not necessary for the initial release.

## Success Criteria _(mandatory)_

## Clarifications

### Session 2025-11-05

- Q: For investment plans, what level of privacy should be enforced? -> A: Private by Default
- Q: What is the lifecycle of a `PlannedOrder`? -> A: Simple
- Q: The projection chart requires market data to render. What should be the data source, and how should failures be handled? -> A: Use Existing Data Sources
- Q: Should a `Plan` name be unique for a given user? -> A: No, a user can have multiple plans with the same name.
- Q: What is the maximum number of plans a user can create? -> A: 20
- Q: How should loading states be handled when data is being fetched (e.g., for holdings, planned orders, and the projection chart)? -> A: Display a skeleton loader (ghost elements) for each component.
- Q: Are there any features that are explicitly out of scope for this feature, such as sharing plans or advanced charting options? -> A: Plan sharing, advanced charting options, and integration with external financial services.
- Q: Should users be able to import or export their investment plans? -> A: No, import/export is not necessary for the initial release.

### Measurable Outcomes

- **SC-001**: Users can create a new plan and add a planned order in under 1 minute.
- **SC-002**: The projection chart updates in less than 2 seconds after a planned order is modified.
- **SC-003**: 95% of users can successfully create and manage their planned orders without assistance.
- **SC-004**: The feature is used by at least 25% of active users within the first month of release.
