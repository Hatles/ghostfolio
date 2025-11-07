# Data Model for Account Sync Provider for Trade Republic

## Phase 1: Design & Contracts

### Entities

- **AccountSync (Existing Entity)**
  - **Description**: The existing `AccountSync` entity will be utilized to store the configuration for the Trade Republic sync provider.
  - **Attributes**:
    - `providerId`: Will be set to 'trade-republic'.
    - `configuration`: JSON field to store provider-specific settings, including the `phoneNumber` for Trade Republic accounts.
      - `phoneNumber`: String (Unique Identifier for Trade Republic accounts).
  - **Relationships**:
    - Belongs to a `User`.
  - **Validation Rules**:
    - `configuration.phoneNumber` must be a valid phone number format.
    - `configuration.phoneNumber` must be unique for Trade Republic providers.
  - **State Transitions**: N/A.

### Interfaces/Types

- **SyncProviderParameter (Updated)**
  - **Description**: The `SyncProviderParameter` interface will be extended to include a `manual` property.
  - **Properties**:
    - `id`: string
    - `label`: string
    - `type`: string
    - `protected`: boolean (optional)
    - `manual`: boolean (optional) - Indicates if the parameter is provided during manual sync.
