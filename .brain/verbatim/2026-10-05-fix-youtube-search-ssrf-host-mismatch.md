You are lane `l1-youtube-ssrf-host`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: `youtube_search` must be able to navigate, or must be honestly reported as unable to. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE BUG — I verified every step of this myself at the orchestrator level
`youtube_search` **can never run.** The three facts, all confirmed in the code just now:

1. `capabilities/youtube/profile.json` pins `"url": "https://youtube.com"` — **bare host**.
2. `src/capabilities/youtube.ts:252` builds `https://www.youtube.com/results?search_query=…` — **www host**.
3. `src/runtime/ssrf.ts:8-15` — `sameOrigin()` requires **exact host equality**
   (`u.host === b.host`). `www.youtube.com !== youtube.com`, so the guard refuses.

Live symptom, reproduced by a lane and named by the runner's own guard:
`SSRF guard: refusing to navigate https://www.youtube.com/… — origin pinning serves only youtube.com`

**Why this is serious beyond one broken capability:** `AGENTS.md` and `capabilities/README.md` publish `youtube_search` as **VERIFIED with live proof (10 rows)**. A package documented as live-verified **structurally cannot navigate**. Either the profile or the runner was changed after that proof and they drifted, or the proof was never against this code. Either way the repo currently publishes a `verified` classification for a capability that cannot execute — the exact dishonesty this whole round has been closing.

## THE DECISION IS YOURS — and the security boundary is real
Two candidate shapes, and you must pick ONE and justify it:
- **(A) Make the profile match the runner** — set the package url to `https://www.youtube.com`. The SSRF guard stays exactly as strict as it is. **RISK you must check before choosing this:** the vault path is derived from the host, and the repo stores this account at `data/sessions/youtube.com/<email>/` with an explicit comment at `src/capabilities/youtube.ts:183` that "both WWW and bare hosts are tried". Changing the profile url may repoint the vault lookup and break session resolution for a real account. **Establish that first** — read the vault-path resolution and say plainly whether (A) breaks it.
- **(B) Teach the guard a narrow `www.` sibling allowance** — do NOT do the generic version. If you choose this it must be an explicit, auditable, per-package allowance naming the exact host pair, never a general "strip www and compare" rule, because a general www-stripping rule weakens an origin-pinning SSRF guard repo-wide and that is a security regression, not a bug fix.

If neither is safe, the honest third outcome is: leave the code alone and make the **published status honest** — `youtube_search` is NOT verified. Say so and do it.

## HARD CONSTRAINTS
- You may edit `capabilities/youtube/profile.json`, `src/runtime/ssrf.ts` (ONLY if you choose (B), minimally), `src/capabilities/youtube.ts`, and tests.
- NEVER read, write, or move `data/sessions/**`. You may READ the directory listing to establish the vault path shape — nothing more.
- **DO NOT edit `package.json`** (contested). DO NOT edit `src/prompt/pool.ts` (dirty, foreign residue), `src/prompt/http.ts`, `src/cli.ts`, `src/runtime/*` other than `ssrf.ts`, `src/capabilities/*.ts` other than `youtube.ts`, `test/error-redaction.test.ts` (mid-edit by another lane; 2 pre-existing `tsc` errors), `test/no-internal-error-echo.test.ts`, `test/capability-untested-critical-path.test.ts`, `test/capability-output-truth.test.ts`, `test/site-status-truth.test.ts`, `test/gate-wiring.test.ts`, `test/production-readiness-gate.test.ts`, `test/credential-leak-gate.test.ts`, `test/ssrf-origin-pinning.test.ts` unless your change genuinely requires it.
- The `capabilities/youtube/manifest.json` status and `capabilities/README.md` are only in scope if you take the honest-status outcome — and then ONLY to make the published claim match reality. **Never edit a status to make a gate green.**
- Stage explicit paths; re-check `git status --short` before committing; never `git add -A`.

## VERIFICATION — quote the REAL output
Env quirk: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit` and `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` (`error-redaction` has 2 pre-existing errors — say so and continue if those and only those appear).
2. **THE PROOF IT NOW NAVIGATES.** A live daemon runs on `127.0.0.1:9797` (pid from `ui2api-api.service`, Chrome untouched). Before: `POST /capability/youtube {"capability":"youtube_search","query":"موزیک"}` → the SSRF refusal. After: real rows, or an honest named refusal that is NOT the SSRF guard. Quote both. **If your fix requires a redeploy to take effect, `scripts/ops/deploy.sh` is the only writer of `/opt/ui2api` — run it from a detached worktree at committed HEAD so other lanes' uncommitted WIP cannot reach production, exactly as the previous lane did. Leave the daemon RUNNING afterwards.**
3. `timeout -k 5 420 node --import tsx --test test/ssrf-origin-pinning.test.ts test/capability-dispatch.test.ts test/install-host-containment.test.ts test/validate-packages.test.ts`
4. **THE FALSIFIER that matters most — the guard must still refuse.** Prove that after your change, a genuinely off-host URL is still refused. Specifically: `https://evil.com/`, `https://youtube.com.evil.com/`, `https://notyoutube.com/`, and `http://` (wrong scheme) must ALL still be refused. Quote each. **A fix that made youtube work by loosening the guard is a security regression — if your (B) implementation lets any of those through, it is wrong.**
5. Anti-vacuity: a test that asserts the www sibling is allowed must go RED when the allowance is removed. Prove it, restore.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-youtube-ssrf-host`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `capabilities/youtube/profile.json` + `src/runtime/ssrf.ts` (if (B)) + `src/capabilities/youtube.ts`, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `runtime: youtube_search navigates — the profile pinned the bare host and the guard requires exact equality`.

## REPORT BACK (≤300 words)
- (A) or (B) or honest-status, and WHY, with the vault-path risk you checked for (A)
- the before/after live probe, quoted
- the four off-host refusals, each quoted (the security proof)
- the anti-vacuity red
- what you deployed, if anything, and what you left running
- tsc + all suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
