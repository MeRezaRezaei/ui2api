You are lane `l1-output-truth-read-tails`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: a capability whose tail is unclassified must not escape the output-truth gate. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GOAL — measured by a read-only audit, reproduce it before fixing
`test/capability-output-truth.test.ts:64` holds `READ_TAILS`, a **hand-typed 20-entry set**, and `discoverReadCapabilities` **silently `continue`s on every other tail**. Measured against disk: **69 of 161 manifest capabilities carry an unclassified tail** — `comment`, `translations`, `writing`, `qna`, `thread`, `image`, and more — including real readbacks such as `araprat_comment` and `chatglm_conversation_crud`.

Why that is the dangerous shape: this gate exists to catch a capability that reports **`ok:true` with no real readback**, i.e. a fabricated answer. A capability whose tail the gate does not recognise is **not covered at all**, and the gate is **green** while saying nothing about it. A silent `continue` is the worst possible default in a gate: it converts "I do not know about this" into "everything is fine."

This is the same class two lanes just closed elsewhere: `capability-untested-critical-path.test.ts` had ten hand-typed chat names and now derives the list; `test-timeout-discipline.test.ts` had a fixed 1200-char window and now attributes the kill. **Derive, do not extend the list** — adding the missing 69 tails by hand recreates the defect one cycle later.

## WHAT TO DO
Read the file and the manifests first, then decide the honest source of truth for "is this capability a READ (returns data) or a WRITE/MUTATE (changes the site's state)". Options, and you must pick ONE and justify it in the commit message:
- derive read-ness from the capability's own manifest shape (e.g. a `mutation`/`readback` flag, an auth/transport field, or the recipe file's shape) — the best answer if the manifests actually carry it;
- or derive it from the `src/capabilities/<id>.ts` runner's own exports;
- or, if neither exists, then the gate must **FAIL LOUD** on an unclassified tail instead of `continue`-ing, listing them — an honest red is strictly better than a silent green, and a red that names 69 capabilities is a real work item the next session can close by adding a real classifier.

Whatever you choose, the invariant to pin is: **no capability can be silently unclassified.** If you go the "fail loud" route, that is a legitimate and honest answer — say so clearly and do not paper over it with a bigger hand-typed list.

## HARD CONSTRAINTS
- You may edit ONLY `test/capability-output-truth.test.ts`, and at most ONE further `src/capabilities/*.ts` or manifest if a real classifier must be exported. Name any extra file in your report.
- DO NOT edit `package.json` (a concurrent test-registration act just landed there), `src/cli.ts`, `src/runtime/*`, `src/prompt/*`, `src/capabilities/araprat.ts` unless it is the single file your classifier needs, `test/credential-leak-gate.test.ts`, `test/error-redaction.test.ts` (mid-edit by another lane, 2 pre-existing `tsc` errors — not yours), `test/gate-wiring.test.ts`, `test/production-readiness-gate.test.ts`.
- DO NOT `git add -A`. Stage explicit paths; re-check `git status --short` immediately before committing.
- Do NOT weaken or delete an assertion to get green. Do NOT make the gate pass by deleting the unclassified capabilities.
- If you go the "fail loud" route, the suite WILL be red for the 69 — that is the intended honest state and you must say so explicitly in your report and in the commit message, with the exact count and the list of tails. Do not commit a silently-green gate.

## VERIFICATION — run these and quote the REAL output
Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` — `test/error-redaction.test.ts` has 2 PRE-EXISTING errors from another lane. If your run reports those and ONLY those, say so and continue; anything in your files is yours.
3. `timeout -k 5 420 node --import tsx --test test/capability-output-truth.test.ts`
4. The sibling gate that shares the corpus: `timeout -k 5 420 node --import tsx --test test/capability-dispatch.test.ts test/capability-inventory.test.ts test/capability-untested-critical-path.test.ts` — must stay green (or, if the honest answer makes one of them red for the same real reason, say exactly which and why).
5. **FALSIFIERS, run against the ORIGINAL code first so the improvement is visible:**
   (a) put a capability with a tail the gate does NOT know (e.g. append a synthetic `qna` capability, or rename a manifest tail to an unclassified one) carrying a fabricated `ok:true` with no readback → the OLD gate stays GREEN; your NEW gate must go RED. Then restore.
   (b) confirm the count yourself: how many of the 161 manifest capabilities have a tail outside `READ_TAILS`, and what the distinct tail list is. Quote it. If your number differs from 69, say so — the audit's number may be stale and the truth is what matters.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-output-truth-read-tails`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `test/capability-output-truth.test.ts`, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — other lanes append concurrently. Append only; never rewrite or sed it; if your row seems to vanish, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `test: an unclassified capability tail is named loud, never silently skipped by the output-truth gate`.

## REPORT BACK (≤250 words)
- which source of truth you chose for read-vs-write, and why, with file:line
- the honest count + distinct tail list you measured (and whether it matches the audit's 69)
- falsifier (a) quoted, old and new
- whether your suite ends GREEN or honestly RED, and if RED, the exact count and why that is the intended state
- tsc + suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
