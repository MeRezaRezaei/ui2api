You are lane `l1-capability-failure-blind`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: a capability failure must be diagnosable on the box that has it. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE DEFECT — found while measuring, and it is why a bug stayed hidden for years
`capabilityFailure` logs the **cause** of a runner fault only under `UI2API_DEBUG=1`. The shipped systemd unit (`scripts/ops/units/ui2api-api.service`, installed by `scripts/ops/install-services.sh`) **never sets that variable.** So on the real deployment, when a capability runner fails, the daemon's journal records *that* it failed and nothing about *why*.

That is not a cosmetic logging gap — it is the direct cause of a defect surviving undetected:

- `youtube_search` has been structurally unable to navigate (bare host pinned in the profile, `www`
  used by the runner, exact host equality in the SSRF guard) while `AGENTS.md` published it as
  **VERIFIED with live proof**. Nobody could tell it was broken, because the journal said nothing
  about the refusal.
- Round N+194's measurement only found it because it deliberately asked for the named cause.

**The fix must not become a secret leak.** The cause is genuinely useful (a refusal names the
guard and the hosts; a driver timeout names the site and the deadline) and genuinely sensitive (a
Playwright diagnostic, an absolute path, a stack). The repo's rule is that internal failures never
surface as answers — and `test/no-internal-error-echo.test.ts` is the armed gate for the *caller*
surface. **A journal line is not a caller surface, and it must not become one:** nothing that lands
in the journal may be copied into a response body.

## WHAT TO DO
1. Read `src/capabilities/*` (the `capabilityFailure` helper) and the shipped unit file. Establish exactly what is logged today, at what level, and what is lost.
2. **Decide the shape, and write the decision down in the code:**
   - **Option 1 — a durable, always-on cause line.** Log the named cause unconditionally at a level the shipped unit keeps (`info`/`warn`, not `debug`). Cheap, and it makes production diagnosable by default.
   - **Option 2 — a bounded, redacted cause line.** Same, but every cause passes through a redaction helper first, so a path or a diagnostic cannot land in the journal even in principle.
   Prefer whichever matches how this repo already treats logs. **State your choice and why.** Note the asymmetry you should preserve: a log may name the CAUSE (`SSRF guard: refusing to navigate … — origin pinning serves only youtube.com`), which is exactly the information that makes a bug findable; a *response* may not.
3. **Add a durable health signal that does not depend on the log at all** if one is cheap and honest — e.g. `/status` carrying a count of capability failures and the most recent named cause. If you add one, it must be a **named code or a redacted sentence**, never a raw `e.message` — `9042b25` and `f1fafff` already established that rule for `/status`, and this must not regress it.
4. **Pin it so it cannot silently go back.** A test that fails if the cause line becomes DEBUG-only again. The repo's idiom for this is a source/code-view assertion (comments and strings blanked, so a doc comment quoting the old form cannot satisfy or break it) — see `test/test-timeout-discipline.test.ts` and `test/no-internal-error-echo.test.ts` for the pattern. Falsify it: make the cause DEBUG-only again and show your test goes RED.

## HARD CONSTRAINTS
- You may edit the `capabilityFailure` helper's file(s) under `src/capabilities/`, `src/prompt/http.ts` (ONLY if `/status` genuinely needs the signal and no other file owns `/status` — check first), `scripts/ops/units/ui2api-api.service`, and tests.
- **DO NOT redeploy and DO NOT restart the daemon** — the production daemon on `127.0.0.1:9797` is live and other lanes may be using it. Unit-file edits land on the next install; say so in your report.
- **DO NOT edit `package.json`** (contested). If you create a test file, report its name — I own registration.
- DO NOT edit `src/prompt/pool.ts` (dirty, foreign residue), `src/prompt/driver.ts` (just changed by another lane), `src/cli.ts`, `src/runtime/*` other than as strictly needed, `src/capabilities/youtube.ts` (another lane just landed a fix there), `test/error-redaction.test.ts`, `test/no-internal-error-echo.test.ts` (ARMED security gate — do not weaken it; extend only), `test/round-trip-record-truth.test.ts`, `test/capability-untested-critical-path.test.ts`, `test/capability-output-truth.test.ts`, `test/gate-wiring.test.ts`, `test/production-readiness-gate.test.ts`, `test/credential-leak-gate.test.ts`.
- Do NOT weaken or delete an assertion to get green.
- Stage explicit paths; re-check `git status --short` before committing; never `git add -A`.
- Env quirk: `export TMPDIR=/home/me/.cache/orch/tmp` for any node/tsx command.

## VERIFICATION — quote the REAL output
Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit` and `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` (`test/error-redaction.test.ts` has 2 PRE-EXISTING errors from another lane — say so and continue if those and only those appear).
2. **The proof it is now diagnosable.** Demonstrate that a runner failure's named cause appears WITHOUT `UI2API_DEBUG=1`. Run the failing case with the variable unset and quote the journal line. Quote the same run before your change, where the cause was absent.
3. `timeout -k 5 500 node --import tsx --test test/no-internal-error-echo.test.ts test/status-honesty.test.ts test/capability-output-truth.test.ts test/prod-health-truth.test.ts test/capability-dispatch.test.ts`
4. **The redaction falsifier:** feed the cause path a message containing an absolute path, a `node_modules` reference and a stack frame, and show none of it reaches the journal line — while the NAMED cause still does. Quote both.
5. **The response surface must be unaffected:** prove no new field leaks into a `/capability/<site>` error body. Quote the body.
6. **Anti-vacuity:** revert the cause line to DEBUG-only and show your new test goes RED naming it. Restore.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-capability-failure-blind`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `the capabilityFailure helper + scripts/ops/units/ui2api-api.service + your test`, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `capabilities: a runner failure names its cause without DEBUG — that silence is why youtube_search rotted unnoticed`.

## REPORT BACK (≤280 words)
- what was logged today and what was lost, cited
- Option 1 or 2, and why — the decision, not just the diff
- whether you added a `/status` signal, and its exact shape
- the before/after journal line with DEBUG unset, quoted
- the redaction falsifier, quoted
- the response body proof, quoted
- the anti-vacuity red
- tsc + all suite exits
- commit sha
- any test file needing `package.json` registration (name it)
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
