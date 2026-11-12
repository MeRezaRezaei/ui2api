You are an L1 agent owning ONE slice of GOAL 156 in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, ESM via tsx).

CHILD LEVEL: L1. You own exactly the slice below end to end. You MUST NOT expand into a neighbouring slice, MUST NOT re-plan or re-decide GOAL 156, and MUST NOT touch any file outside the ones named in YOUR SLICE (other L1 agents own those concurrently; a write collision destroys their work). You MAY spawn L2 subagents for narrow sub-tasks inside your own slice only.

THE OPERATING DOCTRINE — obey it, it is not optional:
1. Parallel-shaped work goes out as nested parallel subagents via codeg's `delegate_to_agent` ONLY. opencode's native `task` tool is DENIED — never use it, never recommend it.
2. Long work (full suite, build) belongs in GitLab CI via `glab`, never a blocking terminal. Per-file bounded runs only.
3. EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure you report.
4. Never ask a question whose answer is in the code, docs, or environment. Find it and print it.
5. Every agent knows its level. You are L1; your children are L2.
6. If you summon a subagent you COLLECT it with `codeg-mcp_get_delegation_status` using `wait_ms`, re-armed until terminal.

=== YOUR SLICE: CAUSE D — THE DATED, MACHINE-READABLE MODEL VERIFICATION RECORD AND ITS CONSISTENCY GATE ===

THE PROBLEM (measured, real):
`GET /v1/models` advertises 22 model ids. A live sweep of all 22 against the deployed service produced **1 real answer** (gemini), **2 named sign-out refusals** (kimi, copilot-m365), and 19 that could not be measured because the service stopped serving. Every existing gate checks that an advertised id is ROUTED (not 404 `unknown_model`) — a ROUTING check resolved from a stub, never a WORKING check. `src/prompt/registry.ts` `packageStatusOf` returns `status: "verified"` iff `capabilities/<id>/metadata.json` contains a `verified` object with three STRING fields — the gate is SHAPE only. `"proof PASS 13965"` is prose no code parses. There is no self-healing: nothing downgrades a model after an `ok:false`, so a site that breaks tomorrow still advertises `verified` forever.

This is the same failure class this project exists to prevent: not an error, a plausible-looking result that is false. An agent that materialises one provider per advertised model builds on a list where most entries cannot answer.

WHY A DATED RECORD AND NOT A LIVE PROBE: a live "does it answer" check needs 22 browser round trips; as a CI test it would be red or flaky forever, which is worse than no gate. The enforcement must be a dated, checked-in record plus a hermetic consistency gate. This is the same shape as `capabilities/<site>/session.lock.json`, which already works this way in this repo — READ one of those files first and match its conventions.

YOUR TASK — two deliverables:

(1) A NEW checked-in record file `capabilities/model-verification.json`. Its shape must be, per advertised model id:
```json
{ "model": "gemini", "measuredAt": "2026-09-29T12:05:11Z", "class": "ANSWERS",
  "evidence": "POST /v1/chat/completions -> 200 'Gemini said PONG', 28940ms, pool 0/1 clean",
  "method": "live-v1-chat", "prereq": "vault-replay", "daemonCommit": "<sha>" }
```
with `class` drawn from a small closed set. The HONESTY RULE THAT OVERRIDES EVERYTHING: **a record entry may only say a model ANSWERS if a real measured round trip proved it.** The measured evidence available to you is in `scripts/audit/model-answers-audit.md` (read it in full) plus `scripts/audit/measure-models.mjs`. From that data, `gemini` genuinely ANSWERED (200, real text, clean pool) — that one may be recorded as ANSWERS with its real evidence and the real date. `kimi` and `copilot-m365` genuinely returned named sign-out refusals — record those honestly as their own class (e.g. `SIGN-OUT`) with the server's own message as evidence. **Every other model must be recorded as UNMEASURED or as a CONTENDED-TIMEOUT with the pool state that makes the distinction — NOT as broken, and NOT as working.** Do not invent evidence. Do not extrapolate. If you cannot honestly fill `measuredAt`/`method`/`evidence` for a model, its record must say so in a way the gate can see.

(2) A NEW hermetic gate `test/model-verification-consistent.test.ts` — no browser, no network, no daemon. It must FAIL, naming the offending model, when:
   - an advertised id (derive the advertised set the way the repo already does — look at how `defaultChatSurface()` in `src/prompt/registry.ts` and the existing `test/v1-surface-agreement.test.ts` derive it; do NOT hand-type the 22 ids, a hardcoded list is a snapshot and that mistake was made and fixed repeatedly in this repo) has NO record;
   - a record names a model that is no longer advertised (a stale record);
   - a record claiming a non-unmeasured class is missing `measuredAt`, `method`, or `evidence`;
   - a record is older than a DISCLOSED staleness window — report this as a named, counted BUDGET that must not silently grow, following the `UNDOC_BUDGET = 0` pattern already used in `test/ci-contract-knob-cites.test.ts` (read that file and copy the pattern);
   - any model is recorded as ANSWERS without real evidence (a claim with no evidence behind it).
   Plus a non-vacuity assertion: the gate must itself be provably capable of failing. Follow the repo's existing mutation-proof conventions (look at how other gates in `test/` prove this).
   And run a MUTATION proof yourself: break the record or the gate on purpose in a scratch copy, confirm the test goes RED, restore, confirm GREEN. Report the output.

BOUNDS AND CONSTRAINTS:
- ONLY create/modify: `capabilities/model-verification.json` and `test/model-verification-consistent.test.ts`. You may READ anything.
- Do NOT modify any existing `capabilities/<site>/metadata.json`, `src/**`, `test/**` (other than your new file), `AGENTS.md`, `package.json`, or `scripts/**`. Other agents own those right now. If you believe an existing file must change, DO NOT change it — report file:line + the exact change and the orchestrator routes it.
- Do NOT run the full `npm run test:unit` or `npm test`. Run only your new test: `timeout -k 5 120 npx tsx --test test/model-verification-consistent.test.ts` (check how the repo invokes single files — read package.json and an existing test's imports; node:test). Also run `timeout -k 5 180 npx tsc --noEmit` and report.
- CRITICAL: `npm run typecheck` compiles the TEST tree via `tsconfig.test.json` and your new test file WILL be compiled by it. Make sure it typechecks there too — run `timeout -k 5 180 npm run typecheck` and report.
- Never launch a browser or hit the network. Every command gets a real `timeout -k 5 <secs>`.

REPORT BACK (this exact shape, terse):
- FILES CREATED (path + one line each)
- THE RECORD'S EXACT SHAPE and the closed set of `class` values, with the RULE that governs which class a model may carry
- THE GATE'S RULE LIST, one line each, and for each: what it does when violated
- THE ADVERTISED-SET DERIVATION you used (function + file:line) and why it is not a hand-typed snapshot
- GREEN PROOF: exact command + outcome
- MUTATION PROOF: exact command + outcome with the gate broken
- tsc --noEmit AND npm run typecheck results
- THE HONEST TABLE: for each of the 22 advertised ids, the class you recorded and the evidence you had for it — and an explicit list of any model you could NOT honestly classify
- HONESTY NOTE: anything unverified
Do not claim anything you did not run. A record that overstates is worse than no record.
