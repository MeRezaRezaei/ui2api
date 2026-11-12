Repo: /home/me/Documents/projects/ui2api. Do NOT commit, do NOT run `git add`. Do NOT run `deploy.sh`, do not restart services, do not write to `data/`. NESTING: you may spawn your own subagents (depth <= 5) — e.g. one per doc class. Work bounded — ~25 tool calls each.

## FILE OWNERSHIP
You own `test/doc-rot-truth.test.ts` ONLY. You REPORT every fix you find; you do not apply
them except in files nobody else owns. Do NOT touch any `src/**` file, `scripts/**`,
`.brain/**`, `AGENTS.md`, `README.md`, `package.json`, or CI config.

## THE FRICTION, and the worst instance is one I created an hour ago
This repo's own doctrine says: *"a 'passing' criterion is only as good as how broadly it is
measured."* Documentation rot is the same failure in prose, and it is demonstrably active
here — the gates catch numeric claims, not narrative ones.

**The worst live instance, in a file I just wrote:**
`scripts/ops/units/ui2api-api.service` lines 12-27 are a comment block that argues at
length for `User=me` — *"the vault belongs to the operator… Running the API as `ui2api`
cannot read them"* — sitting DIRECTLY ABOVE `User=ui2api` on line 28. The comment is now
**measurably false** and it will actively mislead the next reader into reintroducing the
exact incident it describes. A comment that argues for a decision the file no longer makes
is worse than no comment, because it is trusted.

Other known/ suspected instances to CHECK (verify, do not assume):
- `AGENTS.md` — a 62-row env-knob table; several rows cite `src/**` files and line numbers
  that have since moved. Is any row now pointing at the wrong file or a stale purpose?
- `docs/DEPLOY.md` — written today. Does anything in it now contradict the code? It
  documents `ui2api vault tighten`, a unit-user change, and a dry-run flag.
- `.brain/PRODUCTION_READINESS.md` — criterion evidence cells. Two were corrected earlier;
  are the others still true?
- `docs/STEALTH.md`, `docs/VISION.md`, `README.md` — claims about the registry, install
  commands, site counts, and the 22-model surface.

## YOUR TASK
1. **Build `test/doc-rot-truth.test.ts`** — a gate that catches NARRATIVE rot, not just
   numeric rot. It must be derived from the code, never a hardcoded snapshot. Highest-value
   assertions, in priority order:
   - **No unit file argues for a value it does not set.** Parse each `scripts/ops/units/*.service`,
     and for every `User=`, `Environment=KEY=VALUE`, `ExecStart=`, assert the surrounding
     comment block does not state a DIFFERENT value for that same key. This one assertion
     would have caught the `User=me` comment today.
   - **No doc names a command the CLI does not dispatch** (an existing gate covers
     `docs/`; extend the idea to `scripts/ops/*.sh` and the unit `ExecStart` paths — every
     `ExecStart` must reference a file that exists in the repo or on the box).
   - **No doc claims a knob that no code reads, and no code reads a knob no doc names**
     (the env-knob table already does this for `AGENTS.md`; check `docs/DEPLOY.md` too).
   - **No doc claims a path/port that contradicts the unit files or the deploy script**
     (ports, data dir, install target).
   - anti-vacuity: the gate must FAIL if it is handed an empty file set or if its checks are
     stripped — show the red.
2. **REPORT every rot instance you find**, with `file:line`, the stale text, and the exact
   correct replacement derived from the code. Rank them by how badly they would mislead a
   reader. **Do not fix files owned by other agents** — the unit file is contested right now.
3. Be precise about what is genuinely fine. A doc-rot gate that cries wolf on accurate docs
   gets deleted, so prove each finding before reporting it.

## RULES
- Every finding must be verified against the code, not inferred. If you cannot prove it is
  stale, say "unverified" and do not report it as a defect.
- `npm run typecheck` must stay at 0 errors. Do not edit any tsconfig.
- Do not run the full suite (CI runs it in the background).

## REPORT BACK
- Lead with the ranked list of rot instances, worst first, each with `file:line` and the
  corrected text.
- Your gate: `tests`/`pass`/`fail` + the anti-vacuity red.
- Explicitly: which docs you checked and found CORRECT, so the coverage claim is honest.
- Real counts, both tsc results.
