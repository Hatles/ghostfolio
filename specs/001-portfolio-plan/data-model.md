# Data Model: Portfolio Plan Simulation

This document defines the data model for the Portfolio Plan Simulation feature.

## Entities

### Plan

Represents a user's investment plan.

- `id`: string (UUID)
- `name`: string
- `startDate`: date
- `userId`: string (foreign key to User)
- `createdAt`: datetime
- `updatedAt`: datetime

**Relationships**:

- Has many `Milestones`
- Has many `PlanActivities`
- Has many `HoldingPerformances`
- Belongs to a `User`

### Milestone

A significant point in a plan's timeline.

- `id`: string (UUID)
- `name`: string
- `date`: date
- `icon`: string
- `planId`: string (foreign key to Plan)
- `createdAt`: datetime
- `updatedAt`: datetime

**Relationships**:

- Belongs to a `Plan`

### PlannedOrder

A recurring activity within a plan, mirroring the structure of an Order with an endDate and a frequency.

- `id`: string (UUID)
- `accountId`: string (optional)
- `assetClass`: AssetClass (enum, optional)
- `assetSubClass`: AssetSubClass (enum, optional)
- `comment`: string (optional)
- `currency`: string
- `customCurrency`: string (optional)
- `dataSource`: DataSource (enum, optional)
- `date`: string (ISO 8601)
- `endDate`: string (ISO 8601) (optional)
- `frequency`: string (optional)
- `fee`: number
- `quantity`: number
- `symbol`: string
- `tags`: string[] (optional)
- `type`: Type (enum)
- `unitPrice`: number
- `updateAccountBalance`: boolean (optional)
- `planId`: string (foreign key to Plan)
- `createdAt`: datetime
- `updatedAt`: datetime

**Relationships**:

- Belongs to a `Plan`

### HoldingPerformance

The provisional performance for a holding within a plan.

- `id`: string (UUID)
- `symbol`: string
- `value`: number
- `planId`: string (foreign key to Plan)
- `createdAt`: datetime
- `updatedAt`: datetime

**Relationships**:

- Belongs to a `Plan`
