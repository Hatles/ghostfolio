# Data Model: Account Sync Configuration

**Date**: 2025-11-02

## Entities

### AccountSync

Represents a configured account sync.

| Field           | Type        | Description                                                                                                   |
| --------------- | ----------- | ------------------------------------------------------------------------------------------------------------- |
| `id`            | `String`    | Unique identifier (cuid).                                                                                     |
| `userId`        | `String`    | The ID of the user who owns the sync.                                                                         |
| `providerId`    | `String`    | The ID of the sync provider. This will be a string that identifies the provider in the `SyncProviderManager`. |
| `configuration` | `Json`      | Encrypted configuration for the provider, including credentials.                                              |
| `syncFrequency` | `String`    | The frequency of automatic syncs (e.g., `daily`, `hourly`).                                                   |
| `lastSyncAt`    | `DateTime?` | Timestamp of the last successful sync.                                                                        |
| `status`        | `String`    | The current status of the sync (e.g., `active`, `paused`, `error`).                                           |
| `createdAt`     | `DateTime`  | The timestamp when the sync was created.                                                                      |
| `updatedAt`     | `DateTime`  | The timestamp when the sync was last updated.                                                                 |

## Prisma Schema

```prisma
model AccountSync {
  id            String    @id @default(cuid())
  userId        String
  providerId    String
  configuration Json
  syncFrequency String
  lastSyncAt    DateTime?
  status        String
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}
```
