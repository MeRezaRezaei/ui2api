You are lane `l1-daemon-restart-remeasure`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: bring the round-trip measurement onto a daemon running CURRENT code, and record what the four remaining sites actually do. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE SITUATION — measured by me and two lanes, all reproducible
The round-trip gate is honestly RED on four sites: **deepseek, kimi, tencent-aistudio, youtube**. Every one of them fails as a DAEMON fault, not a site failure:

```
POST /prompt {"site":"kimi","prompt":"Reply with exactly: PONG-TEST1"}
  → after ~60s: {"error":{"code":"internal_error","message":"internal error"}}
```

**The likely cause is that the daemon on `127.0.0.1:9797` is running code from before roughly twenty commits** — it predates the `restartBrowser` teardown, the `/v1` body-cap work, the atomic daemon-state write, and several pool changes. `AGENTS.md` names exactly this symptom and its remedy, in its own words: *"promptd on 127.0.0.1:9797 must be restarted with CURRENT code after wiring changes (a stale daemon predates new routes and 404s them while /status still looks live — a lost-direction symptom)."* `GET /status` currently answers fine, which is precisely why the staleness is invisible.

**Do not assume that is the cause — establish it.** Verify the running daemon's code vintage first (e.g. ask it for a route or a field that only exists post-commit, or compare its `/status` shape against current source), and report what you actually found.

## WHAT TO DO
1. **Establish the daemon's vintage** and whether a restart is warranted. Quote the evidence.
2. **Restart `promptd` on CURRENT code** if warranted. This is a documented, reversible operation on this box and it is the whole point of this lane. Notes:
   - `AGENTS.md` documents the daemon contract; read the "Suite gates" and daemon sections before you touch it.
   - The persistent Chrome daemon is separate (`chrome start` / `chrome status`) — **do not kill the Chrome**, and **do not use `chrome stop`**: that command refuses to kill a browser this repo did not start, and losing the operator's Chrome would be a real incident.
   - Start it the way the repo does, with a real timeout, and confirm `GET /health` and `GET /status` answer on the NEW process before measuring.
3. **Re-measure the four sites** with `scripts/audit/record-roundtrip.mjs` (harness write path only — **never hand-edit a row's class, never hand-add a measured row**). For capability surfaces use `--capability <cap> --args '<json>'`.
   - A site that answers → a real `ANSWERS`/`RETURNS-DATA` row. That is the win.
   - A site that is login-gated, challenge-walled, or genuinely does not answer → record its **TRUE class**. That is a correct measurement, not a failure, and it is a legitimate way for the gate to go green.
   - Be considerate: a handful of probes per site, no hammering, stop on a challenge.
4. **If a daemon fault survives the restart, DIAGNOSE it rather than working around it.** `UI2API_DEBUG=1` gives driver/pool logging, and `http.ts` is yours this lane. Find the real cause, fix it if it is small and safe, and if it is not small, report it with the evidence — a *named* blocker is worth more than a workaround. **Do not silence an error to make a measurement pass.**
5. Report the honest final three-way state and whether the gate is green or honestly red.

## HARD CONSTRAINTS
- You may edit `src/prompt/http.ts`, `src/prompt/driver.ts`, and `test/round-trip-record-truth.test.ts` if a real diagnosis requires it. `src/prompt/pool.ts` is **dirty with foreign residue from another lane** — if you must touch it, stage ONLY your own hunk and say so explicitly.
- `capabilities/roundtrip.json` is written **only** by the harness.
- **DO NOT edit `package.json`** (contested). DO NOT edit `src/cli.ts`, `src/runtime/*`, `src/capabilities/*.ts`, `test/error-redaction.test.ts` (mid-edit by another lane; 2 pre-existing `tsc` errors), `test/no-internal-error-echo.test.ts`, `test/capability-untested-critical-path.test.ts`, `test/capability-output-truth.test.ts`, `test/gate-wiring.test.ts`, `test/production-readiness-gate.test.ts`, `test/credential-leak-gate.test.ts`.
- Leave the daemon **running** when you finish — a later measurement needs it. Say what you left running and how it was started.
- Stage explicit paths; re-check `git status --short` before committing; never `git add -A`.

## VERIFICATION — quote the REAL output
Env quirk: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. The daemon-vintage evidence: what you asked it and what it answered, old vs new.
2. After restart: `GET /health` and `GET /status` on the new process, quoted.
3. Per site: the TRUE measured class, quoted from `capabilities/roundtrip.json` (site, capability, class, `probeNonceMatched`/`resultShape`/`rows`, `measuredAt`).
4. The before/after for at least one site that was 500-ing: quote the old `internal_error` and the new outcome.
5. `timeout -k 5 500 node --import tsx --test test/round-trip-record-truth.test.ts test/verification-class.test.ts test/site-status-truth.test.ts test/registry.test.ts test/no-fabricated-traffic.test.ts`
6. `timeout -k 5 300 npx tsc --noEmit` and `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` (`error-redaction` has 2 pre-existing errors — say so and continue if those and only those appear).
7. **ANTI-VACUITY:** the gate must still go RED if a measured row is deleted for a still-claimed site. Prove it, restore byte-identical.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-daemon-restart-remeasure`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `daemon restart + capabilities/roundtrip.json rows + any diagnosis`, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified (the measured rows are the artefact; commit them as soon as they are real). Message style: lowercase, imperative, e.g. `audit: re-measure the four remaining sites against a daemon running current code`.

## REPORT BACK (≤300 words)
- the daemon-vintage evidence, quoted
- what you restarted and how, and confirmation the Chrome was NOT touched
- per site: the TRUE measured class after the restart, quoted
- any surviving fault, diagnosed with evidence, or the named blocker
- the three-way state and **whether the gate is GREEN or honestly RED — if RED, exactly which sites and why**
- the anti-vacuity red
- all tsc + suite exits
- commit sha
- what you left running
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
