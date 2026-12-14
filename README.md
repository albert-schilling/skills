# skills

Agent skills I use across my repos.

- **canon**: shared conventions for agents, docs, CI, Dependabot and tool configs, one topic per part of a stack. `/canon` brings canon updates into a repo and asks about each conflict.
- **canonize**: `/canonize` finds conventions a repo added since its last canon update and files the ones worth sharing as an issue here.

## Install

```sh
npx skills add albert-schilling/skills --skill canon --skill canonize -p -y
```

Then run `/canon`.
