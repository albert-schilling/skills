# Nx monorepo

Applies to repos with an `nx.json`.

## Rules

- Apps live in `apps/`, libs in `libs/`, repo scripts in `tools/`. Apps import from libs only. Libs never import from apps.
- Every TS project gets a `type:` tag (`app`, `lib` or `tool`) and a `scope:` tag (`shared` or one per client, for example `web`, `mobile`). Clients may use `shared`, never each other. The Nx module boundaries rule in `.oxlintrc.json` enforces it.
- Nx settings (name, tags, extra targets) go in each project's `project.json`, never in the `nx` field of `package.json`.
- No Nx Cloud. CI keeps the Nx cache with GitHub's cache (`NX_CACHE_DIRECTORY: .nx/cache`).
- pnpm workspace. Versions shared by several projects live once in the `catalog` of `pnpm-workspace.yaml`. Projects reference them as `"catalog:"`.
- Node and pnpm versions are pinned in `.node-version` and the `packageManager` field of `package.json`.
- pnpm installs only versions at least 7 days old (`minimumReleaseAge: 10080`), to dodge hijacked releases, which are usually caught within days. For an urgent security fix, add that exact version to `minimumReleaseAgeExclude` and remove it again later.
- No dependency runs install scripts by default. Each one is listed in `allowBuilds` in `pnpm-workspace.yaml`, as `false` unless it needs its script, with a comment why.
- Pre-commit hook with Lefthook on staged files only: oxfmt, then oxlint with `--fix` (piped, so oxlint sees formatted files), plus the formatters of other languages in parallel. Fixed files are re-staged. Remaining lint warnings block the commit.

## Findings

- Nx minor and major updates ship code migrations that only `nx migrate` runs. Update them with `nx migrate <version>` (at least 7 days old), `nx migrate --run-migrations`, then delete `migrations.json`. Dependabot only takes Nx patches.
- A package script whose name is an Nx command (`migrate`, `release`, `graph`, …) can't be run as `pnpm nx <name> <project>`: Nx runs its own command. Name targets so they don't shadow one.
- Nx counts a file towards no project unless it lies under a project's folder, so a change only to such a file triggers no affected target. Make the folder a project without targets and add it to `implicitDependencies` where a check depends on it.
- `nx affected` in CI needs the full git history (`fetch-depth: 0`) and `nrwl/nx-set-shas` to find the last green commit on main. That action needs `actions: read`.
- `nx` and `lefthook` need no install script: Nx's only updates the Nx Cloud client, lefthook's only runs `lefthook install`, which the `prepare` script already does.
