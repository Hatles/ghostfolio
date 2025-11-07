# Quickstart: Account Sync Configuration

**Date**: 2025-11-02

## Backend

1.  **Implement a new sync provider** by creating a class that implements the `SyncProvider` interface.
2.  **Register the new provider** either by decorating it with `@SyncProvider()` for auto-discovery, or by manually registering it with the `SyncProviderManager`.
3.  **The new provider** will be automatically available through the `/api/sync/providers` endpoint.
4.  **The sync logic** will be executed by a Bull job processor.
5.  **A sample provider** is included for testing and demonstration purposes. It can be configured with an "account name" and will create random activities for that account.

## Frontend

1.  **The frontend** will fetch the list of available providers from the `/api/sync/providers` endpoint.
2.  **When a user adds a new sync**, the frontend will dynamically generate a form based on the parameters of the selected provider.
3.  **The form** will be submitted to the `/api/account-syncs` endpoint.
