# Simplify

Make the branch's changes simpler without changing what they do. The changes are `git diff --merge-base origin/<base>`, already committed and pushed.

If your agent comes with a `simplify` skill, as Claude Code does, call it and name that diff, because its default may be uncommitted changes only. Otherwise, or if it can't start here, go through the list below yourself. Either way, the rules under [Apply](#apply) hold.

## Look for

Read the whole diff once per point:

- **Reuse:** new code that repeats a helper, component, constant or type the repo, its dependencies or the platform already has. Search for each before you decide.
- **Simplification:** state that can be derived, parameters and options nobody uses, copies with small differences, needless nesting or wrappers, dead code, comments that repeat the code.
- **Efficiency:** repeated work, reads or requests, steps that could run in parallel, listeners and handles that are never released, loading everything to use a part.
- **Altitude:** a special case patched onto shared code where the shared code should change, or a general mechanism built for one caller.

## Apply

- Apply an improvement when it is clear, keeps the behavior and stays inside the issue's scope.
- Report the rest as judgement calls: anything that changes behavior, a public interface or a documented convention, or that needs a larger rewrite.
- Report a bug you come across. Fixing it is the implementer's job.

Done when every changed file was checked for every point, and each find is applied, reported or dropped as not worth it.
