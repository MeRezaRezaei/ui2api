You are lane `l1-site-status-reverse`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: a site may not be published as verified unless a round-trip record backs it. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GOAL — found by an audit lane, reproduce it first
`test/site-status-truth.test.ts` claims "the 7 genuinely-verified sites are **exactly** the round-trip-claiming rows", but it only checks `claimed.has(id)` — i.e. that every hand-typed verified id appears among the round-trip-claiming rows. It **never checks the reverse**, so:

- a site whose `status` is published as `verified` with **no round-trip record** is invisible to the gate;
- and a genuinely round-trip-verified site that is *not* in the hand-typed 7 is also invisible.

Today the hand-typed 7 happens to equal the derived set, and **nothing enforces that** — which is the same defect class two lanes just closed elsewhere (`capability-untested-critical-path` had ten hand-typed chat names; `capability-output-truth` had a hand-typed tail set). **Derive, do not extend a list.**

Read the file first, then fix it so the check is **bidirectional and derived**:
1. every id published as verified has a round-trip record behind it; AND
2. every site with a round-trip record is published as verified.
The source of truth for "has a round-trip record" is whatever the repo already keeps — the live-verification evidence lives in `.brain/verbatim-goals.md`, `docs/` site-status notes, and the packages' own `metadata.json`/`session.lock.json` (see `capabilities/<id>/manifest.json` + `metadata.json`, and the `verified` field the manifests carry). **Pick the derivation that already exists; do not invent a new record format.** If the honest answer is that the round-trip set is itself only recorded in prose, say so plainly and pin the bidirectional check against whatever structured source genuinely exists, then report the prose gap as a named finding rather than papering over it.

## HARD CONSTRAINTS
- You may edit ONLY `test/site-status-truth.test.ts`, plus `test/helpers/*.ts` if you extract a shared derivation (a helper is NOT a `*.test.ts` so it needs no `test:unit` registration — verify that against `test/gate-wiring.test.ts`'s rule before relying on it).
- DO NOT edit `package.json`, `src/**`, `test/capability-untested-critical-path.test.ts` (closed in `bd750b8`), `test/no-internal-error-echo.test.ts` (closed in `9042b25`), `test/capability-output-truth.test.ts` (closed in `38a89e4`), `test/gate-wiring.test.ts`, `test/production-readiness-gate.test.ts`, `test/credential-leak-gate.test.ts`, `test/error-redaction.test.ts` (mid-edit by another lane; 2 pre-existing `tsc` errors).
- DO NOT `git add -A`. Stage explicit paths; re-check `git status --short` immediately before committing.
- Do NOT weaken or delete an assertion to get green. If the real corpus contains a site published `verified` with no round-trip record, **report it, do not suppress it** — name the id and say the gate is now RED because of a real defect.
- NEVER edit `.brain/**` or `data/**`. They are read-only inputs here.

## VERIFICATION — run these and quote the REAL output
Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` — `test/error-redaction.test.ts` has 2 PRE-EXISTING errors from another lane. If your run reports those and ONLY those, say so and continue; anything in your file is yours.
3. `timeout -k 5 420 node --import tsx --test test/site-status-truth.test.ts`
4. The siblings most likely to catch an over-correction: `timeout -k 5 420 node --import tsx --test test/model-verification-consistent.test.ts test/doc-numbers-truth.test.ts test/capability-dispatch.test.ts`
5. **TWO FALSIFIERS, against the ORIGINAL code first so the improvement is visible.** Use a scratch copy of the test or a temporary fixture, and confirm nothing survives afterwards:
   (a) add a site published `verified` with NO round-trip record → OLD gate **green**; NEW gate must go RED naming that id.
   (b) remove a site that DOES have a round-trip record from the verified set → OLD gate **green**; NEW gate must go RED.
   Quote both, old and new.
6. Report the honest, measured reconciliation: how many sites are verified-published, how many have round-trip records, and whether the two sets are in fact equal today. If they differ, that difference IS the finding.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-site-status-reverse`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `test/site-status-truth.test.ts`, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `test: verified-site status is checked in BOTH directions, so a claim with no round-trip cannot ship`.

## REPORT BACK (≤250 words)
- which derivation you used for "has a round-trip record", and why, with file:line
- falsifiers (a) and (b) quoted, OLD and NEW
- the honest reconciliation numbers (verified-published vs round-trip-backed, and whether they are equal)
- whether the suite is GREEN or honestly RED, and if RED the exact ids it names
- tsc + suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
