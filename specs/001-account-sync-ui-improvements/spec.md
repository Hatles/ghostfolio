# Feature Specification: Improve Account Sync UI

**Feature Branch**: `001-account-sync-ui-improvements`  
**Created**: 2025-11-02
**Status**: Draft  
**Input**: User description: "improve ui of create and list account sync to match ui of the other pages, on select a provider, form should update with provider parameters, and parameters should be used to create the account on submit"

## Constitution Alignment

_Before defining the feature, consider how it aligns with the project's core principles._

- **Monorepo Architecture**: This feature will modify the `client` app in the `apps` directory and potentially introduce new components to the `ui` library in the `libs` directory.
- **Framework-Specific Structure**: The new components will adhere to Angular conventions.
- **Prisma for Database**: No database schema changes are anticipated.
- **Observable-Based State Management**: Client-side state for the form will be managed using observables.
- **Consistent Code Style**: N/A (enforced during implementation).
- **Reusable Libraries**: The provider-specific form generation logic could be extracted into a reusable library if it becomes complex.
- **Modern and Consistent UI**: The UI will be updated to match the existing app pages and adhere to Material Design principles.

## Clarifications

### Session 2025-11-02

- Q: How should the UI respond while the provider-specific parameters are being loaded? → A: Do nothing and let the form fields pop in as they become available.
- Q: What should happen if a user selects a provider that requires no special parameters? → A: Show nothing and enable the 'Submit' button.
- Q: How should the system handle a situation where a provider's API is temporarily unavailable when a user is trying to create a sync? → A: Display an error message indicating the provider is temporarily unavailable and suggest trying again later.
- Q: What specific feedback should the user receive if creating the account sync fails for a known reason (e.g., invalid credentials, incorrect parameters)? → A: Display a specific error message indicating the reason for failure (e.g., "Invalid credentials", "Incorrect API key") and highlight the relevant input field(s).

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Consistent Synced Accounts List (Priority: P1)

As a user, I want to see a list of my synced accounts that is visually consistent with other pages in the application, so that the application feels cohesive and predictable.

**Why this priority**: A consistent UI is crucial for a good user experience.

**Independent Test**: Can be fully tested by navigating to the account sync page and visually comparing the list with other tables in the application.

**Acceptance Scenarios**:

1. **Given** I am on the account sync page, **When** I view the list of synced accounts, **Then** the table styling (headers, rows, fonts, colors) matches the styling of other tables in the application (e.g., the holdings page).

---

### User Story 2 - Consistent Account Sync Form (Priority: P1)

As a user, when I create a new account sync, I want the form to be visually consistent with other forms in the application, so that I have a familiar and easy-to-use experience.

**Why this priority**: A consistent UI is crucial for a good user experience.

**Independent Test**: Can be fully tested by navigating to the create account sync page and visually comparing the form with other forms in the application.

**Acceptance Scenarios**:

1. **Given** I am creating a new account sync, **When** I view the form, **Then** the input fields, buttons, and layout match the styling of other forms in the application (e.g., the manual transaction entry form).

---

### User Story 3 - Dynamic Provider-Specific Form (Priority: P1)

As a user, when I select a provider for a new account sync, I want the form to dynamically update to show only the fields relevant to that provider, so that I am not confused by irrelevant options.

**Why this priority**: This is essential for the core functionality of creating a synced account.

**Independent Test**: Can be fully tested by creating a new account sync and selecting different providers.

**Acceptance Scenarios**:

1. **Given** I am creating a new account sync, **When** I select a provider from the dropdown, **Then** the form below the dropdown updates to display the specific parameters required for that provider.
2. **Given** I change the selected provider, **When** the form updates, **Then** the previously entered values are cleared.
3. **Given** I select a provider, **When** the form is updating, **Then** the form fields will pop in as they become available without a loading indicator.

---

### User Story 4 - Create Synced Account (Priority: P2)

As a user, after filling in the provider-specific parameters, I want to be able to submit the form and create a new synced account, so that my transactions can be automatically imported.

**Why this priority**: This is the ultimate goal of the feature.

**Independent Test**: Can be fully tested by creating a new account sync and verifying that it appears in the list.

**Acceptance Scenarios**:

1. **Given** I have selected a provider and filled in all the required parameters, **When** I click the "Submit" button, **Then** a new account sync configuration is created.
2. **Given** the account sync configuration is created successfully, **When** I am redirected to the account sync list, **Then** I see the newly created account in the list.

---

### Edge Cases

- When a provider requires no parameters, no additional fields are displayed, and the 'Submit' button is enabled.
- If a provider's API is temporarily unavailable during account sync creation, an error message MUST be displayed to the user, suggesting they try again later.
- If account sync creation fails due to a known reason (e.g., invalid credentials), a specific error message MUST be displayed, and the relevant input fields MUST be highlighted.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: The account sync list view MUST match the styling of other list pages in the application.
- **FR-002**: The create/edit account sync form MUST match the styling of other forms in the application.
- **FR-003**: When a user selects a sync provider from a dropdown, the system MUST dynamically display the input fields required for that provider.
- **FR-004**: The system MUST use the provided parameters to create a new account upon form submission.
- **FR-005**: The system MUST clear previously entered values when the selected provider is changed.
- **FR-006**: When loading provider-specific parameters, the system MUST NOT display a loading indicator; form fields should appear as they become available.
- **FR-007**: If a selected provider requires no parameters, the system MUST NOT display any additional input fields and MUST enable the 'Submit' button immediately.
- **FR-008**: If a provider's API is temporarily unavailable during account sync creation, the system MUST display an error message to the user, indicating the temporary unavailability and suggesting a retry later.
- **FR-009**: If account sync creation fails for a known reason (e.g., invalid credentials), the system MUST display a specific error message indicating the reason for failure and highlight the relevant input field(s).

### Key Entities _(include if feature involves data)_

- **AccountSync**: Represents a configuration for syncing an external account. Attributes include `provider`, `providerMetadata`, and `account`.
- **Provider**: Represents a third-party service that can be synced (e.g., a bank or brokerage). Attributes include `id`, `name`, and a list of required `parameters`.
- **ProviderParameter**: Represents a parameter required by a provider for authentication or configuration (e.g., API key, username, password). Attributes include `name`, `type` (e.g., text, password), and `label`.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: The UI for account sync management is visually consistent with other pages in the application, as determined by a visual comparison.
- **SC-002**: 100% of users can successfully create a new synced account by selecting a provider and filling in the required parameters.
- **SC-003**: The time to create a new synced account is reduced by 20% on average.
