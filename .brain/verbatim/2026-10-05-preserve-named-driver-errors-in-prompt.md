You are lane `l1-prompt-erases-fault`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: a known driver fault must reach the caller as its named cause, not as an anonymous `internal_error`. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE BUG — measured live, same daemon, same request, two different answers
On the CURRENT daemon (`40f6966`, `127.0.0.1:9797`), for `site: kimi`:

| request | answer |
| --- | --- |
| `POST /prompt {"site":"kimi","prompt":"Reply with exactly: PONG-TEST1"}` | **500** `{"code":"internal_error","message":"internal error"}` after 63.7s |
| `POST /v1/chat/completions {"model":"kimi","messages":[…]}` | **502** `{"code":"ui2api_driver_error","message":"kimi did not return an answer within 60000ms — …"}` after 67.0s |

**The daemon's own journal for the first says the truth:** `no answer appeared on kimi within 60000ms. This site requires sign-in…` So the cause is known, named, and correct — and the `/prompt` route **erases it** and answers an anonymous 500. `src/prompt/http.ts:1816` / `:1839` are the two sites that emit `{code:"internal_error", message:"internal error"}`.

That is precisely this repo's core rule being broken: *no fabricated results, and every failure gets a NAMED verdict instead of a blind empty.* An anonymous `internal_error` tells the operator nothing and sends a capable integrator hunting a server fault when the truth is a login-gated site.

## WHAT TO DO
1. Read `src/prompt/http.ts` around those emitters, and find where the `/prompt` route catches the driver's error. Establish the real shape: is the driver error a typed value (the repo has `HttpClientError` with a named `code`, used by `/v1`) or a plain `Error` with a message?
2. **Make `/prompt` answer the same named cause `/v1` does**, reusing the existing code vocabulary — do not invent a third spelling. A caller mistake stays a 4xx; a site that did not answer is a **502 with the named driver verdict**; an anonymous 500 is reserved for a fault that genuinely has no known cause.
3. **Do NOT leak internals in the process.** The message a caller sees must be the honest, sanitised verdict (`kimi did not return an answer within 60000ms`), never a stack, an absolute path, or a Playwright diagnostic. `test/no-internal-error-echo.test.ts` is the gate for that and it is **armed** — a previous lane tried an `http.ts` edit here, turned that gate RED (`1804:80 the caught value projected as a body value`), and **deliberately reverted rather than weaken another lane's security gate.** Read its proof vocabulary (it recognises `instanceof` and `.test()` patterns) and use the safe idiom: **classify to a code, then project** — never project a caught value directly into a body.

## HARD CONSTRAINTS
- You may edit `src/prompt/http.ts`, `src/prompt/driver.ts`, and `test/error-contract.test.ts` / `test/no-internal-error-echo.test.ts` **only if a change there is genuinely required** — and if you touch `no-internal-error-echo.test.ts` you must not weaken it; extend it.
- **DO NOT edit `package.json`** (contested). DO NOT edit `src/prompt/pool.ts` (dirty, foreign residue — if you must touch it, stage ONLY your own hunk and say so), `src/cli.ts`, `src/runtime/*`, `src/capabilities/*`, `test/error-redaction.test.ts` (mid-edit by another lane; 2 pre-existing `tsc` errors), `test/capability-untested-critical-path.test.ts`, `test/capability-output-truth.test.ts`, `test/site-status-truth.test.ts`, `test/gate-wiring.test.ts`, `test/production-readiness-gate.test.ts`, `test/credential-leak-gate.test.ts`.
- Do NOT weaken or delete an assertion to get green.
- Leave the daemon RUNNING when you finish. If your fix needs a redeploy to take effect, `scripts/ops/deploy.sh` is the only writer of `/opt/ui2api` — run it from a detached worktree at committed HEAD so other lanes' uncommitted WIP cannot reach production, and never use `chrome stop`.
- Stage explicit paths; re-check `git status --short` before committing; never `git add -A`.

## VERIFICATION — quote the REAL output
Env quirk: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit` and `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` (`error-redaction` has 2 pre-existing errors — say so and continue if those and only those appear).
2. **THE LIVE BEFORE/AFTER — the proof.** After redeploy, `POST /prompt {"site":"kimi","prompt":"Reply with exactly: PONG-TEST1"}` must answer **502 with the named driver verdict**, matching what `/v1` says for the same site. Quote the new body in full and confirm it contains **no stack, no path, no Playwright diagnostic**.
3. `timeout -k 5 500 node --import tsx --test test/error-contract.test.ts test/no-internal-error-echo.test.ts test/no-fabricated-traffic.test.ts test/status-honesty.test.ts test/round-trip-record-truth.test.ts`
4. **THE FALSIFIERS.** On byte-identical copies, then restore:
   (a) a genuine unknown fault (not a named driver error) must STILL answer the anonymous `internal_error` 500 — the fix must not turn every fault into a 502 with a message. Quote both cases.
   (b) a **caller mistake** (unknown site, malformed body) must still be its 4xx, never a 502. Quote it.
   (c) prove the response body leaks nothing: assert no `/`, no `node_modules`, no `at ` stack frame, no `.ts:` source reference appears in the 502 body. Quote the check.
5. **Anti-vacuity:** the test that pins the named verdict must go RED when the fix is reverted. Prove it, restore.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-prompt-erases-fault`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `src/prompt/http.ts` + `test/error-contract.test.ts`, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `prompt: /prompt answers the named driver verdict instead of erasing it into an anonymous 500`.

## REPORT BACK (≤280 words)
- the real error shape you found and the fix, file:line
- the live before/after, quoted, including the full new body and your no-leak assertion result
- falsifiers (a)(b)(c), quoted
- the anti-vacuity red
- whether `no-internal-error-echo` stayed green, and how you avoided the trap the previous lane hit
- tsc + all suite exits
- commit sha
- what you deployed and what you left running
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
