You are lane `l1-roundtrip-record-truth`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: a published `verified` claim must be backed by a MEASURED round trip, not a hand-typed assertion. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE DESIGN — already researched and specified. Read it, verify it, implement it.
A read-only lane produced a full design. Verify its claims against the code before you trust them — **if the design is wrong, say so and fix the design**, that is not drift, that is the job. Summary:

**The hole is deeper than "evidence is prose":** NOTHING writes `capabilities/model-verification.json`. `scripts/audit/measure-models.mjs:101` only `console.log`s its result, and `source.harness` names a `/tmp` script — so all 22 rows are **hand-transcribed**, and the two `ANSWERS` rows carry no `answerText` even though the reader prefers `r.answerText` (`test/model-verification-consistent.test.ts:255`) and falls back to a regex over prose.

**Artefact: ONE shared tracked record `capabilities/roundtrip.json`, schema `ui2api/roundtrip/1`,** rows keyed `{site, capability}`. NOT `.brain/` (stripped by `scripts/ci/make-public-repo.sh:471`), NOT `data/` (stripped at `:562`), not per-package (33 files drift). Safe to publish: it carries **no prompt text, no answer text, no account, no cookie** — that privacy property is load-bearing, keep it.

**Fields.** Machine-derivable: `httpStatus`, `answerChars`, `answerSha256_16`, `probeNonceMatched`, `doneReason`, `elapsedMs`, `observedPage{title,url}`, `poolAtRequest{busy,total,queued}` (must be idle), `daemonCommit`, `measuredAt`, `method`. `class` is **always `classifyOutcome()`'s output, never typed by a human** (`src/prompt/verification-class.ts:254`). `evidence`/`prereq`/`notes` are prose: a gate may require them non-empty, may **never credit them as evidence**.

**The nonce is the anti-stale-echo core:** send `Reply with exactly: PONG-<random>`; only `probeNonceMatched:true` AND `answerChars>0` AND `doneReason:"stable"` AND 2xx ⇒ ANSWERS. Reuse the existing fresh-AI first-look pattern the repo already uses for this.

**Write seam: a harness `scripts/audit/record-roundtrip.mjs`** that reads `/status`, POSTs to the deployed daemon over its own wire, derives every field mechanically, writes atomically. **NOT `http.ts`** — a read-only surface must not mutate the publication tree or certify itself.

**Read seam:** `honestPackageStatus` (`src/prompt/registry.ts:258`) keeps `verified` only when the receipt shape holds **and** an ANSWERS row exists for that site inside a staleness window. **On disagreement the MEASUREMENT WINS** — degrade to `unverified-candidate` (`registry.ts:245`'s existing word). Never the reverse: a measurement may never promote an unreceipted package.

**Gate `test/round-trip-record-truth.test.ts`:** three-way set equality over the *derived* universe (installed ∪ README rows) between CLAIMED (metadata receipt) / PUBLISHED (README cell) / MEASURED (ANSWERS row), plus staleness and class re-derivation.

**Honest limits the design names — carry them into the code, do not paper over them:** capability surfaces (`youtube_search`, `araprat_*`) return JSON not a chat answer, so they need `resultShape`/`resultRows` and are machine-checkable in SHAPE only; CI can never run this harness (no session, no Chrome owner), so `daemonCommit` + the staleness window are load-bearing, not decoration.

## SCOPE FOR THIS LANE — read carefully, this is deliberate
The design is large. **You are NOT asked to run the harness against a live daemon** — you cannot (no session, no Chrome owner, and you must never launch a browser). So deliver, in this order:
1. **The record + the reader + the gate**, with `capabilities/roundtrip.json` seeded by a **conversion of the existing hand-transcribed `model-verification.json` ANSWERS rows**, each carrying an explicit `"method": "imported-from-prose"` and `measuredAt` = that record's own `since` — so the provenance of every row is visible and **no row claims to be measured when it was not**. That honesty is the whole point; an unmeasured row must be identifiable as unmeasured.
2. **The harness** `scripts/audit/record-roundtrip.mjs`, written but NOT run against a live daemon. It must be executable and honest: `--dry-run` prints the derived row without writing, and without a daemon it fails with a NAMED reason rather than fabricating a row.
3. The gate, wired so it **currently passes honestly** given (1) — i.e. any package whose receipt has no matching ANSWERS row is correctly reported, and the gate is RED for the right reason when one is invented.

If the three-way equality cannot pass honestly today (it likely cannot — most receipts have no measured row), then **the honest end state is a gate that is RED and NAMES the gap**, not a relaxed predicate. A relaxed predicate here would recreate the exact defect this whole round exists to kill. Decide which case you are in, and say so plainly.

## HARD CONSTRAINTS
- You may edit `src/prompt/registry.ts`, `src/prompt/verification-class.ts`, `test/model-verification-consistent.test.ts`, `test/site-status-truth.test.ts` (only if the new record genuinely changes its derivation), and create `capabilities/roundtrip.json`, `scripts/audit/record-roundtrip.mjs`, `test/round-trip-record-truth.test.ts`.
- **DO NOT edit `package.json`** — another workstream just landed a test-registration act there and it is the contested file. Create the test and REPORT that it needs registration; I will do it.
- DO NOT edit `src/prompt/http.ts` (another lane owns it right now), `src/prompt/pool.ts` (dirty, foreign residue), `src/cli.ts`, `src/runtime/*`, `src/capabilities/*`, `test/error-redaction.test.ts` (mid-edit by another lane; 2 pre-existing `tsc` errors), `test/no-internal-error-echo.test.ts`, `test/capability-untested-critical-path.test.ts`, `test/capability-output-truth.test.ts`, `test/gate-wiring.test.ts`, `test/production-readiness-gate.test.ts`, `test/credential-leak-gate.test.ts`.
- DO NOT `git add -A`. Stage explicit paths; re-check `git status --short` immediately before committing.
- NEVER write to `data/**`, never launch a browser, never touch `.brain/**` except the append-only registry row.

## VERIFICATION — run these and quote the REAL output
Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` — `test/error-redaction.test.ts` has 2 PRE-EXISTING errors. If your run reports those and ONLY those, say so and continue.
3. `timeout -k 5 420 node --import tsx --test test/round-trip-record-truth.test.ts test/model-verification-consistent.test.ts test/site-status-truth.test.ts test/registry.test.ts`
4. `timeout -k 5 420 node --import tsx --test test/no-fabricated-traffic.test.ts` — your harness must not invent traffic; it goes through the daemon's own wire.
5. **THE TWO FALSIFIERS — the whole point of the lane.** On a byte-identical copy (`cmp`-verified), then restore:
   (a) delete `kimi`'s ANSWERS row while keeping its metadata receipt AND its README cell → the gate must go RED naming kimi with **all three sides quoted** (CLAIMED yes / PUBLISHED yes / MEASURED no). Under the old code this state is perfectly normal and green.
   (b) set a row's `class` to `ANSWERS` by hand while `probeNonceMatched:false` → the gate must go RED via **class re-derivation** (`classifyOutcome`), not via a name check. That is what stops a hand-typed ANSWERS from buying a `verified` status.
   Quote both, old and new.
6. Confirm the harness's failure honesty: run it with no daemon reachable and show it exits nonzero with a NAMED reason and writes nothing.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-roundtrip-record-truth`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `capabilities/roundtrip.json` + `scripts/audit/record-roundtrip.mjs` + `test/round-trip-record-truth.test.ts` + `src/prompt/registry.ts`, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `registry: a verified claim needs a MEASURED round trip, and nothing may write one by hand`.

## REPORT BACK (≤300 words)
- whether the design's claims held up against the code, and anything you corrected
- the record's shape as shipped, and how an imported (unmeasured) row is identifiable as such
- the current three-way state: how many CLAIMED / PUBLISHED / MEASURED, and where they differ
- falsifiers (a) and (b), OLD and NEW, quoted
- **whether the gate ends GREEN or honestly RED, and if RED, exactly which sites it names and why that is the intended state**
- the harness's no-daemon failure, quoted
- tsc + all suite exits
- commit sha
- the test file that needs `package.json` registration (name it)
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
