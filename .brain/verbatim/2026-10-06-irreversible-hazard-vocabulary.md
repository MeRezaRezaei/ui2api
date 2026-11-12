You are lane `prep-irreversible-hazard-class`, LEVEL L1, working in `/home/me/Documents/projects/ui2api`.

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal: give the measurement vocabulary a class for an operation that changes public state and cannot be undone. You must NOT expand into any other lane's work, and must NOT spawn subagents.

## CONTEXT — the class you are closing, and why it matters most right now
This repo has spent a session closing one repeated defect: **a checker whose vocabulary cannot express what the code does.** Fifteen instances. The pattern is always the same — a real outcome arrives, `classifyOutcome()` derives `UNCLASSIFIED`, the write seam **refuses to record it**, and the measurement is lost.

**You are closing the instance that now matters most.** The sibling project `/home/me/Documents/projects/pubg-sell.ir` is being prepared for **automated upload of advertisement videos to Aparat and YouTube**. That is an **irreversible, public** operation. And today the vocabulary has **no member for it** — which means a mutating operation cannot be honestly classified, cannot be dry-run-gated, and cannot be distinguished from a read. That is the same blindness, aimed at the most dangerous operation in the system.

Concretely, five `youtube` capabilities were deliberately never probed because they are irreversible and public: `youtube_comment`, `youtube_like`, `youtube_subscribe`, `youtube_upload`, `youtube_playlist_add`. The record has **no way to say "we deliberately did not probe this because it is irreversible"**, so a reader cannot distinguish "not yet" from "refused on purpose".

## YOUR TASK
1. **Read `src/prompt/verification-class.ts` in full** — the vocabulary, `classifyOutcome()`, `classPrecondition()`, and `falsifiesClaim()`. Understand each member before adding one. Also read `scripts/audit/record-roundtrip.mjs`'s write seam and `capabilities/roundtrip.json`'s schema.
2. **Add the missing distinction, not a missing member.** The real gap is that the record cannot express **"this capability was deliberately not exercised, and here is why"**. Decide whether that is (a) a new row state, (b) a new classifier class, or (c) a per-capability declaration beside the record — and **justify your choice**. A row that says `UNMEASURED` and a row that says `DELIBERATELY-NOT-PROBED-BECAUSE-IRREVERSIBLE` are different facts, and conflating them is how a safety decision becomes invisible.
3. **Make it derived or declared, never inferred from silence.** An absent row must not be readable as permission. If the honest shape is "every capability the manifest declares must have an explicit disposition row — measured, or deliberately not probed with a named reason", then that is what the schema must say, and an undeclared capability must be **RED**.
4. **Give the mutating class its own precondition**, so `youtube_upload` can never derive the same class as `youtube_search`. The existing `falsifiesClaim()` owns the "does this contradict a published claim" question — import it, never restate it.
5. **Do NOT perform, and do not enqueue, any upload or any mutating action.** You are building the vocabulary, not exercising it. No browser, no network calls to YouTube or Aparat, no writes to `data/`.

## HARD CONSTRAINTS
- You may edit `src/prompt/verification-class.ts`, `scripts/audit/record-roundtrip.mjs`, `capabilities/roundtrip.json` (**by hand ONLY for schema/disposition rows that are declarations, never a fabricated measurement**), `test/verification-class.test.ts`, `test/round-trip-record-truth.test.ts`, `src/prompt/registry.ts`.
- **DO NOT edit `package.json`** (contested — I own registration). If you create a test file, report its name.
- DO NOT edit `src/prompt/pool.ts` (dirty, foreign residue), `src/prompt/http.ts`, `src/prompt/driver.ts`, `src/cli.ts`, `src/runtime/*`, `src/capabilities/*`, `scripts/**` other than the harness, `README.md`, `capabilities/README.md`, `test/error-redaction.test.ts` (mid-edit by another lane; 2 pre-existing `tsc` errors), `test/no-internal-error-echo.test.ts` (ARMED security gate), `test/pool-refusal-truth.test.ts`, `test/error-contract.test.ts`, `test/helpers/error-contract-measure.ts`, `test/site-status-truth.test.ts`, `test/gate-wiring.test.ts`, `test/credential-leak-gate.test.ts`.
- Every mutating capability you declare must carry a **named reason** and must be traceable to the manifest — no hand-typed list of ids that can drift.
- Stage explicit paths; re-check `git status --short` before committing; never `git add -A`. **After writing to any file, run `git diff --stat <path>` and confirm it contains only your change before you stage it.**

## VERIFICATION — quote the REAL output
Env quirk: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit` and `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` (`error-redaction` has 2 pre-existing errors — say so and continue if those and only those appear).
2. `timeout -k 5 500 node --import tsx --test test/verification-class.test.ts test/round-trip-record-truth.test.ts test/registry.test.ts test/site-status-truth.test.ts test/no-fabricated-traffic.test.ts`
   `round-trip-record-truth` is **RED by design** on three sites whose own measurement CONTRADICTS a published `verified` claim (deepseek, kimi, tencent-aistudio). That red is not yours — confirm your change did not add to it.
3. **THE FALSIFIERS.** On byte-identical copies, then restore:
   (a) remove a disposition row for `youtube_upload` → the gate must go RED naming it. (An undeclared capability must be loud.)
   (b) give a mutating capability (`youtube_upload`) the class a read gets (`RETURNS-DATA`) → must be refused or RED. Quote.
   (c) revert your schema change → RED. Quote.
4. **The honesty proof:** report, from the shipped record, how many manifest capabilities are now `measured`, how many `deliberately not probed` with a named reason, and how many are **still undeclared** — and confirm the last number is zero or that the gate is red because of it.
5. `test/verification-class.test.ts` carries a hand-typed case count — re-derive it from the run and say the number observed.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `/home/me/Documents/projects/ui2api/.brain/agent-registry.md` (append-only and CONTENDED): agent id `prep-irreversible-hazard-class`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `src/prompt/verification-class.ts` + `scripts/audit/record-roundtrip.mjs` + `capabilities/roundtrip.json` + `test/verification-class.test.ts`, start time (ISO), status `running`. Flip to `done` when you proved what.

## REPORT BACK (≤300 words)
- the vocabulary you inherited, and which member(s)/state(s) you added, `file:line`
- why you chose a row-state / class / declaration, and what the alternative would have hidden
- how an undeclared capability is made RED
- falsifiers (a)(b)(c), quoted
- the honesty census: measured / deliberately-not-probed / undeclared
- tsc + all suite exits, and confirmation the intended red did not grow
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
