# Research: Portfolio Plan Simulation

This document outlines the research conducted to resolve unknowns and inform the technical design of the Portfolio Plan Simulation feature.

## Research Tasks

1.  **Charting Library for Angular**: The user has specified to use **Chart.js**.
2.  **Best Practices for Complex Backend Calculations**: Research best practices for implementing the portfolio projection calculation in a NestJS backend, focusing on performance and scalability.
3.  **Projection Calculation Constraints**: Investigate potential constraints and edge cases for the projection calculation.

## Findings

### 1. Charting Library for Angular

**Decision**: Use **Chart.js (ng2-charts)** for the projection chart, as requested by the user.

**Rationale**: Chart.js is already used in the project, which ensures consistency and reduces the learning curve. It is a popular and well-supported library that meets the basic requirements for this feature.

**Alternatives considered**: ECharts was previously considered for its performance with large datasets, but the user preferred to stick with the existing technology.

### 2. Best Practices for Complex Backend Calculations

**Decision**: The projection calculation will be implemented in a dedicated `ProjectionService` in the NestJS backend. The calculation will be performed asynchronously to avoid blocking the main thread.

**Rationale**: A dedicated service improves modularity, testability, and maintainability. Asynchronous execution is essential for performance, especially as the projection period and number of activities grow. Caching the projection results will be considered to improve performance for repeated requests.

**Alternatives considered**: Performing the calculation on the client-side was rejected due to the potential for performance bottlenecks and the desire to keep complex business logic on the backend.

### 3. Projection Calculation Constraints

**Decision**: The projection calculation will take into account the following constraints and edge cases:

- **Market Volatility**: The UI will clearly state that the projection is a simulation based on the user's input and not a guarantee of future performance.
- **Sequence of Returns**: The calculation will be performed on a day-by-day basis, as specified in the feature description, to account for the sequence of returns risk.
- **Inflation**: The projection will not account for inflation in the initial version, but this could be added as a user-configurable option in the future.
- **Taxes**: The projection will not account for taxes. This will be clearly stated in the UI.
- **Data Quality**: The system will include validation for user inputs (e.g., provisional performance, activity details) to ensure data quality. The projection calculation will handle missing or invalid data gracefully.
