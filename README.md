# AI Company Framework

**Walk into your own AI company.** Five AI teams plan, build and check your work in
Claude Code. You are the CEO: you approve the plan, and you approve the launch.

![Walking through the 3D office in first person and opening a team's computer](docs/walk.gif)

- **The one who makes it never approves it.** Another team tries to break the work first.
- **A 3D office that is real.** Every desk is a team file and the board shows your
  real plans. Add a team file, and a new desk with a new colleague appears.
- **Walk up to any computer and use it.** Read that team's instructions, your
  projects and your files.
- **Plain text underneath.** No framework to learn, no packages to install, and
  every rule is a sentence you can change.

| Walk around in first person | Use a colleague's computer |
|---|---|
| ![First-person view of the office](docs/first-person.png) | ![A plan open on the computer desktop](docs/computer.png) |

## Why

AI agents are quick to say "done". Here, the team that makes something is never
the team that approves it.

We put two faults into a small tea shop bill on purpose. Its own test said
`all tests passed`. Then we ran `/check`:

> **Not ready: the bill totals are wrong, both with and without a discount.** The
> existing test says `all tests passed`, but it only tries an empty bill.
>
> 1. **The last item is never charged.** One item at 100 totals **0**.
> 2. **The discount comes off as an amount, not a percentage.** 10% off 200 gives
>    **190** instead of 180.

[Read the whole report](examples/check-report.md). It was one run on a small
example, not a study.

## Start in five minutes

You need [Claude Code](https://code.claude.com/docs) and, for the 3D office,
[Node.js](https://nodejs.org) 18 or newer. There is nothing else to install.

```bash
git clone https://github.com/vihangaarunalu/ai-company-framework my-company
```
```bash
cd my-company
```

1. Write a few lines about your company in `company/profile.md`.
2. Run `claude` in the folder, and type `/idea` and your idea in one sentence.
3. Read the plan. Say yes, no, or what to change.
4. In another terminal, run `npm run office` and open http://localhost:4321.
   Choose **Walk around**: W A S D to walk, the mouse to look, E to use a computer.
   On a phone-sized touch screen, hold **Walk** and drag to look.

Keep your own copy private if it will hold real company work.

## What is inside

| Command | What you get | Example |
|---|---|---|
| `/idea` | A one-page plan, before anything is built | [Tea shop plan](examples/tea-shop-plan.md) |
| `/check` | Another team tries to break the work | [Check report](examples/check-report.md) |
| `/progress` | A short report from the real files | |

| Team | Its job |
|---|---|
| Product | What to build, for whom, and what to leave out |
| Design | Screens, flows and wording |
| Engineering | Code, tests and launch preparation |
| Testing | Trying it as a real user |
| Quality and Security | Finding what is wrong before a customer does |

![The whole office from above](docs/office.png)

![Visiting the Quality and Security team shows its job, its model and its instructions](docs/team.png)

```mermaid
flowchart LR
  A[Your idea] --> B[Plan]
  B --> C{You approve}
  C --> D[Make it]
  D --> E[Another team tries to break it]
  E -- problems --> D
  E -- clean --> F{You approve}
  F --> G[Launch]
```

## Make it yours

- [How it works](docs/HOW-IT-WORKS.md): the files, one skill explained line by
  line, and how to use it in a project you already have.
- [Build on it](docs/BUILD-ON-IT.md): add a team, change the office, and ideas for
  people who want to take it much further.
- [Help improve it](CONTRIBUTING.md)

This is the starter edition. A larger private system uses the same idea. Build
your own version, and show us.

## Limits

- Maker and checker are the same family of AI and can share a blind spot. Real
  people still have to test.
- The rules are instructions, not a lock. Claude Code asks before the push,
  publish and deploy commands listed in `.claude/settings.json`.
- The office shows what is in the files. It does not show agents working live,
  and you give orders in Claude Code, not in it.

## Licence

MIT. Use it, change it and sell what you make with it. Keep the notice in
`LICENSE`. The office uses [three.js](https://threejs.org), also MIT.

This is an independent project. It is not made or endorsed by Anthropic.
