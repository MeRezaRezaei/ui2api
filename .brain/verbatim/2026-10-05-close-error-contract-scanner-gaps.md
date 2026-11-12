You are lane `l1-scanner-dup-and-indirection`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: one implementation of the error-contract scan, able to see every code the daemon serves. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE CLASS — this is instance 11 and 12 of one repeated defect
Across this round the repo has closed ~10 instances of a single class: **a checker whose recognition cannot express what the code does.** Two more survive, and I verified both myself just now.

**(1) A hand-copied scanner.** `test/pool-refusal-truth.test.ts:78-81` holds its OWN copy of the README-table parser:
```ts
function declaredContract(): Map<string, number> {
  const doc = readFileSync(join(ROOT, "README.md"), "utf8");
  const out = new Map<string, number>();
  for (const m of doc.matchAll(/^\|\s*(\d{3})\s*\|\s*`([a-z_]+)`\s*\|/gm)) out.set(m[2]!, Number(m[1]));
  return out;
}
```
That `([a-z_]+)` is the **same blind class** just fixed in `test/helpers/error-contract-measure.ts:48` (now `CODE_CLASS = "A-Za-z0-9_-"`). So `pool-refusal-truth` cross-checks the codes the daemon serves against a declared set that **cannot contain `ui2api_driver_error`** — the row a previous lane just added to the README table. Two copies of one parser, one fixed, one not: the fix can drift back the moment someone edits either.

**(2) Indirection blindness.** `SHAPE_MESSAGES` codes — `unknown_site`, `not_chat`, `bad_request` at `src/prompt/http.ts:1806-1815` — reach the wire **through a variable** (`return { code: SHAPE_MESSAGES.unknown_site }`), so even the now-correct source scanner cannot see them. The harvest pattern looks for `return { code: "…" }` with a *literal*. A code behind a lookup table is invisible.

## WHAT TO DO
1. **Read both files first**, plus `test/helpers/error-contract-measure.ts` and `test/error-contract.test.ts`, and confirm both defects yourself before touching anything.
2. **Delete the duplicate.** `declaredContract()` must not be a second implementation. It should consume the SAME exported helper the other gates use — one parser, one character class. If the helper is not yet exported in a shape this file can use, export it. **A hand-copied parser is the defect; do not "fix" the copy in place.**
3. **Close the indirection gap, or bound it honestly.** A code behind `SHAPE_MESSAGES.<name>` must be measurable. Prefer a real approach (resolve the lookup, or scan the table's own literals and follow each one). If closing it fully needs an AST and that is disproportionate, then say so plainly and make the residual **visible and named** rather than silent — a documented, bounded gap beats an invisible one. **Do not silently leave it.**
4. **Prove the vocabulary actually grew.** Report the served-code count before and after, and name the codes that only became visible. The README table must gain a row for anything newly visible, or the bidirectional check that the previous lane added goes red — that check is armed.
5. **Anti-vacuity on both halves.** Reverting the character class must turn your pins RED; removing the `SHAPE_MESSAGES` resolution must too. Quote both.

## HARD CONSTRAINTS
- You may edit `test/pool-refusal-truth.test.ts`, `test/helpers/error-contract-measure.ts`, `test/error-contract.test.ts`, `test/production-readiness-gate.test.ts`, `src/prompt/http.ts` **only if** the indirection genuinely cannot be closed test-side, and if you touch `http.ts` stage ONLY your own hunk.
- **DO NOT edit `package.json`** (contested — I own registration).
- DO NOT edit `src/prompt/pool.ts` (dirty, foreign residue), `src/prompt/driver.ts`, `src/cli.ts`, `src/runtime/*`, `src/capabilities/*`, `scripts/**`, `README.md` or `capabilities/README.md` **unless** a newly-visible code must be documented there, and then ONLY as an added table row — never by relaxing a check. `test/error-redaction.test.ts` is mid-edit by another lane with 2 pre-existing `tsc` errors; `test/no-internal-error-echo.test.ts` is an ARMED security gate — do not weaken it.
- Do NOT weaken or delete an assertion to get green. If a newly-visible code has no honest README row, write the row.
- Stage explicit paths; re-check `git status --short` before committing; never `git add -A`.
- **Do NOT redeploy or restart the daemon.**

## VERIFICATION — quote the REAL output
Env quirk: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit` and `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` (`error-redaction` has 2 PRE-EXISTING errors — say so and continue if those and only those appear).
2. `timeout -k 5 500 node --import tsx --test test/pool-refusal-truth.test.ts test/error-contract.test.ts test/production-readiness-gate.test.ts test/no-internal-error-echo.test.ts`
3. The served vocabulary before/after, with the named newly-visible codes.
4. Anti-vacuity, both halves, quoted.
5. If `round-trip-record-truth` is in your run: it has **1 intended RED** (four sites published `verified` but unmeasured). That red is not yours — confirm your change did not add to it and say so.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-scanner-dup-and-indirection`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `test/pool-refusal-truth.test.ts` + `test/helpers/error-contract-measure.ts`, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `test: one error-contract parser, and a code behind a lookup table is as blind as one behind a blind regex`.

## REPORT BACK (≤250 words)
- confirmation of both defects, cited
- how the duplicate was removed (what now exports what)
- how the `SHAPE_MESSAGES` indirection was closed, or the exact residual you bounded and how it is visible
- the vocabulary before/after and the newly-visible codes
- any README table row you added
- anti-vacuity, both halves, quoted
- tsc + all suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
