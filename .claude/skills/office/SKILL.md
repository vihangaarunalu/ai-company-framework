---
name: office
description: Open the 3D office that shows the company's teams and projects. Use when the user types /office or asks to see or walk through the office.
---

1. If this is a cloud session, the user cannot open a localhost page from it. Say
   so, and give them the command to run in this folder on their own computer:
   `node office/server.js`. Then stop.
2. If http://localhost:4321/company.json already answers for this company, give
   the link. Otherwise start `node office/server.js` in the background. If the port
   is busy, use another one with the `PORT` variable. If Node.js is missing, say
   that it comes from https://nodejs.org.
3. Check that the page answers, then give the link and say: choose **Walk around**,
   W A S D to walk, the mouse to look, E to use a computer.
4. Leave it running until the user asks to close it. Close only the one you started.
