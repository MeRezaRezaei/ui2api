You are lane `l1-youtube-remeasure`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: `youtube` must carry an honest measured row, or a named reason why it cannot. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GOAL
`capabilities/roundtrip.json` has **9 rows**; `youtube` has none. The three-way gate names it:
```
`youtube` holds a complete verified receipt AND publishes a live round-trip claim in
capabilities/README.md, but capabilities/roundtrip.json carries no MEASURED row …
Close it by running `node scripts/audit/record-roundtrip.mjs --site youtube --capability chat`
against a live daemon — never by editing the record by hand.
```
Its last failure predates the SSRF fix, so its TRUE outcome is unknown. **`youtube_search` was
structurally unable to navigate for its entire life** (profile pinned `youtube.com`, runner
navigates `www.youtube.com`, guard requires exact host equality) and that was fixed in `7e3e3a6` — I
then verified live that `youtube_search` returns real rows. But `youtube` is a **capability-only
package with no chat model**, so `--capability chat` is probably the wrong probe for it.

## WHAT TO DO
1. **Establish what youtube actually is.** Read `capabilities/youtube/manifest.json` and
   `capabilities/youtube/profile.json`, then `GET /registry` and `GET /sites` on the live daemon to
   see how the runtime actually serves it. Report: does it have a chat model, and what capabilities
   does it declare? **A capability-only package cannot be probed as a chat site** — say so plainly
   if that is the case.
2. **Measure the surfaces that actually exist.** Use `scripts/audit/record-roundtrip.mjs` with
   `--site youtube --capability <cap> --args '<json>'` for each real capability
   (`youtube_search` at minimum). The harness write path is the ONLY writer of the record — **never
   hand-edit a row's class, never hand-add a measured row.**
   - A surface that returns real rows derives `RETURNS-DATA` — that is the win, and it closes
     youtube's three-way gap legitimately.
   - A surface that is login-gated, challenge-walled, or does not work records its **TRUE named
     class** — that is a correct measurement, not a failure, and it is a legitimate way for the gate
     to stop being red.
   - Be considerate: a handful of probes, no hammering, stop on a challenge.
3. **If youtube cannot be measured at all**, say so with the evidence and record what you could
   establish. A named blocker is a legitimate outcome and far better than a row that does not exist.
   Do NOT write a row for a surface you did not actually exercise.
4. **Watch for the CONTRADICTS verdict.** Three sites now measure a named FAILURE and the gate says
   that CONTRADICTS a `verified` claim. If youtube measures a named failure too, report that plainly
   in your summary — it changes the published claim and I need to see it, not discover it in a diff.

## HARD CONSTRAINTS
- `capabilities/roundtrip.json` is written **only** by the harness. You may edit
  `scripts/audit/record-roundtrip.mjs` if the probe genuinely cannot express youtube's shape, and
  `test/round-trip-record-truth.test.ts` / `test/verification-class.test.ts` if a real gap appears.
- **DO NOT edit `package.json`** (contested — I own registration).
- DO NOT edit `src/runtime/ssrf.ts` or `src/capabilities/youtube.ts` (a lane just landed fixes there),
  `src/prompt/pool.ts` (dirty, foreign residue), `src/prompt/http.ts`, `src/prompt/driver.ts`,
  `src/prompt/registry.ts`, `src/prompt/verification-class.ts`, `src/cli.ts`, `src/runtime/*` other
  than as strictly needed, `src/capabilities/*` other than `youtube.ts`, `scripts/**` other than the
  harness, `README.md`, `capabilities/README.md`, `test/error-redaction.test.ts` (mid-edit, 2
  pre-existing `tsc` errors), `test/no-internal-error-echo.test.ts` (ARMED security gate),
  `test/pool-refusal-truth.test.ts` (just closed by another lane), `test/gate-wiring.test.ts`,
  `test/credential-leak-gate.test.ts`.
- **Do NOT redeploy or restart the daemon.** If a deploy is genuinely required for a `src/` change to
  take effect, say so in your report instead of doing it. Leave the daemon running.
- Never write to `data/**`, never hand-edit `.brain/**` beyond the append-only registry row.
- Stage explicit paths; re-check `git status --short` before committing; never `git add -A`.

## VERIFICATION — quote the REAL output
Env quirk: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit` and `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` (`error-redaction` has 2 PRE-EXISTING errors — say so and continue if those and only those appear). If you touched no TS, say so.
2. What youtube is, per `manifest.json` + the live `/registry` and `/sites` — quoted.
3. The measured row(s) for youtube, quoted from `capabilities/roundtrip.json` (site, capability, class, `resultShape`/`rows` or the refusal code, `measuredAt`).
4. `timeout -k 5 500 node --import tsx --test test/round-trip-record-truth.test.ts test/verification-class.test.ts test/no-fabricated-traffic.test.ts`
   **The gate is RED on four sites by design and that red is not yours to fix.** After your measurement the red should drop by exactly the sites you genuinely measured, and the remaining lines must be the pre-existing CONTRADICTED ones for kimi/tencent/deepseek plus youtube's line either closed or re-worded. **Quote the gate's four lines before and after.** If a site you did not touch changed state, that is a defect — report it loudly.
5. Anti-vacuity if you wrote or changed a gate: reverting your change must turn a pin red. Prove it, restore.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-youtube-remeasure`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `capabilities/roundtrip.json row(s) for youtube`, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once a real row exists — the measured row IS the artefact. Message style: lowercase, imperative, e.g. `audit: youtube_search is measured — 29 rows read off the page, so the gap closes on evidence`.

## REPORT BACK (≤250 words)
- what youtube actually is (chat model or capability-only), quoted
- every surface you probed and its TRUE class, quoted from the record
- the gate's youtube line before and after, quoted
- whether youtube now CLOSES the three-way gap, and on what class
- if it measured a named FAILURE: say so in the first line of your report
- tsc + suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
