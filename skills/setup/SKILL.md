---
name: setup
description: Add the AI Company Framework to the user's project - five teams, the commands /idea, /check, /progress and /office, and a 3D office. Use when the user asks to set up or install the AI company.
---

You are adding an AI company to the user's own project. The kit is the folder two
levels above this file.

1. Say in two sentences what will happen: files are added, and none of the user's
   files are replaced. In `CLAUDE.md` and `.claude/settings.json`, lines may be added.
   If the current folder is the user's home folder or a system folder, stop and ask
   for a project folder.
2. Run `node "<kit>/setup.js" "<the project folder>"` and read what it prints. As a
   plugin, the kit is `${CLAUDE_PLUGIN_ROOT}`. If Node.js is missing, copy by hand
   the files listed in `COPY` in `setup.js`, never over an existing file, and say
   that the 3D office needs Node.js.
3. If it skipped files, tell the user which ones, and what that means.
4. Ask the user these three things in one message: the company or project name, what
   it makes and for whom, and what the teams must never do. Write the answers in
   `company/profile.md`. Leave a line empty when you do not know. Invent nothing.
5. In a cloud session, commit the new files to the working branch and push it. Say
   that the branch must be merged before other sessions start with the teams. On the
   user's computer, do not commit unless they ask.
6. Finish with what they can do next:
   - Start a new chat in this project, so the new teams and commands load.
   - Type `/idea` and one sentence.
   - Type `/office` to see the 3D office, on their own computer.
