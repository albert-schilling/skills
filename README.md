# skills

Agent skills I use across my repos.

- **canon**: shared conventions for agents, docs, CI, Dependabot and tool configs, one topic per part of a stack. `/canon` brings canon updates into a repo and asks about each conflict.
- **canonize**: `/canonize` finds conventions a repo added since its last canon update and files the ones worth sharing as an issue here.
- **orchestrate**: implements GitHub issues or an epic with subagents that research, implement, simplify and review, up to three issues at once. Each issue ends as one PR, which you review and merge. The orchestrator merges only when you ask it to.
- **research**: answers questions from primary sources, with a link for every claim. Works alone, and `orchestrate` uses it before it implements.

## Install

```sh
npx skills add albert-schilling/skills --skill canon --skill canonize -p -y
```

Then run `/canon`.

`orchestrate` and `research` need nothing else from the repo they are installed in, and work with any agent that supports [Agent Skills](https://agentskills.io):

```sh
npx skills add albert-schilling/skills --skill orchestrate --skill research -p -y
```

Then ask your agent to implement one or more issues, or an epic.

`orchestrate` uses Claude Code's `simplify` skill where it is available, and its own checklist elsewhere. `research` started from the skill of the same name in [mattpocock/skills](https://github.com/mattpocock/skills). Installing one replaces the other.

## License

[MIT](LICENSE)
