You are lane `l1-restart-worker-teardown`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: `restartBrowser()` must not orphan a pooled driver's page. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GOAL — already investigated and confirmed by a read-only lane, with the citations
`src/prompt/pool.ts:945` — `restartBrowser()` does `this.workers = []` with **no per-worker teardown**. It is the ONLY eviction path in the file that drops the array without closing: the spawn-failure path at `:911`, the measured-dead paths at `:1049`/`:1056`, the reaper at `:1201`, the eviction sweep at `:1289`, and `close()` at `:1446` all call `driver.close()`.

Consequences, each traced in code:
- **An IDLE dropped worker never gets `release()`**, so its page is never closed — it stays open **forever** in the operator's own Chrome, in attach mode.
- **A BUSY dropped worker self-cleans** (its own later `release()` calls `discardPage()` at `:1069`), which is why this has stayed invisible.
- Nothing can reach the dropped ones afterwards: `drainWorker` is gated on `this.workers.includes(worker)` (`:1077`), and `close()`/the sweep iterate the now-empty array.
- **`/status` is blind** (`:1387-1391`): reports `0` workers while N tabs are live. The pool then respawns to `max`, so live tabs = `max` + orphans, with no signal anywhere.
- **Reachable in attach mode**, via the sole caller at `:915`, gated only on `realProfileOnly` (`tencent-aistudio`, `profile.ts:411`) plus a blocked-message regex at `:913`. Nothing excludes attach.

The suggested minimal fix (from the audit — judge it yourself, do not paste it blindly):
```ts
const dropped = this.workers;
for (const w of dropped) { try { await w.driver.close(); } catch { /* already gone */ } }
this.workers = [];
```
Follow the file's own teardown shape at `:1442-1450`.

**THE INVARIANT THAT MUST NOT BREAK — this is the whole risk of the change:** in ATTACH mode the browser is the OPERATOR'S OWN Chrome reached over CDP (GOAL 119). `restartBrowser()` must still NOT close `this.browser` (`:936-937`). And `ChatDriver.close()` (`src/prompt/driver.ts:960-978`) closes page → context → browser-only-if-it-owns-it, so closing a driver is safe in attach mode. **Verify that assumption from the code yourself before relying on it** — if `close()` would touch the operator's browser in attach mode, your fix is wrong and you must find a narrower one.

## HARD CONSTRAINTS
- You may edit ONLY `src/prompt/pool.ts`, and at most ONE test file. `test/pool-release-busy-window.test.ts` and `test/pool-atomic-max.test.ts` already exist and are registered — prefer extending one of those, or another already-registered `test/pool-*.test.ts`.
- DO NOT edit `package.json`, `src/cli.ts`, `src/runtime/*`, `src/prompt/openai.ts`, `test/credential-leak-gate.test.ts`, `test/error-redaction.test.ts`. `src/prompt/pool.ts` has **uncommitted residue from another lane** (39 added lines, GOAL 239's `release()` work) — it is already committed as `2eaf900` plus dirt; read it, preserve it, do NOT revert it, and do not stage it wholesale if it contains foreign changes — stage only your own hunk and say so in your report.
- DO NOT `git add -A`. Re-check `git status --short` immediately before committing.
- Never launch a real browser in a test.

## VERIFICATION — run these and quote the REAL output
Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` — note: `test/error-redaction.test.ts` currently has 2 pre-existing `tsc` errors from ANOTHER lane's in-flight edit. If your run reports those and ONLY those, say so and continue; any error in your files is yours.
3. `timeout -k 5 420 node --import tsx --test <your test file>` plus the sibling pool suites: `timeout -k 5 420 node --import tsx --test test/pool-release-busy-window.test.ts test/pool-atomic-max.test.ts test/pool-deadline.test.ts test/pool-refusal-truth.test.ts`
4. MUTATION PROOF: revert the teardown and show your new test goes RED, restore, show GREEN. Quote both.
5. **The safety property, proven by a falsifier and not by assertion of intent:**
   (a) a dropped worker's driver `close()` is called **exactly once** (not twice — a double close is its own bug);
   (b) `this.browser.close()` is **NOT** called in attach mode by `restartBrowser()` — prove this by making the fake browser's `close()` throw or record if touched, and showing it is never reached;
   (c) a dropped driver's close failing must not abort the loop for the remaining drivers.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-restart-worker-teardown`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `src/prompt/pool.ts` + your test file, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — other lanes append concurrently. Append only; never rewrite or sed it; if your row seems to vanish, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `pool: restartBrowser closes every dropped driver, so an idle tab never orphans in the operator's Chrome`.

## REPORT BACK (≤250 words)
- what you found about `driver.close()` in attach mode, cited, and the fix with file:line
- the three safety falsifications (a)(b)(c) quoted
- whether you staged only your own hunk (and what foreign changes remain in `pool.ts`)
- tsc + all suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
