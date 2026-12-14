# Rust

Applies to repos with a `Cargo.toml`.

## Rules

- A Cargo workspace at the repo root. Crates are listed one by one in the root `Cargo.toml`, since `apps/` and `libs/` mix Rust and TS.
- Each crate has a `project.json` with thin Nx targets that call cargo: `build`, `test` (cargo-nextest) and `lint` (clippy). Formatting, cargo-deny and cargo-machete run for the whole workspace through root `package.json` scripts.
- The toolchain is pinned in `rust-toolchain.toml`.
- rustfmt with defaults, clippy with `pedantic` as warnings.
- Install cargo tools with `cargo install --locked` at fixed versions at least 7 days old. CI installs the same versions as prebuilt binaries with `taiki-e/install-action`.
- Dependencies use permissive licenses only. The allow list lives in `deny.toml`, checked by cargo-deny.
- Functional core, imperative shell: domain rules are pure functions in library crates. No I/O, no async, no clock. Time comes in as an argument.
- Files and modules are snake_case, following the Rust API Guidelines.
- When the server's types are the API's source of truth, ts-rs generates the TypeScript. Enums use serde's tagged form, so they become discriminated unions.
