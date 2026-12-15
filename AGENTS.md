# AGENTS

Agent skills, installed into other repos with `npx skills add albert-schilling/skills --skill <name>`.

## Responses

Keep responses short: the answer, the key facts and what you need from the user.

## Implementing

- Before implementing, search the web for the current versions and docs of the tools involved.
- Keep the suggested commit message up to date in `commit.md` at the repo root (git-excluded, no Co-Authored-By line). The user reviews and commits.
- Before writing or changing a skill, load the `writing-for-agents` skill.

## Canon

`skills/canon/topics/` is the canon: shared conventions, one file per kind of decision. Design topics (`modular-monolith`, `api`) say what the system looks like, stack topics say how a tool does it. Issues labelled `canon` come from `/canonize` in other repos and propose additions.

- Every change to a topic file shows up as a diff in every repo that runs `/canon`, and each conflicting line becomes a question to the user there. Change wording only when the meaning changes.
- Topic files follow **Writing rules** in `skills/canon/SKILL.md`.
- Rules name tools, not versions.
- When two repos' proposals conflict, ask the user.
