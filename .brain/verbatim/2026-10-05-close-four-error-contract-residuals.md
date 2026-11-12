You are lane `l1-residual-blindness`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: the four bounded residuals left by the error-contract work must be closed or honestly bounded. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE FOUR RESIDUALS — all reported by the two lanes that just closed the main defects
Each is a place where a checker **cannot see what the code does**, or a probe that does not exercise
what it claims. Work them in this order and report each separately; if one turns out to be wrong or
already fixed, **say so and do not invent work**.

1. **`COMPOSER-DRIFT` is still unreachable over the wire when a page IS present.**
   `src/prompt/verification-class.ts` has a `COMPOSER-DRIFT` branch, but the matcher keys on the
   driver's internal sentence while `redactInternalError` rewrites that sentence before any client
   sees it, and the branch requires an `observedPage` the refusal path never reports. A sibling
   member `UNATTRIBUTED-NO-COMPOSER` (the page-less twin) now covers the real live case, so this
   residual is about the **with-a-page** path only. Decide: is the with-a-page case reachable at
   all, and if it is, derive the matcher from the owner's projection rather than from the raw
   sentence. **If it is unreachable, say so with the evidence and record that rather than leaving a
   branch that cannot fire** — a branch that cannot fire is the defect this round has been closing
   all session, in the classifier itself.

2. **The `explodes` probe in the error-contract reachability gate has a busy-worker vacuity.**
   Its sibling `refuses` was fixed for exactly this: the probe's stub is never asked, so the 500 it
   records is really a page-open failure wearing a refusal's name. Find the probe (in the
   `pool-refusal-truth` / error-contract reachability tests, or wherever it lives now — a previous
   lane refactored these), establish whether its stub is actually consulted, and if not, fix the
   probe so it measures what it claims. **Establish it by measurement, not by reading the probe.**

3. **The code harvest is regex-based, so a runtime-built code string would re-blind it.**
   `shapeMessageCodes()` currently bounds this by **throwing by name**, which is honest but blunt.
   Consider whether a code assembled at runtime can be made measurable without an AST. If the
   residual is genuinely irreducible with the tools here, keep the named throw — **do not replace a
   loud bound with a silent one** — and say why.

4. **The duplicate-reparse sweep covers `test/*.ts` at depth 1 only.**
   `test/helpers/*.ts` is where a hand-copied parser would most plausibly hide. Extend the sweep to
   the depth it actually needs, or state precisely why depth 1 is sufficient. A sweep that stops at
   depth 1 and claims to find all duplicates is a bounded gap wearing a complete claim.

## HARD CONSTRAINTS
- You may edit `src/prompt/verification-class.ts`, `test/pool-refusal-truth.test.ts`,
  `test/helpers/error-contract-measure.ts`, `test/error-contract.test.ts`, `test/verification-class.test.ts`,
  and the reachability tests that own the `explodes` probe.
- **DO NOT edit `package.json`** (contested — I own registration). If you create a test file, report its name.
- DO NOT edit `src/prompt/pool.ts` (dirty, foreign residue), `src/prompt/http.ts` (a lane just landed a
  typed-`DriverRefusal` change — read it), `src/prompt/driver.ts`, `src/prompt/registry.ts`,
  `src/cli.ts`, `src/runtime/*`, `src/capabilities/*`, `scripts/**`, `README.md`,
  `capabilities/README.md`, `capabilities/roundtrip.json` (written only by the harness),
  `test/error-redaction.test.ts` (mid-edit, 2 pre-existing `tsc` errors), `test/no-internal-error-echo.test.ts`
  (ARMED security gate — do not weaken), `test/round-trip-record-truth.test.ts` (a lane owns it now),
  `test/capability-untested-critical-path.test.ts`, `test/capability-output-truth.test.ts`,
  `test/site-status-truth.test.ts`, `test/gate-wiring.test.ts`, `test/credential-leak-gate.test.ts`.
- **Do NOT redeploy or restart the daemon.** Do NOT launch a browser or touch `data/**`.
- Do NOT weaken an assertion. If you conclude a residual is irreducible, **naming it and bounding it
  loudly is the deliverable** — a fabricated fix is worse than the gap.
- Stage explicit paths; re-check `git status --short` before committing; never `git add -A`.

## VERIFICATION — quote the REAL output
Env quirk: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit` and `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` (`error-redaction` has 2 PRE-EXISTING errors — say so and continue if those and only those appear).
2. `timeout -k 5 500 node --import tsx --test test/pool-refusal-truth.test.ts test/error-contract.test.ts test/verification-class.test.ts test/production-readiness-gate.test.ts test/round-trip-record-truth.test.ts`
   **`round-trip-record-truth` is RED by design on sites whose own measurement CONTRADICTS a published `verified` claim** (kimi, tencent-aistudio, deepseek, and possibly youtube). That red is not yours. Confirm your change did not add to it and say so.
3. For EACH of the four residuals: the finding you established, with `file:line`, and either the fix or the precise bound you kept.
4. **Anti-vacuity on every gate you touch.** Reverting must turn a pin red. Quote each. A previous lane's first sweep pin silently matched nothing until it ran its own anti-vacuity — that is the standard here.
5. `test/verification-class.test.ts` carries a hand-typed case count. If your change alters the number of cases, re-derive it from the run and say the number you observed — never leave a stale count.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-residual-blindness`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `src/prompt/verification-class.ts` + the reachability tests + test/helpers/error-contract-measure.ts, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified — commit per residual if they are independent, so one hard residual does not hold up the other three. Message style: lowercase, imperative.

## REPORT BACK (≤300 words)
- residual 1: reachable or not, with evidence; fix or named bound, `file:line`
- residual 2: was the stub actually consulted? fix or named bound
- residual 3: can a runtime-built code be measured without an AST? fix or why the named throw stays
- residual 4: what depth the sweep now covers, and why that is sufficient
- anti-vacuity for each gate touched, quoted
- tsc + all suite exits, and confirmation the intended RED did not grow
- commit sha(s)
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
