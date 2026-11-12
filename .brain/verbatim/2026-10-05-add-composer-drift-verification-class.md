You are lane `l1-composer-drift-class`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: a real, honest, named outcome must be recordable — and `COMPOSER-DRIFT` is one. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GAP — instance 13 of the round's single repeated class
`src/prompt/verification-class.ts` decides what a round-trip MEASUREMENT was. Its vocabulary grew to ten members this round (`RETURNS-DATA` was the tenth, added because no member could express "a capability surface returned data"). It still cannot express a **real outcome the daemon actually produced**.

`deepseek` measures an honest **HTTP 502 `COMPOSER-DRIFT`** — the site's own UI changed, the driver could not find the composer, and the driver named that. The classifier derives **`UNCLASSIFIED`**, and the harness's write seam **refuses to record the row**. So the record loses a true, named, diagnosable outcome.

**Why that is worse than "just add a member":** a row that is refused is not the same as a row that is absent. Today nothing distinguishes "we measured deepseek and the site drifted" from "we never measured deepseek" — and the gate then reports deepseek as merely unmeasured, which understates what is actually known. **A refused measurement is a hole in the evidence, not evidence of absence.**

## WHAT TO DO
1. **Read `src/prompt/verification-class.ts` in full first** — the class vocabulary, `classifyOutcome()`, `classPrecondition()`, and the registry reader — and understand what each existing member MEANS before adding one. Follow that precedent; do not invent a parallel scheme.
2. **Add the member properly**, derived from the daemon's own named code and never typed. The source of truth is the `COMPOSER-DRIFT` refusal the driver produces; find its exact shape (`src/prompt/driver.ts` / `http.ts`) and derive from the code, not from the prose sentence. **A name match on the human-readable message is exactly the class of matcher this round has been dismantling — do not add one.**
3. **Decide what COMPOSER-DRIFT MEANS for a `verified` claim, and write the reasoning down.** It is a real, named, honest failure of a real site. It is NOT a fabricated answer, so it must not be recorded as one; and it IS evidence that the surface did not work at measurement time. The question you must answer explicitly: **does a COMPOSER-DRIFT measurement satisfy, contradict, or merely qualify a published `verified` claim?** Pick one, say why, and make the gate express it. A gate that cannot express "verified but drifted" is the same blindness one level up.
4. **Keep the honesty boundary exact.** Do not let the new member be reachable by anything weaker than the real condition — the falsifiers below exist to prove that.
5. **Then MEASURE it for real.** The harness is `scripts/audit/record-roundtrip.mjs` (harness write path only — **never hand-edit a row's class, never hand-add a measured row**). A live daemon runs on `127.0.0.1:9797`. Run `--site deepseek` and record its TRUE class. If it is `COMPOSER-DRIFT`, that row must now be written, and the gate's verdict on deepseek must change from "unmeasured" to whatever you decided in (3). **Quote the gate's before/after line for deepseek.**
   - Be considerate: a handful of probes, no hammering, stop on a challenge.
   - **Do NOT redeploy or restart the daemon.** If a deploy is genuinely required for your `src/` change to take effect, say so in your report instead of doing it, and leave the daemon running.

## HARD CONSTRAINTS
- You may edit `src/prompt/verification-class.ts`, `src/prompt/driver.ts`, `scripts/audit/record-roundtrip.mjs`, `src/prompt/registry.ts`, `test/verification-class.test.ts`, `test/round-trip-record-truth.test.ts`, `test/site-status-truth.test.ts`, `test/model-verification-consistent.test.ts`, `test/pool-refusal-truth.test.ts` (a previous lane owns it right now — read, do not edit).
- `capabilities/roundtrip.json` is written **only** by the harness.
- **DO NOT edit `package.json`** (contested — I own registration).
- DO NOT edit `src/prompt/pool.ts` (dirty, foreign residue), `src/prompt/http.ts` (another lane just landed a typed-`DriverRefusal` change there — read it, do not re-edit), `src/cli.ts`, `src/runtime/*`, `src/capabilities/*`, `scripts/**`, `README.md`, `capabilities/README.md`, `test/error-redaction.test.ts` (mid-edit, 2 pre-existing `tsc` errors), `test/no-internal-error-echo.test.ts` (ARMED security gate), `test/capability-failure-diagnosable.test.ts`, `test/capability-untested-critical-path.test.ts`, `test/capability-output-truth.test.ts`, `test/gate-wiring.test.ts`, `test/credential-leak-gate.test.ts`.
- Never write to `data/**`, never hand-edit `.brain/**` beyond the append-only registry row.
- Stage explicit paths; re-check `git status --short` before committing; never `git add -A`.

## VERIFICATION — quote the REAL output
Env quirk: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit` and `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` (`error-redaction` has 2 PRE-EXISTING errors — say so and continue if those and only those appear).
2. `timeout -k 5 500 node --import tsx --test test/verification-class.test.ts test/round-trip-record-truth.test.ts test/model-verification-consistent.test.ts test/site-status-truth.test.ts test/registry.test.ts test/no-fabricated-traffic.test.ts`
3. **THE FALSIFIERS — the point of the lane.** On byte-identical copies, then restore:
   (a) the real `COMPOSER-DRIFT` condition → derives your new member; and a **hand-typed** member on a row whose fields do NOT support it → RED via re-derivation. Quote both. (Under the old vocabulary the first was `UNCLASSIFIED` and no gate could object.)
   (b) a row carrying a **different** 502 code (e.g. `ui2api_driver_error`) must NOT derive your new member. Quote it.
   (c) a row with your new member but a 2xx / non-502 status must NOT derive it. Quote it.
4. The measured deepseek row, quoted from `capabilities/roundtrip.json` (site, capability, class, the code it came from, `measuredAt`).
5. The gate's line for deepseek **before** and **after**, quoted — the three-way verdict must have changed from "unmeasured" to your decided reading.
6. Anti-vacuity: the three-way gate must still go RED if a measured row is deleted for a still-claimed site. Prove it, restore byte-identical.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-composer-drift-class`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `src/prompt/verification-class.ts` + `capabilities/roundtrip.json` + `test/verification-class.test.ts`, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `verification-class: a composer that drifted is a real measured outcome — refusing to record it hid what we knew`.

## REPORT BACK (≤280 words)
- what the existing members mean, and which you added, file:line
- the derivation — code-derived, not message-matched — and why a name match would have been wrong
- your decision in (3): satisfy, contradict, or qualify a `verified` claim, and why
- falsifiers (a)(b)(c), quoted
- the measured deepseek row, quoted
- the gate's deepseek line before and after, quoted
- anti-vacuity, quoted
- tsc + all suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
