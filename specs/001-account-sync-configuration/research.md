# Research: Account Sync Configuration

**Date**: 2025-11-02

## 1. Provider Pattern with Dependency Injection in NestJS

**Decision**: We will use a `SyncProviderManager` with both auto-dynamic and manual registration to track available providers.

**Rationale**: A `SyncProviderManager` service will be responsible for registering and tracking all available sync providers. Providers can be registered automatically by decorating them with a custom `@SyncProvider()` decorator, which a custom scanner will discover at application startup. Additionally, the `SyncProviderManager` will expose a method for manual registration, allowing for more flexible integration of providers that might not fit the auto-discovery pattern (e.g., third-party modules, providers configured via external means). This approach offers both convenience and flexibility.

**Alternatives considered**: Only auto-dynamic registration or only manual registration. Both were rejected as they would limit the flexibility of the system.

## 2. Storing Encrypted Data in a JSON Field with Prisma

**Decision**: We will use a Prisma middleware to encrypt and decrypt sensitive data.

**Rationale**: A Prisma middleware will allow us to transparently encrypt data before it is written to the database and decrypt it after it is read. This approach is clean, reusable, and keeps the encryption logic separate from the business logic.

**Alternatives considered**: Encrypting and decrypting data in the service layer. This was rejected as it would clutter the service layer with encryption logic and be less reusable.

## 3. Using Bull with NestJS for Background Jobs

**Decision**: We will use the `@nestjs/bull` package to integrate Bull with our application.

**Rationale**: The `@nestjs/bull` package provides a simple and elegant way to integrate Bull with NestJS. It allows us to define and manage job queues and processors using decorators.

**Alternatives considered**: Using a different job queue system. This was rejected as the project already uses Bull.
