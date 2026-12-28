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

## Add it to your Claude

Choose the way you use Claude Code. Every way puts the same files in **your own
project** and never replaces a file you already have.

You need a Claude plan that includes [Claude Code](https://code.claude.com/docs).
The 3D office also needs [Node.js](https://nodejs.org) 18 or newer.

### The easiest way: ask Claude

Open Claude Code in your project folder and paste this:

```text
Run "npx --yes github:vihangaarunalu/ai-company-framework" in this project. Then ask me for my company's name, what it makes and for whom, and what it must never do. Write my answers in company/profile.md.
```

Claude asks before it runs the command: choose **Allow**. It adds the teams and then
asks you about your company.

### On your computer: install the plugin

In Claude Code, type these one at a time:

```text
/plugin marketplace add vihangaarunalu/ai-company-framework
```
```text
/plugin install ai-company@ai-company-framework
```
```text
/reload-plugins
```
```text
/ai-company:setup
```

The plugin stays ready for your next projects: open one and run the last line.

### In the cloud: claude.ai/code

1. Make a new **private** repository on GitHub, with a README, or choose one you have.
2. Open [claude.ai/code](https://claude.ai/code), connect GitHub if it asks, and
   choose that repository.
3. Paste the text from **The easiest way**.
4. Then say `Commit and push this`. Claude saves the files on a branch. Merge that
   branch on GitHub, so every new cloud session starts with your teams.

The cloud runs the teams and commands. To walk through the 3D office, download your
repository and open the office on your own computer.

### With one terminal command

Run this inside your project folder:

```bash
npx github:vihangaarunalu/ai-company-framework
```

## Your first ten minutes

1. **Start a new chat** in your project, so the teams and commands load.
2. **Give an idea:**

   ```text
   /idea A one-page website where a village tea shop shows today's menu
   ```
3. **Read the plan** and answer: yes, no, or what to change. Nothing should be built
   before your yes.
4. **After it is built, have it checked** by a team that did not make it:

   ```text
   /check
   ```
5. **See your company:** type `/office`, open the link, and choose **Walk around**.
   W A S D to walk, the mouse to look, E to use a computer. On a touch screen, hold
   **Walk** and drag to look.

You can also speak normally, for example `Ask the design team to make the menu
easier to read on a phone`.

### If something does not work

| What you see | What to do |
|---|---|
| `/idea` is not found | Start a new chat in the project folder. In the cloud, check that the branch was merged |
| "Port 4321 is busy" | The office is already open, or type `/office` and Claude uses another port |
| `node` or `npx` is not found | Install [Node.js](https://nodejs.org), then open a new terminal |
| The office is empty | Start it from your own project, not from another folder |

Keep your project private if it will hold real company work.

## What is inside

| Command | What you get | Example |
|---|---|---|
| `/idea` | A one-page plan, before anything is built | [Tea shop plan](examples/tea-shop-plan.md) |
| `/check` | Another team tries to break the work | [Check report](examples/check-report.md) |
| `/progress` | A short report from the real files | |
| `/office` | The 3D office, on your own computer | |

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
