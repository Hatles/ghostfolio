# Tasks for Account Sync Provider for Trade Republic

**Feature Branch**: `001-trade-republic-sync` | **Date**: 2025-11-02

## Overview

This document outlines the tasks required to implement the "Account Sync Provider for Trade Republic" feature, organized by user story and prioritized for incremental delivery. Each task is designed to be independently actionable.

## Dependencies

User stories are ordered by priority. Lower priority stories may depend on the completion of higher priority stories.

- US1 (P1) -> US2 (P2) -> US3 (P3) -> US4 (P4)

## Parallel Execution Examples

### Within US1 (P1)

- T003 [P] and T004 [P] can be worked on in parallel.

### Within US2 (P2)

- T006 [P] and T007 [P] can be worked on in parallel.

### Within US3 (P3)

- T008 [P], T009 [P], T010 [P], T011 [P] can be worked on in parallel.

### Within US4 (P4)

- T013 [P], T014 [P], T015 [P], T016 [P], T017 [P], T018 [P] can be worked on in parallel.

## Implementation Strategy

This feature will be implemented incrementally, focusing on delivering value with each completed user story. The MVP will encompass User Story 1, allowing users to specify manual parameters, and User Story 2, enabling developers to configure them. Subsequent stories will build upon this foundation.

## Phase 1: Setup

- [x] T001 Review existing `SyncProvider` interface and `SyncProviderManager` for extension points in `apps/api/src/app/sync/sync-provider.manager.ts` and `libs/common/src/lib/interfaces/sync-provider.interface.ts`.

## Phase 2: Foundational

- [x] T002 [P] Update `SyncProviderParameter` interface to include `manual` boolean property in `libs/common/src/lib/interfaces/sync-provider.interface.ts`. (FR-007)

## Phase 3: US1 - Specify Parameters on Manual Sync (Priority: P1)

**Goal**: As a user, I want to be able to provide additional required parameters during a manual sync.
**Independent Test**: A user can provide extra parameters during a manual sync.

- [x] T003 [P] [US1] Implement UI components for dynamic manual parameter input in the manual sync modal in `apps/client/src/app/account-sync/components/manual-sync-modal/manual-sync-modal.component.ts`. (FR-005, FR-006, FR-010)
- [x] T004 [P] [US1] Implement client-side validation for manual parameters in `apps/client/src/app/account-sync/components/manual-sync-modal/manual-sync-modal.component.ts`. (FR-012)
- [x] T005 [US1] Integrate manual parameter input and validation with the manual sync modal logic in `apps/client/src/app/account-sync/components/manual-sync-modal/manual-sync-modal.component.ts`. (FR-005, FR-006, FR-010, FR-012)

## Phase 4: US2 - "Manual" Parameter Configuration (Priority: P2)

**Goal**: As a developer, I want to configure some parameters to be provided at the time of manual sync.
**Independent Test**: A developer can mark a parameter as "manual" in the provider configuration.

- [x] T006 [P] [US2] Update `SyncProviderManager` to handle `manual` property of `SyncProviderParameter` in `apps/api/src/app/sync/sync-provider.manager.ts`. (FR-007)
- [x] T007 [P] [US2] Implement logic to dynamically determine required manual parameters based on `SyncProviderParameter` configuration in `apps/api/src/app/sync/sync-provider.manager.ts`. (FR-007, FR-008)

## Phase 5: US3 - Configure Trade Republic Account Sync (Priority: P3)

**Goal**: As a user, I want to add my Trade Republic account for synchronization.
**Independent Test**: A user can add a Trade Republic account, and it appears in the list of accounts.

- [x] T008 [P] [US3] Create `TradeRepublicSyncProvider` class in `apps/api/src/app/sync/providers/trade-republic.sync-provider.ts`. (FR-001)
- [x] T009 [P] [US3] Register `TradeRepublicSyncProvider` with `SyncProviderManager` in `apps/api/src/app/sync/sync.module.ts`. (FR-001)
- [x] T010 [P] [US3] Implement `id`, `name`, and `parameters` (including phone number and PIN as manual) for `TradeRepublicSyncProvider` in `apps/api/src/app/sync/providers/trade-republic.sync-provider.ts`. (FR-002, FR-003, FR-007)
- [x] T011 [P] [US3] Implement UI for adding Trade Republic account, including phone number input and "Never" sync frequency in `apps/client/src/app/account-sync/components/add-account-sync-modal/add-account-sync-modal.component.ts`. (FR-002, FR-003)
- [x] T012 [US3] Update `AccountSyncService` to handle Trade Republic specific configuration (phone number storage in `configuration` field) in `apps/api/src/app/account-sync/account-sync.service.ts`. (Data Model)

## Phase 6: US4 - Manual Sync with Manual Parameters (Priority: P4)

**Goal**: As a user, I want to manually trigger a synchronization for my Trade Republic account to get the latest data.
**Independent Test**: A user can trigger a manual sync, enter their required manual parameters (including PIN), and the sync process starts.

- [x] T013 [P] [US4] Modify `AccountSyncController.syncNow` to accept `ManualSyncRequest` (PIN and manual parameters) in `apps/api/src/app/account-sync/account-sync.controller.ts`. (FR-004, FR-005, FR-006, FR-010, Contracts)
- [x] T014 [P] [US4] Update `AccountSyncService.syncNow` to pass manual parameters to the `TradeRepublicSyncProvider` in `apps/api/src/app/account-sync/account-sync.service.ts`. (FR-004, FR-005, FR-006, FR-008, FR-010)
- [x] T015 [P] [US4] Implement `sync` method in `TradeRepublicSyncProvider` to handle PIN and dynamic manual parameters, interact with Trade Republic API, and ensure secure transmission in `apps/api/src/app/sync/providers/trade-republic.sync-provider.ts`. (FR-008, FR-011), use content from this url to implement logic https://github.com/BenjaminOddou/trade_republic_scraper/blob/main/main.py
- [x] T016 [P] [US4] Implement error handling for incorrect PIN in `TradeRepublicSyncProvider.sync` in `apps/api/src/app/sync/providers/trade-republic.sync-provider.ts`. (FR-009)
- [x] T017 [P] [US4] Implement error handling for invalid manual parameters in `TradeRepublicSyncProvider.sync` in `apps/api/src/app/sync/providers/trade-republic.sync-provider.ts`. (FR-012)
- [x] T018 [P] [US4] Implement error handling for Trade Republic API unavailability in `TradeRepublicSyncProvider.sync` in `apps/api/src/app/sync/providers/trade-republic.sync-provider.ts`. (FR-013)
- [x] T019 [US4] Update client-side manual sync initiation to send PIN and manual parameters to the API in `apps/client/src/app/account-sync/components/manual-sync-modal/manual-sync-modal.component.ts`. (FR-004, FR-005, FR-006, FR-010)
