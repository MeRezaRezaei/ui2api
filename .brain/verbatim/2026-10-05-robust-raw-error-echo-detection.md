You are lane `l1-error-echo-all-spellings`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: the "no handler echoes a raw internal error" gate must catch every spelling, not one. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GOAL — falsified with 0/4 by an audit lane, reproduce it first
`test/no-internal-error-echo.test.ts` asserts "**ZERO** capability handlers echo a raw `e.message`". Its `LEAK` recogniser matches **one verbatim spelling**. The audit constructed four equally-leaking variants — a **renamed catch variable**, a **template literal** instead of concatenation, a **helper call** that forwards the message, and **reordered fields** — and the recogniser matched **0 of 4**. So a regression written any of the four ordinary ways is **green**.

Why the class matters here: this repo's central rule is that an internal failure is never surfaced as an answer. Echoing `e.message` into a `POST /capability/<site>` response hands the caller a stack fragment, a filesystem path, or a Playwright diagnostic. The gate is the only thing standing between that and the consumer surface, and it currently certifies one spelling of a very common idiom.

Read the gate first, then decide the honest detector. The repo already has a **structural** approach it uses elsewhere and you should prefer it: a CODE VIEW that blanks comments and strings (so a doc comment quoting `e.message` cannot satisfy or break a match) plus a real parse — see `test/test-timeout-discipline.test.ts`'s code view and `test/capability-untested-critical-path.test.ts`'s `code()`. The invariant to pin is: **an internal error object or message reaching a response body is detected regardless of how it is spelled** — variable name, string form, or indirection through a helper — while a *deliberate, mapped* refusal message stays legal.

Be careful about false positives: this gate must not forbid the daemon's NAMED, sanitised verdicts (`loginGated`, `restricted`, `skipped-no-auth`, `payload_too_large`, …). Those are the honest answers and they are the point of the project. The rule is "no RAW internal error", not "no message in a response".

## HARD CONSTRAINTS
- You may edit ONLY `test/no-internal-error-echo.test.ts`, plus — only if you extract a shared detector — `test/helpers/*.ts` (a helper is NOT a `*.test.ts`, so it needs no `test:unit` registration; verify that against `test/gate-wiring.test.ts`'s own rule before relying on it).
- DO NOT edit `package.json`, `src/**`, `test/capability-output-truth.test.ts` (closed in `38a89e4`), `test/capability-untested-critical-path.test.ts` (another lane owns it right now), `test/gate-wiring.test.ts`, `test/production-readiness-gate.test.ts`, `test/credential-leak-gate.test.ts`, `test/error-redaction.test.ts` (mid-edit by another lane; 2 pre-existing `tsc` errors).
- DO NOT `git add -A`. Stage explicit paths; re-check `git status --short` before committing.
- Do NOT weaken or delete an assertion to get green. If the real corpus contains a genuine raw echo that this widened detector finds, **report it, do not suppress it** — say the file:line and whether the gate is now RED because of a real defect.

## VERIFICATION — run these and quote the REAL output
Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` — `test/error-redaction.test.ts` has 2 PRE-EXISTING errors. If your run reports those and ONLY those, say so and continue.
3. `timeout -k 5 420 node --import tsx --test test/no-internal-error-echo.test.ts`
4. The sibling that owns the honest-refusal side (it must stay green — it is the counterweight proving you did not break legal messages): `timeout -k 5 420 node --import tsx --test test/no-internal-error-echo.test.ts test/wigolo-honest-refusal.test.ts test/session-refusal-named-verdict.test.ts test/capability-output-truth.test.ts`
5. **THE FALSIFIER MATRIX, against the ORIGINAL recogniser first so the improvement is visible.** Use scratch fixtures or a temporary runner in a byte-identical scratch tree (`cmp`-verified), and DELETE it afterwards — confirm nothing survives. All five of these must be **detected** by your detector and were **missed** by the old one (except the last):
   (i) renamed catch variable (`catch (err) { … e2: err.message }`)
   (ii) template literal (`` e2: `${err.message}` ``)
   (iii) indirection through a helper (`function msg(x){return x.message}` … `e2: msg(err)`)
   (iv) reordered fields in the response object
   (v) **a NAMED sanitised verdict** (`e2: "login-gated"`) which must NOT be flagged
   Quote the old recogniser's result for each (expected: misses on i–iv, correct on v) and the new one's.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-error-echo-all-spellings`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `test/no-internal-error-echo.test.ts`, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `test: the raw-error-echo gate detects every spelling of the leak, and still allows the named verdicts`.

## REPORT BACK (≤250 words)
- the detector shape you chose and why, file:line
- the five-row falsifier matrix, OLD and NEW, quoted
- whether the real corpus is RED now, and if so the exact file:line it names
- confirmation nothing stray survived
- tsc + suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
