---
name: check
description: Have finished work tested by a team that did not make it. Use before a launch, after a repair, or when the user types /check.
---

What to check, if named: $ARGUMENTS

1. Name the files or the project, and what "finished" means for it. If nobody
   wrote that down, write one sentence and show it.
2. Run the automatic tests first, if there are any. Give the real output.
3. Start one agent that did not make the work: `quality-security`, or `testing`
   for how it feels to a user. Give it the files, the goal and the limits. Tell it
   to try to break the work with its own cases, and to change nothing.
4. Try the worst problem it reports yourself before you repeat it.
5. Report: what holds, what is broken (worst first, with steps), and what nobody
   tested. Do not say "ready" when something important was not tested.
6. Ask whether to repair. The maker repairs, then this check runs again on the
   repaired parts, and each repaired fault gets a test.
