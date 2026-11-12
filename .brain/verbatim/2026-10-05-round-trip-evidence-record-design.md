You are lane `l2-roundtrip-record-design`, LEVEL L2 (RESEARCH — deliverable is a DESIGN, not code), in the repo /home/me/Documents/projects/ui2api.

## Child level contract (LAW 7 — you are L2, do not drift)
You do EXACTLY the investigation below and deliver a written design. You must NOT edit any file, must NOT implement anything, must NOT widen into another subsystem, and must NOT spawn subagents. Your output is a DESIGN that a following L1 lane can implement without re-deriving anything.

## THE GAP — this is the top-ranked open item in `docs/ACTIVE-WAVE.md`
Every capability/surface in this repo is published with a status. `test/site-status-truth.test.ts` (just closed in `536960a`, then extended by `858e87b`) proves **bidirectionally** that a published `verified` claim always has a matching receipt in `capabilities/<id>/metadata.json`, where the receipt is `{since, evidence, via}` and the predicate is `isCompleteVerifiedRecord` (`src/prompt/registry.ts:242`).

**What nothing checks: that a round trip ever happened.** The receipt is a hand-authored assertion. Its `evidence` field is prose ("proof PASS 13965", "headed Xvfb"), and `site-status-truth` only checks it is ≥40 characters. So a lane could write a receipt for a site that never answered and every gate would stay green. This repo's stated core rule is that **nothing is claimed without evidence**, and right now the deepest claim — that a real browser round-tripped a real answer — rests on prose.

## WHAT TO INVESTIGATE AND DESIGN
1. **The live surface.** Read `src/prompt/http.ts` (`POST /prompt`, `POST /capability/<site>`) and `src/prompt/driver.ts` to establish what an ACTUAL measured round trip looks like at runtime: what fields a real answer carries (answer text, answer length, `doneReason`, elapsed ms, the model/site, whether the page was read from the DOM), and where a measurement could be taken WITHOUT inventing any traffic (the site's own JS must drive it — that is the project's non-negotiable "no fabricated traffic" rule; never propose a synthetic request).
2. **What already exists to build on.** The repo already has: `capabilities/model-verification.json` (a MODEL-level record, `ANSWERS` class), `test/prod-live-chat-surface-probe.test.ts` + `test/prod-live-chat-surface.test.ts` + `scripts/live-verify-js-exec.ts` (`UI2API_VERIFY_SITE`), `capabilities/*/session.lock.json` (capture date/source), and the `requirements`/`/health` machinery. **Read all of these before proposing anything new** — the best design reuses what is already measured rather than adding a second mechanism.
3. **The design.** Specify, concretely:
   - the **artefact** (file shape, path, who writes it, when — per-package `verified.json`? a shared `data/` record? a `.brain/` record? choose ONE and justify it against the privacy gate: `.brain/` is the operator's private IP and this repo's packages are published, so whatever you propose must be safe to ship in a public mirror);
   - the **exact fields**, and for each, whether it is machine-derivable or prose (be honest — a field that is prose is not evidence, and naming that is more useful than pretending otherwise);
   - the **write seam** — where in the code a completed round trip records itself, and how it can never record a FAILED one (the postcondition matters more than the happy path);
   - the **read seam** — how `metadata.json`'s `verified` receipt and the new measurement must agree, and which one wins when they disagree;
   - the **gate** that would make a hand-authored receipt without a matching measurement **RED**, and — critically — the **falsifier** that proves the gate bites.
4. **The honest blockers.** Name what is genuinely hard here: sites need a logged-in session and a real Chrome, so this cannot be run on every CI commit; some surfaces are login-gated or challenge-walled; the dedicated Chrome owner's profile is the point of use. State plainly whether a machine-checkable "this round trip was measured" is achievable **at all**, or whether the honest answer is that the receipt must stay prose and only its *provenance* can be tightened. **If the honest answer is the latter, say so — that is a valuable finding, not a failure.**

## HARD CONSTRAINTS
- READ ONLY. Do not edit, do not commit, do not launch a browser, do not run the full suite. You may run at most 3 individual test files for evidence, bounded.
- Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` for any node/tsx command.
- Every command carries a real timeout: `timeout -k 5 <secs> <cmd>`, sized to its real duration. Exit 124 is a NAMED FAILURE you report, never a silent retry.
- NEVER read or write `data/sessions/**`, never touch `.brain/**`, never launch a real browser.
- Files in concurrent use by other lanes — read only: `src/prompt/pool.ts`, `src/runtime/dom-primitives.ts`, `test/error-redaction.test.ts`, and the four untracked `test/*.test.ts` files.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l2-roundtrip-record-design`, level L2, rung PLAN (research deliverable), parent `L0-brain-restart`, artifact `none (design report)`, start time (ISO), status `running`. Flip that row to `done` when you deliver. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## REPORT BACK (≤500 words — this is a design, so be complete but dense)
- the live round-trip fields available at runtime, with `file:line`
- what already exists to build on, with `file:line`
- the design: artefact + fields (mark each machine-derivable or prose) + write seam + read seam + gate + falsifier
- the honest verdict: `MACHINE-CHECKABLE` or `PROSE-ONLY — tighten provenance instead`, with the reason
- the two things you would NOT do, and why
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
