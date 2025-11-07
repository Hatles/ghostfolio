# Data Model

This feature uses existing data models.

## AccountSync

Represents a configuration for syncing an external account.

- `id`: string (UUID)
- `provider`: string
- `providerMetadata`: JSON
- `account`: Relation to `Account` model

## Provider

(This is a conceptual entity, not a Prisma model) Represents a third-party service.

- `id`: string
- `name`: string
- `parameters`: ProviderParameter[]

## ProviderParameter

(This is a conceptual entity, not a Prisma model) Represents a parameter required by a provider.

- `name`: string
- `type`: 'text' | 'password'
- `label`: string
