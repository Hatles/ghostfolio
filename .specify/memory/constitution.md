<!--
Sync Impact Report:
- Version change: 2.1.0 -> 2.1.1
- List of modified principles:
  - VII. Reusable Libraries
- Added sections: None
- Removed sections: None
- Templates requiring updates:
  - ✅ .specify/templates/spec-template.md
  - ✅ .specify/templates/plan-template.md
  - ✅ .specify/templates/tasks-template.md
- Follow-up TODOs: None
-->

# Ghostfolio Constitution

## Core Principles

### I. Monorepo Architecture

This project is a monorepo managed by Nx. All code resides in a single repository, organized into applications (`apps`) and libraries (`libs`).

- **`apps`**: Contain deployable applications (e.g., the NestJS API, the Angular client).
- **`libs`**: Contain reusable code (e.g., UI components, shared business logic, data models).
- **Rationale**: Promotes code sharing, simplifies dependency management, and allows for atomic commits across related projects.

### II. NestJS Backend

The backend API is built with NestJS.

- **Structure**: Adhere to the standard NestJS architecture (modules, controllers, services, DTOs).
- **Data Validation**: Use `class-validator` and `class-transformer` for all incoming and outgoing data.
- **API Documentation**: All endpoints must be documented using Swagger/OpenAPI.
- **Rationale**: Provides a robust, scalable, and maintainable structure for the backend.

### III. Angular Frontend

The client-side application is built with Angular.

- **Structure**: Adhere to the standard Angular architecture (modules, components, services).
- **Component Design**: Components should be small, focused, and reusable. Use `@angular/material` and `bootstrap` for UI consistency.
- **Internationalization**: All user-facing strings must be internationalized.
- **Rationale**: Ensures a consistent and high-quality user experience.

### IV. Prisma for Database

All database interactions must be handled through Prisma.

- **Schema**: The single source of truth for the database schema is `prisma/schema.prisma`.
- **Migrations**: All schema changes must be performed via Prisma Migrate.
- **Client**: Use the generated Prisma Client for all database queries. Direct database access is forbidden.
- **Rationale**: Ensures type-safe database access and a clear migration path.

### V. Observable-Based State Management

Client-side state is managed using `@codewithdan/observable-store` and RxJS.

- **Store**: The store should be the single source of truth for client-side state.
- **Observables**: Components should subscribe to observables to get state updates.
- **Rationale**: Provides a predictable and reactive way to manage application state.

### VI. Consistent Code Style

Code style is enforced by Prettier and ESLint.

- **Formatting**: All code must be formatted with Prettier before committing.
- **Linting**: All code must pass ESLint checks.
- **Rationale**: Improves code readability and maintainability.

### VII. Reusable Libraries

Shared functionality must be placed in existing libraries within `libs`.

- **`libs/common`**: For shared code between the frontend and backend.
- **`libs/ui`**: For shared frontend components and styles.
- **No New Libraries**: New libraries should not be created. All reusable code must be placed within the existing `libs/common` or `libs/ui` libraries.
- **Rationale**: Promotes code reuse, reduces duplication, and maintains a simple library structure.

### VIII. Modern and Consistent UI

The user interface must be modern, clean, and visually consistent with the existing application.

- **Style**: Follow the style of the existing app pages and adhere to Material Design principles.
- **Components**: Use existing components from `@angular/material` and `bootstrap` whenever possible to maintain consistency.
- **Rationale**: Ensures a high-quality, predictable, and aesthetically pleasing user experience.

## Governance

- This constitution is the single source of truth for development practices in this project.
- All pull requests must adhere to the principles outlined in this document.
- Amendments to this constitution must be proposed via a pull request and approved by the project maintainers.

**Version**: 2.1.1 | **Ratified**: 2025-11-02 | **Last Amended**: 2025-11-05
