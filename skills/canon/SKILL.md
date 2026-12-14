---
name: canon
description: Update this repo's conventions, CI and tool configs to the latest canon, asking about each conflict.
disable-model-invocation: true
---

# Canon

The canon is the shared set of conventions for all repos. It lives in `topics/`, one file per part of a stack. The repo owns its own copy of the conventions and may deviate from the canon. This skill brings new canon content into the repo and asks the user wherever it conflicts with what the repo already has.

Ask one question at a time, with your recommended answer, and wait for the answer.

## 1. Update the canon

Run `npx skills update canon -p -y`. The canon is installed in `.agents/skills/canon/`.

- **Changed:** `git diff -- .agents/skills/canon` shows what changed since the repo last applied the canon. That diff is the work for step 3.
- **Unchanged:** tell the user the repo is up to date and stop.
- **First run** (the canon was not installed before, so there is no diff): the whole canon is new. Compare every rule in the matching topics against the repo.

## 2. Scan the repo

Pick the topics that match the stack. Every repo gets `general`, `github` and, with an `nx.json`, `nx-monorepo`.

| Found in the repo                                    | Topics                      |
| ---------------------------------------------------- | --------------------------- |
| `tsconfig.base.json` or `.ts` sources                | `typescript`                |
| `react` in a `package.json`                          | `react`                     |
| A Vite app                                           | `web`                       |
| `expo` in a `package.json`                           | `expo`                      |
| `Cargo.toml`                                         | `rust`                      |
| `build.gradle.kts` or a Kotlin/Spring ADR            | `kotlin-spring`             |
| Postgres in `docker-compose.yml`, an ADR or migration | `postgres`                  |

A repo without code yet decides its stack in its ADRs: read them. Tell the user which topics you picked and why, and go on unless they object.

Then read the repo's conventions: `AGENTS.md`, `docs/conventions/`, and the files a changed rule is about (workflows, `dependabot.yml`, `lefthook.yml`, `.oxlintrc.json`, `pnpm-workspace.yaml`, …).

## 3. Update the conventions

Go through each changed rule and finding of the picked topics. Changes to topics the repo did not pick are skipped.

- **New, no conflict:** apply it. Rules go into `docs/conventions/<topic>.md`, word for word unless the repo's setup needs a local adaptation. Rules about config files also change those files.
- **Conflict:** the repo already decided it differently. Show both versions and ask: keep the repo's, adopt the canon's, or merge. Apply the answer.
- **Removed from the canon:** ask whether to remove it from the repo too.

Rules only this repo has go into `docs/conventions/project.md`. `AGENTS.md` follows the shape in `topics/general.md`.

Done when every changed rule has been applied, kept or rejected by the user.

## 4. Suggest skills

Only when the update changed the **Recommended skills** list in `topics/general.md`, or on the first run: list the recommended skills missing from `skills-lock.json`, with the install command. Install nothing.

## 5. Suggest a commit

Run `pnpm validate`, or the repo's equivalent if it has none yet. Write a commit message for the whole change (canon update plus applied conventions) into `commit.md` if the repo uses one, else show it. Ask whether to commit and push.
