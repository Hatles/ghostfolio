# Quickstart: Portfolio Plan Simulation

This document provides a quick overview of the Portfolio Plan Simulation feature for developers.

## Data Model

The feature introduces the following new entities:

- **Plan**: Represents a user's investment plan.
- **Milestone**: A significant point in a plan's timeline.
- **PlannedOrder**: A recurring activity within a plan.
- **HoldingPerformance**: The provisional performance for a holding within a plan.

For more details, see the [data model documentation](./data-model.md).

## API Endpoints

The main API endpoints for this feature are:

- `GET /plans`: Get all plans.
- `POST /plans`: Create a new plan.
- `GET /plans/{planId}`: Get a specific plan.
- `PUT /plans/{planId}`: Update a plan.
- `DELETE /plans/{planId}`: Delete a plan.
- `POST /plans/{planId}/milestones`: Create a milestone.
- `PUT /milestones/{milestoneId}`: Update a milestone.
- `DELETE /milestones/{milestoneId}`: Delete a milestone.
- `POST /plans/{planId}/planned-orders`: Create a planned order.
- `PUT /planned-orders/{plannedOrderId}`: Update a planned order.
- `DELETE /planned-orders/{plannedOrderId}`: Delete a planned order.
- `POST /plans/{planId}/holding-performances`: Create or update a holding performance.

For a complete list of endpoints and their specifications, see the [OpenAPI specification](./contracts/openapi.yaml).

## Getting Started

1.  **Backend**: The backend logic is located in the `apps/api/src/app/plan` module. Start by exploring the `PlanService` and `PlanController`.
2.  **Frontend**: The frontend UI is located in the `apps/client/src/app/plan` module.
3.  **Projection Logic**: The core projection calculation is in the `libs/projection` library.
