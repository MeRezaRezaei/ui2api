You are lane `l1-per-capability-verdict`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: a failing capability must be visible, not averaged away by a healthy sibling. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE GAP — the same class as everything this round, one level up
`capabilities/roundtrip.json` right now:

| site | classes |
| --- | --- |
| duckduckgo | `ANSWERS` + `RETURNS-DATA` |
| araprat | `RETURNS-DATA` ×3 |
| **youtube** | **`RETURNS-DATA` + `UNATTRIBUTED-NO-TRANSCRIPT`** |
| kimi / tencent-aistudio | `UNATTRIBUTED-NO-ANSWER` |
| deepseek | `UNATTRIBUTED-NO-COMPOSER` |

`measuredRoundTripFor()` in `src/prompt/registry.ts` is **per-site**, so it collapses a site's rows to
one verdict. `youtube_search` returns 10 real rows (healthy) and `youtube_transcript` returns 502
`UNATTRIBUTED-NO-TRANSCRIPT` (broken) — and **at site level youtube reads healthy.** A 502-ing
capability is invisible.

**Why this is the class this round has closed fourteen times, not a new problem:** a checker whose
resolution cannot express the thing it is asked to check. `youtube_transcript` was added to the
vocabulary precisely so its honest outcome would be *recorded* — and then the verdict resolver
discarded it. **A measurement nobody can act on is the same defect as a measurement never taken.**

This matters concretely: a consumer reading `/registry` sees `youtube_search` works and has no way
to learn that `youtube_transcript` does not. `AGENTS.md` already publishes `youtube_transcript` as
"UI path verified, segments LOGIN-GATED" — so the doc and the record disagree about the same surface.

## WHAT TO DO
1. **Read `src/prompt/registry.ts` (`measuredRoundTripFor` and its callers) and
   `test/round-trip-record-truth.test.ts` first.** Establish exactly how rows are collapsed today and
   who reads the verdict.
2. **Make the verdict per-capability where the surface is per-capability.** Decide the honest shape:
   a site verdict that is (a) healthy, (b) contradicted, or (c) healthy **with a named capability
   limitation** — and carry the limitation's class so a consumer can see it. Do NOT invent a fourth
   overall verdict that dilutes the three that exist.
3. **Preserve what already works.** The three existing readings (`ANSWERS`/`RETURNS-DATA` succeeding,
   `UNATTRIBUTED-NO-COMPOSER` **contradicting**, `UNATTRIBUTED-NO-TRANSCRIPT` **qualifying**) must
   keep their meanings and their demote-only property. **A capability-level failure must be able to
   contradict a site claim just as a chat failure can** — decide that explicitly and say why. (Note
   `UNATTRIBUTED-NO-TRANSCRIPT` was deliberately chosen to *qualify*, because a `verified` claim is
   about the surface while the row was about one `videoId` — keep that reasoning coherent rather than
   overwriting it.)
4. **Then reconcile the published claim.** `capabilities/README.md` and `AGENTS.md` both describe
   `youtube_transcript`. If the resolver now surfaces a limitation, the **published** status must
   match what the measurement says — **but only in the direction that makes the claim more honest.**
   Never edit a status to make a gate green, and never silently keep a published claim the resolver
   now contradicts.
5. **Make it visible on the consumer surface** if that is where the verdict is consumed — a capability
   limitation a `/registry` caller cannot see is the same blindness one layer out. Say what you did.

## HARD CONSTRAINTS
- You may edit `src/prompt/registry.ts`, `test/round-trip-record-truth.test.ts`,
  `test/site-status-truth.test.ts`, `test/registry.test.ts`, `capabilities/README.md`, `AGENTS.md`,
  and `src/prompt/verification-class.ts` **only if** the resolver's shape genuinely requires it.
- `capabilities/roundtrip.json` is written **only** by the harness — do not hand-edit a row.
- **DO NOT edit `package.json`** (contested — I own registration).
- DO NOT edit `src/prompt/pool.ts` (dirty, foreign residue), `src/prompt/http.ts`,
  `src/prompt/driver.ts`, `src/cli.ts`, `src/runtime/*`, `src/capabilities/*.ts` (another lane may
  own `youtube.ts`), `scripts/**`, `test/error-redaction.test.ts` (mid-edit by another lane; 2
  pre-existing `tsc` errors), `test/no-internal-error-echo.test.ts` (ARMED security gate — do not
  weaken), `test/verification-class.test.ts` (a lane just landed work there), `test/pool-refusal-truth.test.ts`,
  `test/error-contract.test.ts`, `test/helpers/error-contract-measure.ts`, `test/gate-wiring.test.ts`,
  `test/credential-leak-gate.test.ts`.
- **Do NOT redeploy or restart the daemon.** If a deploy is genuinely required, say so in your report
  instead of doing it. Leave it running.
- Never write to `data/**`, never launch a browser, never hand-edit `.brain/**` beyond the append-only registry row.
- Stage explicit paths; re-check `git status --short` before committing; never `git add -A`.

## VERIFICATION — quote the REAL output
Env quirk: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries areal timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. `timeout -k 5 300 npx tsc --noEmit` and `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` (`error-redaction` has 2 PRE-EXISTING errors — say so and continue if those and only those appear).
2. `timeout -k 5 500 node --import tsx --test test/round-trip-record-truth.test.ts test/registry.test.ts test/site-status-truth.test.ts test/verification-class.test.ts`
   **`round-trip-record-truth` is RED by design on three sites whose own measurement CONTRADICTS a published `verified` claim** (deepseek, kimi, tencent-aistudio). That red is not yours. Confirm your change did not add to it — and if your change makes any of those *stop* being red, that is a **defect you must report loudly**, not a win.
3. **The youtube line, before and after, quoted verbatim.** Before: `youtube  CLAIMED yes | PUBLISHED yes | MEASURED yes`. After must make the `UNATTRIBUTED-NO-TRANSCRIPT` row visible at the level a reader acts on — quote exactly where it appears now.
4. **THE FALSIFIERS.** On byte-identical copies, then restore:
   (a) flip `youtube_search` to a healthy row and delete `youtube_transcript`'s row → the limitation must disappear from the verdict (a limitation that cannot clear is not a measurement). Quote both.
   (b) a capability-level **contradiction** (not a qualify) on an otherwise-healthy site → must be able to demote the site. Quote it. If you decided capability failures can only ever qualify, defend that with a reason and pin it.
   (c) revert the resolver to per-site → your pins must go RED. Quote. **Run this one.**
5. Anti-vacuity on every gate you touch: reverting turns a pin red. Quote.
6. Any hand-typed case count you change: re-derive it from the run and say the number observed.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-per-capability-verdict`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `src/prompt/registry.ts` + `test/round-trip-record-truth.test.ts` (+ docs if reconciled), start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `registry: a capability that measures broken is visible even when its sibling measures healthy`.

## REPORT BACK (≤300 words)
- how the per-site collapse works today, `file:line`
- the verdict shape you chose and why, and where the limitation is now visible
- whether a capability-level CONTRADICTION can demote a site, with your reasoning
- the youtube line before and after, quoted
- falsifiers (a)(b)(c), quoted
- any published-status reconciliation you made, and in which direction
- tsc + all suite exits, and confirmation the intended red did not grow
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
