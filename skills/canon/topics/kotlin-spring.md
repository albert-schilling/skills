# Kotlin and Spring

Applies to repos with a Kotlin Spring backend.

## Rules

- Gradle with the Kotlin DSL. Nx reads its tasks through the `@nx/gradle` plugin.
- A Spring Modulith modular monolith.
- **Slices, then layers.** Each module is one top-level package for one part of the domain. Inside it, the usual layers: web (controllers), services, repositories.
- **Public API.** Only types in a module's root package are public: the interfaces and data classes other modules call. Everything in sub-packages is internal. `ApplicationModules.verify()` enforces this in CI.
- **Own tables.** A module only reads and writes its own tables, with no foreign keys or joins between modules' tables. A deliberate exception needs an ADR.
- HTTP endpoints live in the module that owns the use case.
- The backend publishes an OpenAPI spec (springdoc-openapi). Clients generate their typed client from it.
- Enum values are the same `UPPER_SNAKE` strings in Kotlin, JSON and the database.
