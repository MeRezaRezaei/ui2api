You are lane `l1-error-code-scan-blind`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: the error-code scanner must see every code the daemon actually serves. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE DEFECT — I verified it myself, in one command
`test/helpers/error-contract-measure.ts:63` harvests the served error-code vocabulary with:

```ts
for (const m of body.matchAll(/return \{ code: "([a-z_]+)" \}/g)) into.set(m[1]!, status);
```

`([a-z_]+)` has **no digit**. The code `ui2api_driver_error` contains one — the `2` in "ui2**a**pi"… precisely, in `ui2api`:

```
"code: \"ui2api_driver_error\"".match(/code: "([a-z_]+)"/)  →  null
/2/.test("ui2api_driver_error")                             →  true
```

**So the error-contract gate is blind to `ui2api_driver_error` on BOTH routes** — and that is the exact code `POST /prompt` was just changed to answer (commit `0169578` / `ca7d62c`), where it previously answered an anonymous `internal_error`. A gate that cannot see a code the server actually serves is not measuring the error contract; it is measuring a vocabulary someone typed.

**This is the ninth instance of one class in two rounds** — a checker whose recognition pattern cannot express what the code does. Seven of the others are in `docs/ACTIVE-WAVE.md`; this one is a **regex character class**, and it is the narrowest and most obviously fixable of them all.

## WHAT TO DO
1. **Establish the true served vocabulary by measurement, not by reading the regex.** Enumerate what `http.ts` actually sends as `{ code: "…" }` across the whole file — including codes with digits, uppercase, and hyphens. Report every code you find that the current pattern misses, with `file:line`. That list is the finding.
2. **Fix the scanner so its pattern can express a real code.** Widen it to whatever the codebase genuinely uses — but do NOT widen it to "match anything", or it becomes vacuous. An identifier-shaped character class (`[A-Za-z0-9_-]`) is almost certainly right; confirm against the real strings first. The same pattern or a sibling of it may appear in more than one place — find every copy, since a fix in one and not the other leaves the same blindness elsewhere.
3. **Make the fix observable.** The gate should now see MORE codes than it did before, and the count must move. Report the before/after vocabulary size, and name the codes that only became visible because of the fix. **If your fix changes a count some other gate asserts, that gate's expectation must be re-derived from the real vocabulary — never loosened to fit.**
4. **`ui2api_driver_error` must now be covered by a real assertion**, not merely counted. There should be a test that pins: `/prompt` answers it for a named driver refusal, `/v1` answers the same code for the same condition, and the two agree. If the sibling gate `test/error-contract.test.ts` or `test/production-readiness-gate.test.ts` (which consumes this helper) has a code list, it must gain this code rather than silently not mentioning it.
5. **Anti-vacuity.** Prove the scanner still REJECTS a non-code. Delete the widened character class back and show the gate goes RED on `ui2api_driver_error`; restore. A scanner that accepts anything is worse than a blind one.

## HARD CONSTRAINTS
- You may edit `test/helpers/error-contract-measure.ts`, `test/error-contract.test.ts`, `test/production-readiness-gate.test.ts`, and `src/prompt/http.ts` **only if** a served code genuinely needs fixing — prefer the doc/scanner side.
- **DO NOT edit `package.json`** (contested). DO NOT edit `src/prompt/pool.ts` (dirty, foreign residue), `src/prompt/driver.ts` (just changed by another lane — read it, do not re-edit), `src/cli.ts`, `src/runtime/*`, `src/capabilities/*`, `test/error-redaction.test.ts` (mid-edit by another lane; 2 pre-existing `tsc` errors), `test/no-internal-error-echo.test.ts` (ARMED security gate — do not weaken it), `test/round-trip-record-truth.test.ts`, `test/capability-untested-critical-path.test.ts`, `test/capability-output-truth.test.ts`, `test/site-status-truth.test.ts`, `test/gate-wiring.test.ts`, `test/credential-leak-gate.test.ts`, `test/ssrf-origin-pinning.test.ts`.
- Do NOT weaken or delete an assertion to get green.
- **Do NOT redeploy.** The daemon on `127.0.0.1:9797` is live and another lane may be using it. If you believe a deploy is needed, say so in your report instead of doing it.
- Stage explicit paths; re-check `git status --short` before committing; never `git add -A`.

## VERIFICATION — quote the REAL output
Env quirk: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit` and `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` (`error-redaction` has 2 pre-existing errors — say so and continue if those and only those appear).
2. **The before/after vocabulary**, printed: the count before your fix, the count after, and the named codes that only became visible. Quote it.
3. `timeout -k 5 500 node --import tsx --test test/error-contract.test.ts test/production-readiness-gate.test.ts test/no-internal-error-echo.test.ts test/round-trip-record-truth.test.ts test/verification-class.test.ts`
   NOTE: `round-trip-record-truth` currently has **1 intended RED** (the three-way gap on deepseek/kimi/tencent/youtube). That red is not yours; confirm your change did not add to it and say so.
4. **The live agreement check, read-only:** the daemon is up. `POST /prompt {"site":"kimi",…}` and `POST /v1/chat/completions {"model":"kimi",…}` should now answer the **same** code `ui2api_driver_error` for the same condition. Quote both status lines and both `code` values. If they disagree, that is a real finding — report it, do not paper over it.
5. **Anti-vacuity**, quoted both ways.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-error-code-scan-blind`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `test/helpers/error-contract-measure.ts` + `test/error-contract.test.ts`, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `test: the error-contract scanner can see a code containing a digit — it was blind to ui2api_driver_error on both routes`.

## REPORT BACK (≤260 words)
- the full list of served codes the old pattern missed, with file:line
- the fix, and why your new pattern is not vacuous
- the before/after vocabulary count and the newly-visible codes
- any gate expectation you had to re-derive, with the number
- the live `/prompt` vs `/v1` code agreement, quoted
- the anti-vacuity, both ways, quoted
- tsc + all suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
