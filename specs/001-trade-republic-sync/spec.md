# Feature Specification: Account Sync Provider for Trade Republic

**Feature Branch**: `001-trade-republic-sync`  
**Created**: 2025-11-02
**Status**: Draft  
**Input**: User description: "add new account sync provider for trade republic, use will have to enter his phone number, no sync frequency available (never is mandatory) and on manual sync user will have to enter his pin code in a modal, parameters that are required on manual sync are required parameters not entered on acount sync creation and can be specified on manual sync, add a new option like "manual" on parameters config"

## Constitution Alignment

_Before defining the feature, consider how it aligns with the project's core principles._

- **Monorepo Architecture**: This feature will likely involve changes in `apps/api` to add the new provider logic and potentially in `apps/client` for the UI changes (modals, forms). A new library under `libs` could be created for the Trade Republic specific logic.
- **Framework-Specific Structure**: A new NestJS module for the Trade Republic provider will be created in the backend. In the frontend, new Angular components will be created for the configuration and manual sync modal.
- **Prisma for Database**: It's possible that new fields will be added to the `Account` or a related model to store Trade Republic specific information, like the phone number.
- **Observable-Based State Management**: Client-side state for the account configuration and manual sync process will be managed using observables.
- **Consistent Code Style**: N/A (enforced during implementation).
- **Modern and Consistent UI**: The new UI elements (forms, modals) will adhere to the existing style of the application and Material Design principles.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Specify Parameters on Manual Sync (Priority: P1)

As a user, I want to be able to provide additional required parameters during a manual sync. These are parameters that were not required or entered when I first set up the account sync.

**Why this priority**: This allows for more complex authentication flows where not all information is gathered upfront.

**Independent Test**: A user can provide extra parameters during a manual sync.

**Acceptance Scenarios**:

1. **Given** a manual sync requires additional parameters, **When** the user triggers the sync, **Then** the modal prompts for the PIN and the additional parameters.

---

### User Story 2 - "Manual" Parameter Configuration (Priority: P2)

As a developer, I want to configure some parameters to be provided at the time of manual sync, so that the UI can dynamically prompt for them.

**Why this priority**: This provides the necessary configuration for User Story 1.

**Independent Test**: A developer can mark a parameter as "manual" in the provider configuration.

**Acceptance Scenarios**:

1. **Given** the configuration for a provider, **When** a parameter is marked as "manual", **Then** the UI will not ask for it during account creation but will during manual sync.

---

### User Story 3 - Configure Trade Republic Account Sync (Priority: P3)

As a user, I want to add my Trade Republic account for synchronization so that my portfolio can be updated. I will need to enter my phone number. The sync frequency will be set to "Never" and will not be configurable.

**Why this priority**: This is the foundational step to enable the feature.

**Independent Test**: A user can add a Trade Republic account, and it appears in the list of accounts.

**Acceptance Scenarios**:

1. **Given** a user is on the account creation page, **When** they select "Trade Republic" as the provider, **Then** they are prompted to enter their phone number.
2. **Given** a user has entered their phone number, **When** they save the configuration, **Then** a new account is created with the sync frequency set to "Never".

---

### User Story 4 - Manual Sync with Manual Parameters (Priority: P4)

As a user, I want to manually trigger a synchronization for my Trade Republic account to get the latest data. When I trigger a manual sync, I will be prompted to enter required manual parameters, including my PIN, in a modal.

**Why this priority**: This is the core functionality of the feature.

**Independent Test**: A user can trigger a manual sync, enter their required manual parameters (including PIN), and the sync process starts.

**Acceptance Scenarios**:

1. **Given** a user has a configured Trade Republic account, **When** they click the "Sync" button, **Then** a modal appears asking for required manual parameters, including their PIN.
2. **Given** the user has entered their required manual parameters, **When** they submit the modal, **Then** the system initiates a synchronization with Trade Republic.

---

### Edge Cases

- What happens when the user enters an incorrect PIN?
- What happens if the additional parameters provided during manual sync are invalid?
- What happens if the Trade Republic API is unavailable during a sync?

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: The system MUST provide a new account sync provider for "Trade Republic".
- **FR-002**: When adding a Trade Republic account, the user MUST be required to enter their phone number.
- **FR-003**: The synchronization frequency for Trade Republic accounts MUST be set to "Never" and be read-only.
- **FR-004**: The system MUST allow users to trigger a manual synchronization for Trade Republic accounts.
- **FR-005**: When a manual sync is triggered, the system MUST display a modal prompting the user to enter all required manual parameters, including their PIN.
- **FR-006**: The system MUST allow users to input additional parameters during a manual sync.
- **FR-007**: The parameter configuration for the sync provider MUST include an option to label a parameter as "manual", indicating it's provided during manual sync.
- **FR-008**: The specific parameters that can be provided during manual sync are dynamic, depend on the Trade Republic API response, and are passed directly to the Trade Republic API during sync without being stored in the system.
- **FR-009**: The system MUST display an error message and allow unlimited retries when an incorrect PIN is entered during manual sync.
- **FR-010**: All manual parameters MUST be requested in the same modal as the PIN during the sync process.
- **FR-011**: The system MUST ensure that the PIN and all manual parameters are transmitted securely (e.g., via HTTPS).
- **FR-012**: The system MUST display a specific error message for each invalid manual parameter provided during sync.
- **FR-013**: The system MUST display a generic error message to the user and allow them to manually retry the sync when the Trade Republic API is unavailable or returns an error during a sync.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: 100% of users can successfully add a Trade Republic account for synchronization.

- **SC-002**: 95% of manual sync attempts where the correct PIN is entered are successful.

- **SC-003**: The system successfully synchronizes the user's Trade Republic account data within 2 minutes of a successful manual sync.

- **SC-004**: The configuration for the Trade Republic provider clearly indicates which parameters are required on manual sync, leading to zero support requests about it.

## Clarifications

### Session 2025-11-02

- Q: How are Trade Republic accounts uniquely identified in the system? → A: Phone number alone.

- Q: How are the dynamic "manual parameters" (FR-008) stored or managed in the system? → A: Not stored; passed directly to the Trade Republic API during sync.

- Q: What are the security requirements for storing and transmitting the PIN and other manual parameters? → A: PIN and manual parameters must be transmitted securely (e.g., HTTPS) but not stored.

- Q: How should the system handle invalid manual parameters provided during sync? → A: Display a specific error message for each invalid parameter.

- Q: What is the expected behavior when the Trade Republic API is unavailable or returns an error during a sync? → A: Display a generic error message to the user and allow them to manually retry the sync.
