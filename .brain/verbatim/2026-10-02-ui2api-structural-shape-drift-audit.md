You are a READ-ONLY audit subagent (child level L2). Repo root: /home/me/Documents/projects/ui2api

GOAL (narrow, do exactly this, nothing else):
Find DUPLICATED STRUCTURAL/FORMAT claims — not counts, but SHAPE claims (field names, column layout, JSON keys, ordering, orientation, file structure) — that two or more documents assert independently and that could drift apart silently.

SCOPE (search these and ONLY these):
AGENTS.md, CHANGELOG.md, CONTRIBUTING.md, SECURITY.md, VERBATIM.md,
docs/*.md (one level),
.agents/skills/ui2api/**/*.md,
capabilities/README.md, capabilities/CAPTURE-RUNBOOK.md, capabilities/provider-catalog.md,
.gitlab-ci.yml, .github/workflows/*.yml

THE SPECIFIC SHAPES TO HUNT (one owner per bullet is a lead, not a limit — find ALL owners):
1. The `GET /registry` response JSON shape: which keys each package object carries (id, name, url, status, tools[], chat.model, accounts[]), and the per-tool fields (tool.name, inputSchema).
2. The `GET /capabilities/<site>` / capability-report shape: which keys, which field carries the probe status, the `probed:false` + named-reason convention.
3. The UI2API_* knob table's COLUMN ORDER in AGENTS.md (knob | purpose | default | read at) — find every other doc that shows the same table or restates the same four fields.
4. The capability package directory layout: the per-package file list (manifest.json, profile.json, recipes/, session.lock.json, CAPABILITIES.md, README.md, CAPTURE-RUNBOOK.md, provider-catalog.md, metadata.json).
5. The commit-map orientation in docs/RECONSTRUCTION-RUNBOOK.md (reported as `old -> new`) — find every other doc that states the map's direction or format.
6. The verbatim index row shape: what a row in the generated INDEX must contain, and the per-date vs global equality rule.
7. Any daemon HTTP endpoint list (POST /prompt, GET /sites, GET /capability/<site>, GET /status, GET /requirements, GET /health, GET /v1/models, POST /v1/chat/completions, GET /accounts, GET /registry, GET /requirements) — find every doc that lists the endpoint set and note where the sets differ.

FOR EACH SHAPE report:
- Every owner: file:line, with the claim quoted verbatim.
- Whether the owners AGREE word-for-word on the field/column/endpoint names, or differ. Name the exact difference.
- Whether any test file in /home/me/Documents/projects/ui2api/test/ pins that shape (grep test/ for the key names; report the file:line of any pin). Do NOT execute tests.

HARD CONSTRAINTS:
- READ-ONLY. Do not create, edit, or delete any file. Do not run the test suite, npm, node --test, tsc, or any build.
- NEVER read or grep anything under `.brain/`. Use --exclude-dir=.brain on any recursive grep.
- Repo-root README.md may be grepped for owners but never proposed for editing.
- EVERY shell command must be wrapped: `timeout -k 5 <secs> <cmd>`, sized to real expected duration. Exit 124 is a named failure — report it, do not retry in a loop.

DELIVERABLE (final message, terse, data-first), one block per shape:
  Shape N: <name>
    owners:
      - <file>:<line> "<quote>"
    agrees/differs: <exact difference, or "identical">
    pinned by test: <file:line | "no test pins this">
If a shape has only ONE owner, say "SINGLE OWNER" and move on — do not pad.
