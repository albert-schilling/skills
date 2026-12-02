# Why the Factory looks the way it does

The decisions behind the Factory, settled in November 2026 when it was designed and then moved into this repository. Each one says what was decided and why. The evidence behind the reasons is in the [practitioner research](research/software-factory.md) and the [2026 papers](research/software-factory-papers.md). Where the README and the skills differ from this page, they describe the Factory as it is now.

## Purpose

- **D1 What it is for**: an agent workflow that turns an issue into a merged pull request and produces trust and quality, not only features. Neither a "lights-off" factory without human review nor line-by-line review: it keeps producing and stops the moment it needs a person (Toyota's _jidoka_), and every answer is recorded so the same question isn't asked twice. _Why_: teams that let agents run unreviewed report codebases that degrade within months, while reading every line makes human review the bottleneck.

## Scope

- **D2 Supervised first**: a person starts each run, one issue at a time. Unattended runs and scheduled cleanup agents come later, once the stops and checks have proven themselves. _Why_: standards and trustworthy checks have to exist before automation can lean on them.
- **D3 One issue, one pull request**: small, as the project's size limit sets (`maxChangedLines`). A planner that finds an issue too big stops and proposes a split. _Why_: small changes are what make review, risk grading and reverts cheap.
- **D4 Self-contained**: the Factory uses no third-party skills. It brings its own result format, pull request body and security reviewer. A project may keep other skills for people to use; the Factory doesn't call them. _Why_: a run must behave the same in every project, and an update elsewhere must not change it.

## How a run works

- **D5 The orchestrator delegates**: `/factory <issue>` runs in the main session and starts one phase agent after another, each in its own context. Phase agents can't ask the person themselves, so their questions come back through the orchestrator. _Why_: small, focused contexts follow instructions better than one long session, and a fresh context reviews without the author's assumptions.
- **D6 Fixed phases**: intake → worktree → research → Alignment Document → Stop → tests → implementation → tests, second pass → review → verify → pull request → retro. _Why_: steps enforced by the workflow happen; steps that only an instruction asks for get skipped. Each phase is its own short prompt.
- **D7 Intake checks readiness**: only issues with the ready label, every section of the issue template, and no open dependency enter. _Why_: an unclear or blocked issue wastes a whole run.
- **D8 Research without the issue**: the researcher gets questions derived from the issue, never the issue itself. _Why_: an agent that knows the goal reports opinions instead of how the code works today.
- **D9 The Alignment Document is the one planned Stop**: design, structure outline (signatures, seams with interface comments, vertical slices), test plan (acceptance criterion → test) and Risk Tier, reviewed by the person before any test or code exists. _Why_: a short document reviewed early is cheaper than reviewing a long plan or the finished code, and it catches wrong directions before they cost anything.
- **D10 Stop instead of guessing**: any phase may return `blocked` with numbered questions, each with a recommended answer. The orchestrator asks the person, records the answer where it belongs (the issue, the conventions, the glossary or decision records, or an issue on the Factory), and resumes. _Why_: agents rarely notice on their own when they should ask, so the workflow has to give them a way, and recorded answers make the next Stop rarer.
- **D11 State lives in the issue and the pull request**: the run log, research and Alignment Document are issue comments, edited in place; findings and evidence are in the pull request. No planning files are committed. _Why_: a run can stop and resume in another session, and planning files in the repository go stale and mislead later agents.
- **D12 Git**: one worktree and branch per issue; commits labelled as structural or behavioural. A pull request may tidy only the code it is about to change, in a structural commit before the behavioural one; anything else it notices is filed as an issue. _Why_: separate commits keep each change reviewable and revertible, and filing instead of fixing keeps a pull request within its issue.

## Quality

- **D13 A separate test-writer**: tests are written from the acceptance criteria, at the agreed seams, before implementation, and checked again afterwards for what the code does beyond them. The implementer can't change test files: a hook denies it, and it stops and reports a test it thinks is wrong. _Why_: tests written and editable by the same agent that writes the code are a weak signal; agents delete or weaken tests to make them pass.
- **D14 Reviewers in fresh contexts**: a spec reviewer (does it do what the issue says, and nothing more?) and a standards reviewer (conventions, design red flags, test quality, cheating on tests), plus a security reviewer for High Risk Tier. They commit fixes within the pull request's scope, file what lies outside it, answer every finding, and stop after three rounds. _Why_: review loops between agents don't converge on their own, and comments that a person has to act on cost more than fixes.
- **D15 Model tiers per role**: a strong tier with high effort for the planner, test-writer, reviewers and retro; a fast tier for research and implementation. _Why_: judgment is spent where mistakes are expensive; the implementer works inside a reviewed plan and tests it can't change.
- **D16 One validate command**: the project's `validate` runs what CI runs, and a hook runs it at the end of every agent turn. _Why_: a check the agent has to run by itself gets skipped.

## The person's role

- **D17 Risk Tiers decide what a person reads**: path rules set a minimum tier, the planner may raise it, never lower it, and the person may override it at the Alignment Document. High covers infrastructure, CI workflows, authentication, the database schema and migrations, prompts and content filters, personal data, outgoing messages and the Factory's own files; low covers docs, test-only changes and tooling with no runtime effect. The person reviews every Alignment Document and reads the code of High changes. _Why_: risk-graded review keeps human attention where mistakes are costly; anything that goes wrong is analysed afterwards rather than prevented by reading everything.
- **D18 A person merges**: an agent never merges, and an agent's approval never counts as a person's.

## Learning

- **D19 The harness log**: each pull request records what the agent got wrong and the harness change that prevents it, and each Factory run records its Risk Tier, Stops, review rounds, review time and later reverts or incidents. A revert or incident gets a root-cause entry that ends in a harness change. _Why_: these numbers decide when review can be relaxed, and a fix in the harness stops the same mistake in every later run.
- **D20 Friction is filed, not fixed in passing**: papercuts an agent hit outside its issue become labelled issues, filed only with the person's agreement until the noise is low.
- **D21 The retro**: a fresh agent judges the run from the issue and the pull request alone and proposes harness-log entries, changes to the project's conventions and checks, changes to the Factory itself, and friction. _Why_: the patterns a run used but the conventions don't describe yet are how the conventions grow.

## Where it lives

- **D22 Generic pieces here, project knowledge there**: this repository holds the orchestrator, the result format, the phase agents, the hooks, the config schema and the starting files. Each project owns its config, conventions, issue template, harness log and risk-tier paths, and grows them from its runs. A retro's proposal for a generic piece becomes an issue or pull request here. _Why_: one Factory serves several projects, and no project's specifics leak into it.
- **D23 Neutral pieces, one adapter per coding agent**: the skills describe what to do in neutral terms, and an adapter maps them to a coding agent's tools, formats and hook protocol. The agent definitions and hooks live inside the skill folder because `npx skills` installs only skill folders. Claude Code is the only adapter so far.
- **D24 Setup without manual steps**: `/factory-setup` detects the coding agent and the stack, asks only what it can't find out, writes the starting files, installs the agents and hooks, and creates the labels. Run again, it changes nothing the project owns without asking. With a coding agent the Factory can't support yet, it says what's missing and files an issue here.
- **D25 Tests of the pieces run here**: they check the Factory, not a project, so they run in this repository's CI and aren't added to a project's `validate`.
