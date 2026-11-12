You are a READ-ONLY audit subagent (child level L2). Repo root: /home/me/Documents/projects/ui2api

GOAL (narrow, do exactly this, nothing else):
Build a COMPLETE inventory of explicit numeric COUNT claims in a specific documentation set, so another agent can find duplicates.

SCOPE (search these and ONLY these):
AGENTS.md, CHANGELOG.md, CONTRIBUTING.md, SECURITY.md, VERBATIM.md,
docs/*.md (one level, not recursive),
.agents/skills/ui2api/**/*.md,
capabilities/README.md, capabilities/CAPTURE-RUNBOOK.md, capabilities/provider-catalog.md
(.gitlab-ci.yml and .github/workflows/*.yml are handled by a different agent — skip them.)

METHOD:
Grep for explicit count claims using case-insensitive patterns built around a digit immediately followed by a plural noun or a counted noun, e.g. numbers followed by: capability/capabilities, package/packages, site/sites, chat, builtin/built-in, runner/runners, column/columns, row/rows, knob/knobs, env, word/words, class/classes, test/tests, suite/suites, verb/verbs, goal/goals, account/accounts, file/files, path/paths, line/lines, command/commands, flag/flags, endpoint/endpoints, route/routes, module/modules, docs, languages, accounts, days, minutes, MB, KiB.
Also catch the reverse forms ("all N packages", "N/11", "N out of M").
For EVERY hit: report the file, the exact line number, and the FULL sentence or table cell quoted verbatim.

HARD CONSTRAINTS:
- READ-ONLY. Do not create, edit, or delete any file. Do not run the test suite, npm, tsc, or any build.
- NEVER read or grep anything under `.brain/`.
- Repo-root README.md: you may grep it for context but DO NOT include it in the deliverable inventory and do not propose editing it.
- EVERY shell command must be wrapped: `timeout -k 5 <secs> <cmd>`, sized to real expected duration. Exit 124 is a named failure — report it, do not retry in a loop.

DELIVERABLE (final message, terse, data-first):
One flat list, sorted by file then line, of every count claim found, in this exact shape per line:
  <file>:<line> | "<verbatim quoted claim>"
Group by file with a heading. Do NOT judge, rank, deduplicate, or comment — just inventory. If a file has no hits, do not list it. If you find none anywhere, say so plainly.
