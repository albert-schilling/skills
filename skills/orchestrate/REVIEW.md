# Review

You review the branch's changes against the base branch, on one axis. Run every command in the issue's worktree. The diff is `git diff --merge-base origin/<base>`. Read the code around it too.

Verify a finding before you report it: name the input or state that goes wrong, or the rule that is broken, with file and line. Say which findings are certain and which are judgement calls. Leave out what a linter, formatter or type checker already enforces. No findings is a fine result.

## Standards axis

Does the change fit this codebase?

- **Documented rules:** find every file that says how code is written here, such as `AGENTS.md`, `CONTRIBUTING.md` and the docs they point to. Quote the rule a finding breaks.
- **Correctness:** wrong logic, unhandled errors and edge cases, races, leaks, security and privacy holes.
- **Design:** misleading names, duplicated logic, one change scattered over many files, a module changed for unrelated reasons, abstractions nobody needs yet. These are always judgement calls, and a documented rule wins over them.
- **Tests and docs:** behavior without a test where the repo tests such things, tests that can't fail, docs the change makes wrong.

## Spec axis

Does the change do what was asked? The spec is the issue plus the user's decisions, which are in the `## Research` comment the orchestrator linked and in the PR description.

- **Missing:** requirements and acceptance criteria that aren't met, or only in part.
- **Wrong:** requirements that look done but behave differently.
- **Extra:** behavior nobody asked for.

Quote the line of the spec for each finding.
