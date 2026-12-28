# Build on it

## Add a team in one minute

Create `.claude/agents/support.md`:

```markdown
---
name: support
description: Customer Support team. Use to answer user questions and to find what confuses people.
model: sonnet
tools: Read, Grep, Glob
---

You are the Customer Support team. Answer only from the project's files. If the
answer is not there, say so and report the gap.
```

Load the office again. Customer Support has a desk.

![Nine teams in the office after four team files were added](more-teams.png)

Add a line to the team table in `CLAUDE.md`, so the Chief of Staff knows about it.

## Change the office

Everything is in `office/office.js`:

| To change | Look for |
|---|---|
| Colours of walls, floor, clothes and hair | `LOOK` |
| Walls, windows, board, plants and shelf | `room()` |
| What a person looks like | `person()` |
| What stands on a desk | `desk()` |
| What a click shows | `pages` and `showTeam()` |

`office/company.js` turns the text files into data. `office/server.js` is reachable
only from your own computer and changes nothing. Keep it that way, or add a login.

## Ideas, from small to large

- [ ] A second room for your own kind of work, such as a lab or a studio
- [ ] Walk through the office in first person
- [ ] A desk light that is on when a team's last report found a problem
- [ ] A meeting table that shows two teams' different answers, for you to choose
- [ ] Live status from Claude Code hooks, so a person really types when that team
      works. Show only what really happens
- [ ] A usage board, so one job cannot eat your whole plan
- [ ] Voices for the reports

If you build one, open a pull request, or send a link to your own version.
