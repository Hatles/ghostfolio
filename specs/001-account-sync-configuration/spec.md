# Feature Specification: Account Sync Configuration

**Feature Branch**: `001-account-sync-configuration`  
**Created**: 2025-11-02  
**Status**: Draft  
**Input**: User description: "user need to view and configure account sync, so accounts and activities can be synced automatically, add new account sync, he will select in a list of availables account sync providers, each provider will need some specific parameters like (user name, password, api key, sync frequency, etc...)"

## Constitution Alignment

_Before defining the feature, consider how it aligns with the project's core principles._

- **Monorepo Architecture**: This feature will involve a new library in `libs` for the sync logic, and components in the `client` app for the UI. A new provider will be added to the `libs` directory.
- **Framework-Specific Structure**: This feature will introduce new backend modules for managing sync providers and configurations, and new frontend components for the UI. The new provider will follow the established pattern for sync providers.
- **Prisma for Database**: This feature will require database schema changes to store sync configurations.
- **Observable-Based State Management**: The client-side state for account sync configurations will be managed using the observable store.
- **Consistent Code Style**: N/A (enforced during implementation).
- **Reusable Libraries**: The core sync logic will be developed as a reusable library, and the new provider will be part of the sync providers library.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - View and Manage Sync Configurations (Priority: P1)

As a user, I want to see a list of my currently configured account syncs so that I can understand what is being automatically synced.

**Why this priority**: This is the foundational view for managing all syncs.

**Independent Test**: The user can navigate to the account sync page and see a list of their configured syncs.

**Acceptance Scenarios**:

1. **Given** a user is logged in, **When** they navigate to the "Account Sync" page, **Then** they should see a list of their configured account syncs.
2. **Given** a user has no configured syncs, **When** they navigate to the "Account Sync" page, **Then** they should see a message indicating that no syncs are configured and a button to add a new one.

---

### User Story 2 - Add a New Account Sync (Priority: P1)

As a user, I want to add a new account sync by selecting a provider from a list and providing the necessary credentials and configuration.

**Why this priority**: This is the primary action for enabling automatic syncing.

**Independent Test**: The user can successfully add a new account sync and see it in their list of configured syncs.

**Acceptance Scenarios**:

1. **Given** a user is on the "Account Sync" page, **When** they click "Add New Sync", **Then** they are presented with a list of available sync providers.
2. **Given** a user has selected a provider, **When** they fill in the required parameters (e.g., username, API key) and a sync frequency, **Then** a new account sync is created and appears in their list.

---

### User Story 3 - Manual Sync (Priority: P2)

As a user, I want to be able to trigger a manual sync for a specific account.

**Why this priority**: Provides users with control and the ability to get up-to-date information on demand.

**Independent Test**: The user can click a "Sync Now" button on a configured sync and the system will attempt to sync the account.

**Acceptance Scenarios**:

1. **Given** a user has a configured account sync, **When** they click the "Sync Now" button, **Then** the system initiates a sync process for that account.
2. **Given** a sync is in progress, **When** the user views the sync configuration, **Then** they should see a visual indicator that a sync is running.

---

### User Story 4 - Use the Sample Provider (Priority: P1)

As a developer, I want to use the sample sync provider to test the account sync functionality and generate sample data.

**Why this priority**: This provider is essential for testing and demonstrating the account sync feature.

**Independent Test**: A developer can configure the sample provider for an account, trigger a sync, and see random activities created for that account.

**Acceptance Scenarios**:

1. **Given** a user has configured the sample sync provider with an "account name", **When** a sync is triggered, **Then** the system creates random activities for the specified account.
2. **Given** the sample provider is available, **When** a user adds a new account sync, **Then** they can select the "Sample Provider" from the list of available providers.

---

### Edge Cases

- What happens if a provider's API is unavailable?
- What happens if a user enters incorrect credentials?
- What happens if a sync is interrupted?
- What happens if the specified account name does not exist for the sample provider?

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: The system MUST allow users to view a list of their configured account syncs.
- **FR-002**: The system MUST allow users to add a new account sync.
- **FR-003**: The system MUST provide a list of available sync providers.
- **FR-004**: The system MUST allow users to configure provider-specific parameters, including credentials and sync frequency.
- **FR-005**: The system MUST automatically sync accounts based on the configured frequency.
- **FR-006**: The system MUST allow users to trigger a manual sync for an account.
- **FR-007**: The system MUST provide feedback to the user on the status of a sync (e.g., in progress, success, failure).
- **FR-008**: The system MUST securely store any credentials required for account syncing using a symmetric encryption key managed by the application.
- **FR-009**: The system MUST include a "Sample Provider" for account syncing.
- **FR-010**: The Sample Provider MUST have a parameter for "account name".
- **FR-011**: When synced, the Sample Provider MUST create random activities for the account specified in the "account name" parameter.

### Key Entities _(include if feature involves data)_

- **AccountSync**: Represents a configured account sync.
  - `id`: Unique identifier.
  - `userId`: The ID of the user who owns the sync.
  - `providerId`: The ID of the sync provider.
  - `credentials`: Encrypted credentials for the provider.
  - `syncFrequency`: The frequency of automatic syncs (e.g., daily, hourly).
  - `lastSync`: Timestamp of the last successful sync.
  - `status`: The current status of the sync (e.g., active, paused, error).
- **SyncProvider**: Represents an available sync provider.
  - `id`: Unique identifier.
  - `name`: The name of the provider (e.g., "My Bank").
  - `parameters`: A list of parameters required by the provider (e.g., "username", "password", "api_key").
- This feature will also use the existing `Account` and `Activity` entities.

### Assumptions

- Users have the necessary credentials for the accounts they want to sync.
- The sync providers have APIs that are accessible to the application.
- The user will provide a valid account name for the sample provider.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Users can successfully add and configure a new account sync in under 2 minutes.
- **SC-002**: The automatic sync success rate is above 99%.
- **SC-003**: The time to perform a manual sync is less than 1 minute on average.
- **SC-004**: Support tickets related to manual data entry are reduced by 50%.
- **SC-005**: A developer can set up and run the sample provider in under 5 minutes.
- **SC-006**: The sample provider successfully creates at least 10 random activities when synced.
