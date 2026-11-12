You are lane `l1-wall-arm-all-arms`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: every wall-as-success arm in a runner must be judged, not just the first. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GOAL — falsified twice by an audit lane, reproduce both before fixing
`test/capability-untested-critical-path.test.ts:300` — `servesWallAsSuccess` scans a window of ±700 chars around **the first** `answer: r.answer` (`DRIVER_ANSWER_ARM` is non-global), so a runner with SEVERAL answer arms is only judged on one of them. Two falsifiers the audit actually ran:

(a) a **guarded** `listConversations` in the same file vouches for an **unguarded** `chat` arm 200 chars away → the predicate returns `false` and the defect is never reported.
(b) guard the **first** arm, leave a **second** one unguarded → still `false`, defect unreported.

**This is the exact shape `test/test-timeout-discipline.test.ts` was just fixed for one file over** (a non-global first-match scan where a neighbour's fix vouched for an unrelated one), and that gate is now the model: it derives every occurrence and **attributes** each to the construct it belongs to. Read `test/test-timeout-discipline.test.ts`'s `callBinding` / `receiverBefore` / `enclosingBlock` for the shape to follow, and reuse the same discipline here.

The fix must make the check run over **every** arm in a runner, not the first. Scope the window to the **enclosing method/function** of each arm rather than a fixed ±700 chars, so an arm's verdict cannot borrow a neighbour's guard. Note the file already has a `methodRegion`-style pattern for its `listConversations` pin — follow what is there rather than inventing a second mechanism.

## HARD CONSTRAINTS
- You may edit ONLY `test/capability-untested-critical-path.test.ts`. If the real predicate genuinely cannot be made total from the test file alone, say so and stop — do NOT reach into `src/` for this one; the sibling gate's `servesWallAsSuccess` is already test-local (an earlier lane proved no `src/` export is needed).
- DO NOT edit `package.json`, `src/**`, `test/capability-output-truth.test.ts` (just closed by another lane in `38a89e4`), `test/gate-wiring.test.ts`, `test/production-readiness-gate.test.ts`, `test/credential-leak-gate.test.ts`, `test/error-redaction.test.ts`.
- DO NOT `git add -A`. Stage explicit paths; re-check `git status --short` immediately before committing.
- Do NOT weaken or delete an assertion to get green. A newly-reported REAL defect that the widened scan finds must be reported to me, not suppressed — if your fix turns the corpus red because it now sees a defect it previously missed, **that is the point**, and you must say so with the exact finding.

## VERIFICATION — run these and quote the REAL output
Env quirk on this box: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit`
2. `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` — `test/error-redaction.test.ts` has 2 PRE-EXISTING errors from another lane. If your run reports those and ONLY those, say so and continue; anything in your file is yours.
3. `timeout -k 5 420 node --import tsx --test test/capability-untested-critical-path.test.ts`
4. The sibling that shares the corpus: `timeout -k 5 420 node --import tsx --test test/capability-dispatch.test.ts test/capability-output-truth.test.ts` — must stay green.
5. **THE TWO FALSIFIERS, run against the ORIGINAL code first so the improvement is visible.** Work in a byte-identical SCRATCH COPY (verify with `cmp`) so no concurrent lane ever sees a temp runner, and delete the scratch tree afterwards:
   (a) guarded `listConversations` + unguarded `chat` arm 200 chars away → OLD gate **green**; NEW gate must go RED naming the unguarded arm.
   (b) first arm guarded, second arm unguarded → OLD gate **green**; NEW gate must go RED.
   Then, on the REAL corpus, report honestly: does the widened scan find any real unguarded arm that the old one missed? If yes, name it and say whether the gate is now RED because of it. **Confirm no stray file survives** (`ls` the scratch path → must not exist; `ls src/capabilities/ | wc -l` must equal its pre-run value).

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-wall-arm-all-arms`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `test/capability-untested-critical-path.test.ts`, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — other lanes append concurrently. Append only; never rewrite or sed it; if your row seems to vanish, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `test: judge every wall-as-success arm, not just the first one in the file`.

## REPORT BACK (≤250 words)
- the mechanism you used to reach every arm and scope each window to its method, file:line
- falsifiers (a) and (b) quoted, OLD and NEW
- whether the real corpus is now RED, and if so the exact arm it names
- confirmation that no stray file survived
- tsc + suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
