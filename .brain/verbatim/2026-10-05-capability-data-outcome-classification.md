You are lane `l1-capability-class-member`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: the verification classifier must be able to say a capability surface RETURNED DATA. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GOAL — a gate that structurally cannot fire, found by the previous lane
`classifyOutcome()` in `src/prompt/verification-class.ts` decides a measurement's class. **Every member of its vocabulary keys on a CHAT answer** — `ANSWERS` requires `probeNonceMatched` + `answerChars>0` + `doneReason:"stable"` + 2xx. So:

- `araprat_search` returning HTTP 200, `ok:true`, with real rows derives **`UNCLASSIFIED`**.
- The consequence is exact: **NO capability surface can ever be recorded as MEASURED.** The round-trip record `capabilities/roundtrip.json` can therefore only ever carry chat rows, and every capability row is permanently unmeasurable.
- That is the *same defect class this entire round exists to kill*: a checker whose vocabulary cannot express the thing it is asked to check. `docs/ACTIVE-WAVE.md` has now closed seven instances of it; this is the eighth, and it is the first one where **no amount of running the harness will ever turn the gate green** for 26 of the 33 packages.

The design that introduced the record already anticipated half of this and told the harness to carry `resultShape` / `resultRows` — but `classifyOutcome()` was never taught to read them.

## WHAT TO DO
1. **Read `src/prompt/verification-class.ts` first**, in full: the class vocabulary, `classifyOutcome()`, `classPrecondition`, and `src/prompt/registry.ts`'s reader. Understand what each existing class MEANS before adding one. The vocabulary already has more than chat classes (you'll see `SIGN-OUT` and others) — follow that precedent rather than inventing a parallel scheme.
2. **Add the capability-surface class properly.** A capability measurement must be able to reach a class meaning "the site returned real data over the wire", and it must be **derived from the returned result's shape and row/count evidence** — never typed. `resultShape` + `resultRows` already exist in the harness's output; wire them through. Name the class in the existing vocabulary style and make `classPrecondition` (or whatever owns it) express exactly what must be true for it — that predicate is what the re-derivation check uses, so it must be real.
3. **Keep the honesty boundary razor sharp.** A capability that returns `{ok:false}` with a named refusal (login-gated, challenge, restricted) must NOT derive the data-returned class. Nor may an empty result set. An empty `rows: []` from a search that genuinely matched nothing is a *successful measurement of nothing* — decide which side of the line that is, and say so in the commit message, because the answer changes what the gate means.
4. **Re-derive, never trust.** The gate re-derives `class` from fields; a hand-typed class must still fail. Confirm your new member participates in that re-derivation rather than short-circuiting it.
5. **Then MEASURE.** A live daemon is up on `127.0.0.1:9797`. The harness is `scripts/audit/record-roundtrip.mjs` (`--site <id> --capability <cap> --args '<json>'`, plus `--dry-run`). Run it for real capability surfaces across the receipted sites — `araprat_search`, `youtube_search`, `duckduckgo_web_search`, `duckduckgo_chat_history`, and whatever else the manifests declare. **`araprat` and `youtube` are the two that matter most: both are receipted+published but unmeasured, and both are capability surfaces.** Record their TRUE class — a login-gated or challenge-walled surface records that, which is a correct measurement.

## HARD CONSTRAINTS
- You may edit `src/prompt/verification-class.ts`, `scripts/audit/record-roundtrip.mjs`, `capabilities/roundtrip.json` (**only via the harness's own write path — never hand-edit a row's class, never hand-add a measured row**), `src/prompt/registry.ts`, `test/verification-class.test.ts`, `test/round-trip-record-truth.test.ts`, `test/model-verification-consistent.test.ts`, `test/site-status-truth.test.ts`, `test/mutating-capability-postcondition.test.ts`.
- **DO NOT edit `package.json`** (contested; I just registered the round-trip gate).
- DO NOT edit `src/prompt/http.ts`, `src/prompt/pool.ts` (dirty, foreign residue), `src/cli.ts`, `src/runtime/*`, `src/capabilities/*.ts` (the runner sources — you are measuring them, not changing them), `test/error-redaction.test.ts` (mid-edit by another lane; 2 pre-existing `tsc` errors), `test/no-internal-error-echo.test.ts`, `test/capability-untested-critical-path.test.ts`, `test/capability-output-truth.test.ts`, `test/gate-wiring.test.ts`, `test/production-readiness-gate.test.ts`, `test/credential-leak-gate.test.ts`.
- Be considerate with real sites: a handful of probes each, no hammering, and stop on a challenge.
- Stage explicit paths; re-check `git status --short` before committing; never `git add -A`.

## VERIFICATION — quote the REAL output
Env quirk: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit` and `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` (`error-redaction` has 2 pre-existing errors — say so and continue if those and only those appear).
2. `timeout -k 5 500 node --import tsx --test test/verification-class.test.ts test/round-trip-record-truth.test.ts test/model-verification-consistent.test.ts test/site-status-truth.test.ts test/registry.test.ts test/no-fabricated-traffic.test.ts`
3. **THE FALSIFIERS — this is the lane.** On byte-identical copies, then restore:
   (a) a capability row with `httpStatus:200`, `ok:true`, `resultShape` well-formed and `resultRows >= 1`, but a **hand-typed** class → the re-derivation must go RED naming it. (Under the old vocabulary this state derives `UNCLASSIFIED` and no gate can object.)
   (b) the same row with `resultRows: 0` → must NOT derive the data-returned class. Quote which class it derives and why.
   (c) a capability that returns `{ok:false}` with a named refusal → must NOT derive the data-returned class either.
   Quote all three.
4. Quote the measured capability rows from `capabilities/roundtrip.json` — site, capability, class, `resultShape`, `resultRows`, `measuredAt` — for every surface you actually measured, and the TRUE class for each one you could not.
5. **ANTI-VACUITY:** delete a measured capability row for a still-claimed site and show the gate goes RED naming it; restore byte-identical.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-capability-class-member`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `src/prompt/verification-class.ts` + `scripts/audit/record-roundtrip.mjs` + `capabilities/roundtrip.json`, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `verification-class: a capability surface that returned data is a measurable outcome, not UNCLASSIFIED forever`.

## REPORT BACK (≤300 words)
- what the existing vocabulary meant and which member you added, file:line
- the precondition that makes it derivable, and why it cannot be hand-typed
- your decision on the empty-result case, with the reason
- falsifiers (a)(b)(c), quoted
- the measured capability rows, and the TRUE class for each unmeasured one
- the three-way state now (CLAIMED / PUBLISHED / MEASURED) and **whether the gate is GREEN or honestly RED — if RED, exactly which sites and why**
- tsc + all suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
