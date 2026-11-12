You are lane `l1-status-internal-text`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: `/health` and `/status` must not hand a LAN caller raw internal text. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GOAL — inventory produced by an audit lane, verify it first
`test/no-internal-error-echo.test.ts` (just closed in `9042b25`) proved its taint detector works, and it deliberately **inventoried and pinned** rather than excluded these internal strings that `/health` and `/status` publish under *named labels*:

- `vault-root-unresolvable`
- `vault-unreadable`
- `host-unreadable`
- `health-vault-probe-threw`
- `boot warm THREW` (the "boot warm" reason)

The judgment call that is now yours to make and record: **a named label is not a sanitised value.** A label like `vault-root-unresolvable` says a probe failed but the *value* beside it may carry the path, the `ENOENT` text, or the thrown message. This repo's rule is that internal failures never surface as answers, and the consumer surface here is the daemon's own `/health` + `/status` — which any process on the box (or anything on a wider bind) can read.

Decide, and write the decision down in the code with its reasoning:
1. Which of these are **honest diagnostics that must stay** (they are the named, actionable verdicts this project is built on — `vault-root-unresolvable` telling the operator their vault path is wrong is the whole point) versus **raw internal text that must be replaced** by a named code.
2. For the ones that stay, make sure the **value beside the label** is a named code and not a message/path/stack. The pattern to follow already exists in this repo: `HttpClientError` carries a **named `code`** beside the message (`src/prompt/http.ts`), and the daemon's refusal bodies are code-first. Reuse that vocabulary — do not invent a parallel set of words.
3. A machine-checkable invariant, so this cannot regress: **no `/health` or `/status` field may carry a raw `Error.message`, an absolute path, or a stack line** — while the NAMED verdicts stay legal. Pin it structurally (AST/taint, the way `9042b25` does it, or a code view with comments blanked so a doc comment quoting a path cannot satisfy or break the check).

Be careful about the false-positive side: `/status` legitimately reports posture and reasons (`doneReason`, `headlessDegraded`, capture age), and `/health` must stay useful to the operator. The rule is "no RAW internals", not "no detail".

## HARD CONSTRAINTS
- You may edit `src/prompt/http.ts`, `src/prompt/pool.ts` **ONLY IF** the pool is clean — check `git status --short src/prompt/pool.ts` FIRST. It currently has **uncommitted foreign residue** from another lane (GOAL 173/239 work). If it is dirty, you may still edit it but you MUST stage only your own hunk and say so explicitly in your report; if it is clean, treat it as yours.
- You may edit `test/no-internal-error-echo.test.ts` (to extend the invariant) and at most ONE new or existing health/status test file.
- DO NOT edit `package.json`, `src/cli.ts`, `src/runtime/*`, `src/capabilities/*`, `test/error-redaction.test.ts` (mid-edit by another lane; 2 pre-existing `tsc` errors), `test/capability-untested-critical-path.test.ts`, `test/capability-output-truth.test.ts`, `test/site-status-truth.test.ts`, `test/gate-wiring.test.ts`, `test/production-readiness-gate.test.ts`, `test/credential-leak-gate.test.ts`.
- DO NOT `git add -A`. Stage explicit paths; re-check `git status --short` immediately before committing.
- Never launch a real browser or touch `data/sessions/**` in a test.

## VERIFICATION — run these and quote the REAL output
Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` — `test/error-redaction.test.ts` has 2 PRE-EXISTING errors from another lane. If your run reports those and ONLY those, say so and continue; anything in your files is yours.
3. `timeout -k 5 420 node --import tsx --test test/no-internal-error-echo.test.ts test/status-honesty.test.ts test/daemon-posture.test.ts` (adjust to what exists — list first).
4. **The falsifier matrix — the part that matters.** Against the ORIGINAL code first, so the improvement is visible:
   (a) a probe throws with a message containing an ABSOLUTE PATH → the old shape leaks it; your invariant must catch it.
   (b) a probe throws a `TypeError` whose message is `"Cannot read properties of undefined (reading 'foo')"` → caught.
   (c) a probe sets a field to the named code `"vault-root-unresolvable"` → **must stay legal** (this is the false-positive guard).
   (d) a doc comment in the source that QUOTES a path or an `e.message` → must neither satisfy nor break the check (this is the repo's recurring prose-trap; `test/install-host-containment.test.ts` was actually bitten by it).
   Quote all four, old and new.
5. Report the honest **surface inventory** you measured: for every `/health` and `/status` field, is the value a named code, a measured number, or raw text? Say which ones you changed and which you deliberately left alone, with the reason.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-status-internal-text`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `src/prompt/http.ts` (+ pool.ts if needed) + your test file(s), start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `prompt: /health and /status answer named codes — the label was honest but the value beside it was raw`.

## REPORT BACK (≤280 words)
- the measured surface inventory (named code / measured number / raw text), one line each
- which labels you kept and which you replaced, and WHY (the decision, not just the diff)
- the falsifier matrix (a)–(d), OLD and NEW, quoted
- whether `pool.ts` was dirty and whether you staged only your own hunk
- tsc + all suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
