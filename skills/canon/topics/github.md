# GitHub

Applies to every repo: CI workflows and Dependabot.

## CI

- Runs on every pull request and every push to main. A new push to a PR cancels its older run (`concurrency` on `github.ref`).
- `permissions` are set per workflow, read-only by default.
- Each job has a `timeout-minutes`.
- Actions are pinned to commit SHAs with a `# vX.Y.Z` comment, at versions at least 7 days old.
- Jobs share one composite setup action (`.github/actions/setup`): Nx cache, pnpm, Node from `.node-version`, `pnpm install --frozen-lockfile`, `nrwl/nx-set-shas`. The cache key includes the job name, so parallel jobs don't overwrite each other.
- The `checks` job runs `pnpm validate`. Its `ci` configuration turns lint warnings into errors.
- End-to-end tests run in their own job, installing browsers only when a web project is affected. On failure, the report is uploaded as an artifact.
- Values that differ per environment live in the GitHub environment's variables, not in the workflow.

## Dependabot

- Weekly updates for `github-actions`, `npm` and every other ecosystem in the repo (for example `cargo`, `gradle`).
- `cooldown: default-days: 7`, matching pnpm's `minimumReleaseAge`. Security updates ignore the cooldown.
- Minor and patch updates are grouped per ecosystem. Majors get their own PR.
- `github-actions` covers `/` and `/.github/actions/*`: composite actions need their own folder entry.
- Ignore what another tool updates: Nx minors and majors (`nx migrate`, see `nx-monorepo`), Expo-managed packages (`expo install`, see `expo`).

## Findings

- An invalid workflow starts no jobs and shows only a failed run with nothing in it. Before pushing a workflow change, check that it parses with a YAML parser, then look at the CI run.
- Dependabot keeps SHA pins and updates the `# vX.Y.Z` comment next to them.
