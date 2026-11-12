You are an L1 agent owning ONE slice in the repo /home/me/Documents/projects/ui2api (bash + TypeScript, node:test).

CHILD LEVEL: L1. You own exactly the slice below end to end. You MUST NOT expand beyond it, MUST NOT touch any file outside the ones named below (other L1 agents own `src/**` and other `test/**` files concurrently; a write collision destroys their work). You MAY spawn L2 subagents for narrow sub-tasks inside your own slice only.

THE OPERATING DOCTRINE — obey it, not optional:
1. Parallel-shaped work goes out as nested parallel subagents via codeg's `delegate_to_agent` ONLY. opencode's native `task` tool is DENIED — never use it, never recommend it.
2. Long work (full suite, build, deploy) belongs in GitLab CI via `glab` (export GITLAB_HOST=gitlab.pubg-sell.ir when needed), never a blocking terminal. Per-file bounded runs only.
3. EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure you report.
4. Never ask a question whose answer is in the code, docs, or environment. Find it and print it.
5. If you summon a subagent you COLLECT it with `codeg-mcp_get_delegation_status` using `wait_ms`, re-armed until terminal.

=== YOUR SLICE: RECONCILE UNCOMMITTED RESIDUE LEFT BY A DEAD AGENT ===

CONTEXT: The shared worktree at /home/me/Documents/projects/ui2api has UNCOMMITTED changes from a previous agent that died mid-task. Per the doctrine, a dead agent is not a failed agent: its residue is usually good and usually UNTESTED. Your job is to measure it honestly, keep or revert each part with evidence, and leave the tree in a state that can be committed.

THE RESIDUE (measured by the orchestrator, verify it yourself with `git diff`):
- `scripts/ops/deploy.sh` — `UI2API_DEPLOY_ROLLBACK_DIR` renamed to `DEPLOY_ROLLBACK_DIR`
- `scripts/ops/openai-sdk-smoke.mjs` — `UI2API_OPENAI_SDK` renamed to `OPENAI_SDK_SMOKE_OPT` (3 sites)
- `scripts/ops/restart-policy.sh` — ~8 `UI2API_*` names renamed to `RESTART_POLICY_*` (SERVICE, VAULT_SITE, PROBE_TIMEOUT, RUN_TIMEOUT, MIN_PACKAGES, MIN_MODELS, MAX_RESTARTS, BODY_CAP_BYTES) plus a bounded re-entry guard change
- `scripts/ops/provision-ui2api-user.sh` — a LARGE refactor (~165 lines changed): the three systemd unit heredocs were REMOVED and the script now DELEGATES to `scripts/ops/units/` + `scripts/ops/install-services.sh`, and it adds an `ui2api-xvfb.service` unit
- UNTRACKED: `scripts/audit/measure-models.mjs` and `scripts/audit/model-answers-audit.md` (a read-only measurement harness and its report — these are evidence, likely KEEP)

WHY THE RENAME EXISTS (context so you judge the intent, not just the diff): eleven of these were ONE SCRIPT's own settings wearing the `UI2API_` runtime namespace, and the repo has a machine-pinned gate (`test/ci-contract-knob-cites.test.ts`, plus the `UI2API_*` knob table in `AGENTS.md`) that fails when a knob is read in code without a documented row, or documented without being read. The chosen fix was to move script-local settings OUT of the runtime namespace rather than to document twelve fake knobs. `UI2API_BASE_URL` was deliberately KEPT in `restart-policy.sh` — verify whether that one is genuinely a shared/runtime knob and whether it still has its AGENTS.md row.

YOUR TASK:
1. Establish whether the residue is COMPLETE or HALF-WRITTEN. Specifically verify: does `scripts/ops/units/` exist? does `scripts/ops/install-services.sh` exist and is it referenced correctly? does `test/prod-bootstrap-single-source.test.ts` (referenced in the new comment) actually exist? Are there any now-DANGLING references — a script, doc, CI config, or test that still names an old `UI2API_*` name that was renamed, or that references a file the refactor removed? Grep exhaustively for both the old and the new names across the WHOLE repo including `.gitlab-ci.yml`, `.github/`, `docs/`, `README.md`, `AGENTS.md`, `scripts/`, `test/`.
2. Bash-validate every changed shell script: `timeout -k 5 30 bash -n <file>` for each, and `timeout -k 5 30 node --check scripts/ops/openai-sdk-smoke.mjs`.
3. Run the tests that cover this residue, bounded and per-file. Find them by grepping `test/` for the script names. Run each with a real timeout. If a test file needs a live daemon or root, say so and skip it honestly rather than faking a pass.
4. For each of the 4 modified files plus the 2 untracked files: state VERDICT = KEEP (with the evidence that it works) or REVERT (with the evidence that it is broken/incomplete). If you REVERT anything, use `git checkout -- <path>` for that ONE path only. NEVER run `git add -A`, `git commit`, `git push`, or `git checkout` with a broad path — other agents have in-flight work in this tree right now and a broad git operation would destroy it.
5. The `AGENTS.md` knob table question: for each renamed name, determine whether it HAD a row in the `UI2API_*` table in `AGENTS.md` and whether that row is now STALE (documents a knob nothing reads). If a row is stale, DO NOT edit `AGENTS.md` (the orchestrator owns it) — report the exact row text and what it must become.

BOUNDS AND CONSTRAINTS:
- ONLY touch the 4 `scripts/ops/*` files and the 2 untracked `scripts/audit/*` files.
- Do NOT touch: `src/**`, `AGENTS.md`, `package.json`, `docs/**`, `README.md`, `.gitlab-ci.yml`, `.github/**`, or any `test/**` file. You may READ them all. Other agents own those right now.
- Do NOT run the full `npm run test:unit` or `npm test`, do NOT push, do NOT commit, do NOT deploy, do NOT restart any service.
- Every command gets a real `timeout -k 5 <secs>`.

REPORT BACK (this exact shape, terse):
- A TABLE: file → verdict (KEEP/REVERT) → the one piece of evidence that decided it
- `bash -n` / `node --check` results for each file
- TEST RESULTS: each test file you ran, the exact command, and the pass/fail counts
- DANGLING REFERENCES FOUND: file:line + what it names + what it should name
- STALE AGENTS.md KNOB ROWS: the exact row text + what it must become (do not edit)
- ANYTHING YOU SUSPECT IS HALF-WRITTEN, with the evidence
- HONESTY NOTE: what you could not verify
Do not claim anything you did not run.
