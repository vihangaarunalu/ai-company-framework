# AI Company Framework: Starter

Run Claude Code like a small company. You are the CEO. Five AI teams plan, make
and check the work, and nothing is built or launched without your yes.

It is plain text files. No server and no extra software. You need
[Claude Code](https://code.claude.com/docs).

## Why

AI agents are quick to say "done". Here, the team that makes something is never
the team that approves it.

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

## Start in five minutes

1. Copy these files into a new, private folder or repository.
2. Fill in `company/profile.md`.
3. Open Claude Code there and type `/idea` and your idea in one sentence.
4. Read the plan. Say yes, no, or what to change.

| Command | What you get |
|---|---|
| `/idea` | A one-page plan, before anything is built |
| `/check` | An independent team tries to break the work |
| `/progress` | A short, honest report from the real files |

## See it work

We put two faults into a small tea shop bill on purpose. Its own test said
`all tests passed`. Then we ran `/check`:

> **Not ready: the bill totals are wrong, both with and without a discount.** The
> existing test says `all tests passed`, but it only tries an empty bill.
>
> 1. **The last item is never charged.** One item at 100 totals **0**.
> 2. **The discount comes off as an amount, not a percentage.** 10% off 200 gives
>    **190** instead of 180.

It changed nothing, listed what nobody had tested, and asked before repairing.
This was one run on a small example, not a study.

## Limits

- Maker and checker are the same family of AI and can share a blind spot. Real
  people still have to test.
- The rules are instructions, not a lock. Claude Code asks before the push,
  publish and deploy commands listed in `.claude/settings.json`.
- This is the starter edition of a larger private system.

This is an independent project. It is not made or endorsed by Anthropic.

## Licence

MIT. Use it, change it and sell what you make with it. Keep the notice in
`LICENSE`.
