You are lane `l1-readme-duplicate-rows`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm, Markdown).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: the README site table must have exactly one status cell per site id. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GOAL — measured by the lane that just closed `site-status-truth`
`README.md` carries **42 table rows for 34 real site ids**, so **8 ids appear TWICE with different wording**. Named example: `duckduckgo` is published both as `**VERIFIED**` and as `✅ grounded (package)` — two status cells with different vocabulary for the same site.

Why this is a real defect, not a doc nit:
- **`site-status-truth.test.ts` (just closed in `536960a`) had to tolerate it**: "the published claim" had to be computed as a set over duplicate rows, because a reader scanning the table sees the same site asserted twice in two different vocabularies. **A reader cannot tell which cell is authoritative.**
- Two cells disagreeing in wording is exactly how an *earned* classification and a *grounded* one drift apart in the reader's mind — and this repo's whole rule is that nothing is claimed without evidence.
- It also makes the table un-derivable: the closed gate now derives the verified set from package metadata, and a duplicated row silently doubles whatever a row-scanner counts.

The fix has two halves and you must do BOTH:
1. **The data**: make the README table one row per site id, with ONE canonical status vocabulary. Derive the canonical wording from what the packages actually carry — `capabilities/<id>/metadata.json`'s `verified` receipt and the `status` on `/registry` (see `src/prompt/registry.ts` `packageStatusOf` / `isCompleteVerifiedRecord`) — so the README states what the code will actually serve, not a third opinion. Where two cells disagreed, pick the one the code backs and delete the other. **Do not invent a new status word**; use the vocabulary the runtime already publishes (`verified`, `unverified-candidate`, `dormant`, `dead-end`, …).
2. **The gate**: the duplication must not come back. Add a check that fails LOUD on a duplicate id in the table, in `test/site-status-truth.test.ts` (the file that already owns this derivation) — derive the id list from the table and assert uniqueness, so the second row would be a red build.

## HARD CONSTRAINTS
- You may edit `README.md`, `test/site-status-truth.test.ts`, and `capabilities/README.md` only if that file carries the same duplicated table (check first — say so in your report either way).
- DO NOT edit `package.json`, `src/**`, `.brain/**`, `data/**`, `capabilities/*/metadata.json` or any manifest (they are the SOURCE OF TRUTH here — read them, never rewrite a status to match the README).
- DO NOT edit `test/capability-untested-critical-path.test.ts`, `test/no-internal-error-echo.test.ts`, `test/capability-output-truth.test.ts`, `test/gate-wiring.test.ts`, `test/production-readiness-gate.test.ts`, `test/credential-leak-gate.test.ts`, `test/error-redaction.test.ts` (mid-edit by another lane, 2 pre-existing `tsc` errors).
- DO NOT `git add -A`. Stage explicit paths; re-check `git status --short` immediately before committing.
- Do NOT weaken or delete an assertion to get green. If deleting a duplicate row reveals that some site has **no** status cell at all, that is a real finding: add the honest row, do not leave it out.

## VERIFICATION — run these and quote the REAL output
Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` — `test/error-redaction.test.ts` has 2 PRE-EXISTING errors. If your run reports those and ONLY those, say so and continue; anything in your files is yours.
3. `timeout -k 5 420 node --import tsx --test test/site-status-truth.test.ts`
4. **Doc-truth siblings that read the README — these are the ones your edit could break, and they matter more than your own file:**
   `timeout -k 5 500 node --import tsx --test test/doc-numbers-truth.test.ts test/doc-unverifiable-counts.test.ts test/site-status-truth.test.ts test/generated-doc-truth.test.ts test/disclaimer.test.ts`
   Any of these reading a README row count or a status word is a gate on your edit. All must be green — if one legitimately needs its expectation re-derived because the row count genuinely changed, say so explicitly with the number, do not quietly adjust it.
5. **FALSIFIER:** after your fix, re-introduce a duplicate row (copy one row under a second id spelling, or duplicate an existing row) and show your new uniqueness check goes RED naming it. Then restore. Quote both. Also quote the pre-fix measurement (42 rows / 34 ids, 8 duplicated) so the improvement is visible.
6. Report the full mapping honestly: for each of the 8 duplicated ids, which cell you kept, which you deleted, and whether the two cells ever **disagreed on the underlying fact** (not just the wording) — a disagreement in fact is the serious case and must be named.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-readme-duplicate-rows`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `README.md` + `test/site-status-truth.test.ts`, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `docs: one status cell per site — the README published 8 sites twice in two vocabularies`.

## REPORT BACK (≤250 words)
- the 8 duplicated ids with which cell you kept and which you deleted
- whether any pair **disagreed on the underlying fact** (not just wording) — name them loudly if so
- the uniqueness check you added, file:line
- the falsifier, OLD and NEW
- all four doc-truth sibling exits + your file's exit + both tsc exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
