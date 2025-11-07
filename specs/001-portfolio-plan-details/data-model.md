# Data Model: Portfolio Plan Details Management

This data model is based on the existing `prisma/schema.prisma` file.

## Entities

### Plan

Represents an investment plan.

| Field                 | Type                   | Description                              |
| --------------------- | ---------------------- | ---------------------------------------- |
| `id`                  | `String`               | Unique identifier (UUID)                 |
| `name`                | `String`               | Name of the plan                         |
| `startDate`           | `DateTime`             | Start date of the plan                   |
| `userId`              | `String`               | ID of the user who owns the plan         |
| `createdAt`           | `DateTime`             | Date and time of creation                |
| `updatedAt`           | `DateTime`             | Date and time of last update             |
| `milestones`          | `Milestone[]`          | List of milestones in the plan           |
| `plannedOrders`       | `PlannedOrder[]`       | List of planned orders in the plan       |
| `holdingPerformances` | `HoldingPerformance[]` | List of holding performances in the plan |

### PlannedOrder

Represents a future transaction (buy or sell) for an asset.

| Field             | Type        | Description                                  |
| ----------------- | ----------- | -------------------------------------------- |
| `id`              | `String`    | Unique identifier (UUID)                     |
| `planId`          | `String`    | ID of the plan this order belongs to         |
| `accountId`       | `String?`   | ID of the account this order belongs to      |
| `accountUserId`   | `String?`   | User ID of the account this order belongs to |
| `comment`         | `String?`   |                                              |
| `currency`        | `String?`   |                                              |
| `date`            | `DateTime`  | Date of the planned order                    |
| `endDate`         | `DateTime?` |                                              |
| `frequency`       | `String?`   |                                              |
| `fee`             | `Float`     |                                              |
| `isDraft`         | `Boolean`   |                                              |
| `quantity`        | `Float`     |                                              |
| `symbolProfileId` | `String`    |                                              |
| `type`            | `Type`      | Type of the order (BUY, SELL, etc.)          |
| `unitPrice`       | `Float`     |                                              |
| `userId`          | `String`    |                                              |
| `createdAt`       | `DateTime`  | Date and time of creation                    |
| `updatedAt`       | `DateTime`  | Date and time of last update                 |
| `tags`            | `Tag[]`     |                                              |

### Milestone

Represents a milestone in an investment plan.

| Field       | Type       | Description                              |
| ----------- | ---------- | ---------------------------------------- |
| `id`        | `String`   | Unique identifier (UUID)                 |
| `name`      | `String`   | Name of the milestone                    |
| `date`      | `DateTime` | Date of the milestone                    |
| `icon`      | `String`   |                                          |
| `planId`    | `String`   | ID of the plan this milestone belongs to |
| `createdAt` | `DateTime` | Date and time of creation                |
| `updatedAt` | `DateTime` | Date and time of last update             |

### HoldingPerformance

Represents the performance of a holding in an investment plan.

| Field       | Type       | Description                                        |
| ----------- | ---------- | -------------------------------------------------- |
| `id`        | `String`   | Unique identifier (UUID)                           |
| `symbol`    | `String`   |                                                    |
| `value`     | `Float`    |                                                    |
| `planId`    | `String`   | ID of the plan this holding performance belongs to |
| `createdAt` | `DateTime` | Date and time of creation                          |
| `updatedAt` | `DateTime` | Date and time of last update                       |
