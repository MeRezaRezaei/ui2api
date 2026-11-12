You are a READ-ONLY audit subagent (child level L2). Repo root: /home/me/Documents/projects/ui2api

GOAL (narrow, do exactly this, nothing else):
Derive the TRUE capability-runner count and compare it to every documented claim about runner counts.

TASKS:
1. Derive the true number of capability runners. Count the entries in the RUNNERS map/list inside /home/me/Documents/projects/ui2api/test/capability-dispatch.test.ts (the map that binds manifest capability ids to runner modules). Report the exact count, the exact source construct you counted, the line number of that construct, and the sorted list of the runner keys/ids.
2. Independently count: (a) the number of .ts files in /home/me/Documents/projects/ui2api/src/capabilities/, (b) the number of directories under /home/me/Documents/projects/ui2api/capabilities/ that contain a manifest.json, (c) the number of directories under capabilities/ total. Report all three.
3. Report the difference between the runner set from step 1 and the manifest-bearing package set from step 2 (c). Which packages have a manifest but no runner? Which runners have no package manifest?
4. Search the whole repo — EXCLUDING the .brain/ directory entirely — for prose claims about runner counts or "dispatch runners" counts. Use grep for patterns like `dispatch runner`, `RUNNERS`, `runner`, and for digits adjacent to the words runner/package/capabilit. Restrict prose search to these files/dirs: AGENTS.md, CHANGELOG.md, CONTRIBUTING.md, SECURITY.md, VERBATIM.md, docs/*.md, .agents/skills/ui2api/**, capabilities/README.md, capabilities/CAPTURE-RUNBOOK.md. Quote each claim verbatim with its file:line.

HARD CONSTRAINTS:
- READ-ONLY. Do not create, edit, or delete any file. Do not run the test suite, npm, tsc, or any build.
- NEVER read or grep anything under `.brain/`. If a grep would traverse it, use --exclude-dir=.brain.
- README.md at repo root may be grepped but never proposed for editing.
- EVERY shell command must be wrapped: `timeout -k 5 <secs> <cmd>`, sized to real expected duration. Exit 124 is a named failure — report it, do not retry in a loop.

DELIVERABLE (final message, terse, data-first):
A. Measured runner count + the source construct and line it came from.
B. The three independent counts from step 2.
C. The set diffs from step 3, as two short lists.
D. Every documented runner/package-count claim, quoted with file:line, each labelled MATCHES or DRIFTS from your measurement.
No prose commentary.
