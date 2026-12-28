# How it works

The framework is text files that Claude Code reads by itself. The 3D office is a
small extra that shows those files.

```
CLAUDE.md                     the company rules, read at the start of every chat
.claude/agents/*.md           one file for each team
.claude/skills/*/SKILL.md     one folder for each command
.claude/settings.json         commands that Claude Code must ask about first
company/profile.md            who you are; you fill it in
company/decisions.md          what you decided, and why
projects/_template/plan.md    the empty plan that /idea fills in
setup.js, skills/setup/       add all of this to another project
office/                       the 3D office and its computers; they only read
```

## What happens when you type `/idea`

1. Claude Code opens `.claude/skills/idea/SKILL.md` and follows its steps.
2. The main chat is your Chief of Staff. It sends the idea to the `product` team.
   A team is a sub-agent: a separate Claude with its own instructions and an
   empty memory.
3. `product` writes `projects/<name>/plan.md`.
4. The Chief of Staff reads the plan and may send it back. In our tea shop trial
   it did: the first draft proposed a test that cost as much as building the page.
5. It shows you a summary and stops. Nothing is built before you answer.

## A skill, explained

This is the start of `/check`, from `.claude/skills/check/SKILL.md`:

```markdown
---
name: check
description: Have finished work tested by a team that did not make it. Use before
  a launch, after a repair, or when the user types /check.
---

What to check, if named: $ARGUMENTS

1. Name the files or the project, and what "finished" means for it.
2. Run the automatic tests first, if there are any. Give the real output.
3. Start one agent that did not make the work...
```

| Part | What it does |
|---|---|
| `name` | The command you type: `/check` |
| `description` | Also tells Claude when to use it without being asked. In the file, keep it on one line |
| `$ARGUMENTS` | Everything you type after the command |
| The steps | Plain instructions. Say what to do, when to stop, and what to report |

## A team, explained

```markdown
---
name: quality-security
description: Quality and Security team. Use to independently test and review work.
model: opus
tools: Read, Grep, Glob, Bash, Skill
---

You did not build this work, and your job is to find what is wrong with it...
```

- `model` chooses the size of the model. Use a smaller one for simple work.
- `tools` limits what the team can do. This one has no `Edit` or `Write`, so it
  reports faults and does not repair them. `Bash` can still change files, so its
  instructions forbid that too.

## What setup changes in your project

`setup.js` does the copying, whichever way you install. It:

- adds the teams, commands, company files, plan template and office;
- adds the company rules at the end of your `CLAUDE.md`, or makes one;
- adds the push, publish and deploy questions to `.claude/settings.json`;
- replaces nothing, and tells you which of your files it left alone.

To undo it, delete those files and the part of `CLAUDE.md` after
`<!-- ai-company-framework -->`. To update a team later, delete its file and run
setup again.
