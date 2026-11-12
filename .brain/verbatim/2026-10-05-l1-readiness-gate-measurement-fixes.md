You are lane `l1-readiness-gate-measured`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: `test/production-readiness-gate.test.ts` must MEASURE what it claims to certify. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GOAL
This gate's own prose says the stored state **cannot lie**, but three of its twenty measurable criteria do not measure anything. A read-only audit ran falsifiers against all three; reproduce each one before you fix it.

1. **Criterion 3.3 (`:83`) is a NAME grep standing in for a measurement.**
   `/typedClientErrorCodes/.test(readFileSync("test/error-contract.test.ts"))` — it asserts the *identifier appears in the file*. The audit emptied `typedClientErrorCodes`'s body (deleted its `new HttpClientError` scan) and the predicate stayed `true` and readiness stayed green with the real error contract **unmeasured**.
   Fix: actually run the measurement and assert codes exist. `test/error-contract.test.ts` exposes `measureEmitted()`; read it, and if it is importable, call it. If importing a test file is not viable here, extract the measurement into a small shared helper under `test/helpers/` and have BOTH files use it — one implementation, so the readiness gate and the contract gate cannot disagree. Say which you did and why.

2. **Criterion 3.2 (`:82`) is presence, not the bound.**
   `/--test-timeout=\d+/` matches `--test-timeout=120000`, `--test-timeout=999999999` (unbounded) AND `--test-timeout=1` (kills every test). A gate that cannot tell a working bound from both a hang and an instant kill is not a gate.
   Fix: assert the value equals the bound `test-timeout-discipline.test.ts` actually enforces. **Derive it from that file rather than re-typing `120000`** — a re-typed number is the same defect one level down, and `test-timeout-discipline` is exactly the gate that owns that number.

3. **Criterion 3.5 is literally `() => true`.**
   The criterion is labelled "the stored state cannot lie / types compile" and measures nothing. Either make it the real `tsc --noEmit` invocation result, or — if running `tsc` from inside a test is deliberately out of scope — relabel the criterion honestly to say it is a declarative assertion of the CI chain and is verified in CI, so the gate stops claiming a measurement it does not do. **Choose one and say which, and why.** A gate that says "trust me, CI checks this" is honest; one that says "verified" and is `() => true` is not.

Also fix, while you are in the file, the audit's finding **#1**, which is the same class and one line: `test/gate-wiring.test.ts:902` does `src.slice(src.indexOf("export async function guardBrowser"))` with **no `indexOf < 0` guard**, so when `guardBrowser` is deleted `slice(-1)` yields the last character, `fn.length > 0` PASSES on a 1-character string, and only a later regex happens to catch it — so if that throw's wording shifts, the "the guard is gone" precondition is a silent green. That file is in scope for this lane **only** for this one-line fix; change nothing else in it.

## HARD CONSTRAINTS
- You may edit `test/production-readiness-gate.test.ts`, `test/gate-wiring.test.ts` (that ONE line), and — only if you extract a shared measurement — `test/helpers/*.ts` plus `test/error-contract.test.ts`.
- DO NOT edit `package.json` (a concurrent workstream's test-registration act just landed there), `src/cli.ts`, `src/runtime/*`, `src/prompt/*`, `test/credential-leak-gate.test.ts`, `test/error-redaction.test.ts` (another lane is mid-edit and it currently has 2 `tsc` errors — not yours).
- DO NOT `git add -A`. Stage explicit paths; re-check `git status --short` immediately before committing.
- Do NOT weaken or delete an assertion to get green. If a criterion genuinely cannot be measured here, say so and relabel it — do not leave a fake.
- **If you create `test/helpers/<new-file>.ts`:** it is NOT a `*.test.ts`, so it needs no `test:unit` registration, but confirm that against `test/gate-wiring.test.ts`'s own rule before relying on it.

## VERIFICATION — run these and quote the REAL output
Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` — `test/error-redaction.test.ts` has 2 PRE-EXISTING errors from another lane's in-flight edit. If your run reports those and ONLY those, say so and continue; anything in your files is yours.
3. `timeout -k 5 420 node --import tsx --test test/production-readiness-gate.test.ts test/gate-wiring.test.ts test/error-contract.test.ts test/test-timeout-discipline.test.ts`
4. THE FALSIFIERS, each executed against the ORIGINAL code first so the improvement is visible:
   (a) empty `typedClientErrorCodes`'s body → the OLD gate passes; your NEW gate must FAIL. Then restore.
   (b) set `--test-timeout` to `999999999`, then to `1` → the OLD gate passes both; your NEW gate must FAIL both. Then restore.
   (c) delete `guardBrowser` from its source (or rename it, in a scratch copy so you never damage the real file) → the OLD `gate-wiring` "guard is gone" precondition must FAIL to fail; your NEW one must go RED. Then restore.
   Quote every run, old and new.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-readiness-gate-measured`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `test/production-readiness-gate.test.ts` + `test/gate-wiring.test.ts` (one line), start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — other lanes append concurrently. Append only; never rewrite or sed it; if your row seems to vanish, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `test: the readiness gate measures the error contract and the timeout bound instead of grepping for their names`.

## REPORT BACK (≤280 words)
- for each of 3.2 / 3.3 / 3.5: what you made it measure, or how you honestly relabelled it, with file:line
- the gate-wiring `indexOf < 0` fix, file:line
- whether you extracted a shared helper and which file
- all falsifier runs quoted (old and new)
- tsc + suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
