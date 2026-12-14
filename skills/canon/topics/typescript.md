# TypeScript

Applies to repos with TypeScript code.

## Rules

- Strict mode, plus `exactOptionalPropertyTypes`. No `any`.
- No type assertions to get past `exactOptionalPropertyTypes`: map `undefined` to the type's own empty value instead (`signal: init?.signal ?? null`).
- TS libs are never built. Their `package.json` exports point at `src`. Type checks run `tsc --build` over project references, which `nx sync` keeps up to date.
- `tsconfig.base.json` uses bundler module resolution, since bundlers run app and lib code. TS that Node runs without bundling (scripts) gets its own tsconfig with `module: nodenext`.
- oxlint for all TypeScript, with type-aware rules. Warnings fail CI. Unused disable comments are errors.
- oxfmt formats all files it supports, including CSS, SCSS and TOML. Stylelint only lints styles.
- Vitest for unit tests.

## Imports

- Each TS package maps `#/*` to its own `src/*` in the `imports` field of its `package.json`. A `#/` path always resolves inside the package of the importing file, also when an app bundles a lib's source. No tsconfig `paths`, no bundler aliases.
- Import from the same folder with `./`, from anywhere else in the package with `#/`. Never `../` (`import/no-relative-parent-imports`).
- Always write the file extension: `#/tree/use-tree.ts`, `./TreeView.tsx`. TypeScript, Node and Metro don't add it for `#/` paths. Renaming `.ts` to `.tsx` means updating the imports (`import/extensions: always`).
- Lib packages export `src` under a custom condition (for example `@<repo>/source`). Every bundler that runs lib code lists that condition (see `web` and `expo`).

## File names

- React component files: PascalCase (`TreeView.tsx`).
- All other TypeScript files: kebab-case (`use-camera.ts`, `touch-api.ts`).
- Route files keep their router's own names (`index.tsx`, `_layout.tsx`, `[id].tsx`).

## Code names

- Module-level constants that are fixed data (lookup tables, limits) are CONSTANT_CASE (`MAX_TOUCHES`). Everything else is camelCase, functions and components included.
- Functions are declarations, not arrow functions assigned to constants (`func-style: declaration`).

## Comments

- Document functions, types and module-level constants with TSDoc (`/** ... */`) above them, so editors show it on hover. Plain `//` comments only inside function bodies and in config files.

## API types

- One side is the source of truth for every type sent between server and clients, and the other side's types are generated from it. Nobody writes API types by hand on both sides.
- JSON fields are camelCase. IDs are strings, since JSON numbers lose precision above 2^53.

## Findings

- A nested `.oxlintrc.json` replaces the root one instead of merging with it. Even with `extends` it loses the root's path-based `overrides`, so per-folder rules go in the root config with paths from the repo root.
- In oxlint, a rule set in a later override replaces the same rule from an earlier one. Repeat the shared patterns in each override.
- oxlint's regexes (for example `no-restricted-imports` `regex` patterns) have no lookahead: a pattern with `(?!…)` silently matches nothing. Use `group` patterns with `!` negation instead.
- oxfmt is beta. If it causes trouble, switch to Prettier, whose output is nearly identical.
