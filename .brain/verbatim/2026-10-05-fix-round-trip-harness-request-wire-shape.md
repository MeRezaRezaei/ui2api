You are lane `l1-roundtrip-harness-wire`, LEVEL L1, in the repo /home/me/Documents/projects/ui2api (TypeScript, node:test, npm).

## Child level contract (LAW 7 — you are L1, do not drift)
You OWN exactly ONE goal end to end: the round-trip harness must speak a request shape the daemon actually accepts, so a measurement is a measurement. You must NOT expand into a neighbouring goal and must NOT do any other lane's work. You MAY nest further subagents (L2, depth ≤ 5) for read-only research; anything you nest is L2 and does exactly the narrow thing asked.

## THE BUG — found and reproduced by me at the orchestrator level, minutes ago
`scripts/audit/record-roundtrip.mjs` posts `{ model: site, prompt, stream: false }` to `POST /v1/chat/completions` (`:144-146`). **That is the wrong wire shape.** Measured against the live daemon on `127.0.0.1:9797`:

```
POST /v1/chat/completions  {"model":"gemini","prompt":"hi"}
  → 400 {"error":{"message":"messages must contain at least one non-empty text part","param":"messages"}}

POST /prompt  {"site":"gemini","prompt":"Reply with exactly: PONG-1665cf3919de"}
  → 200 {"ok":true,"answer":"Gemini said\n\nPONG-1665cf3919de","chunkCount":10,
         "doneReason":"stable","url":"https://gemini.google.com/app/fd6b…","title":"Pong Ping Test Response - Google Gemini"}
```

So the harness's 400 was **its own malformed request**, not a site failure — and a `--dry-run` against the live daemon duly reported `httpStatus:400, answerChars:0, probeNonceMatched:false`, which reads as "gemini did not answer" when in fact **gemini answered perfectly**. That is the worst possible failure for this lane: a measurement tool that manufactures a false negative about a real site.

## WHAT TO DO
1. **Fix the request shape.** Prefer `POST /prompt` with `{site, prompt}` — it is the daemon's own public wire and is proven working. (If you judge `/v1/chat/completions` with a proper OpenAI `messages` array to be the better surface for a *consumer-facing* record, that is defensible too — but say why. Do not keep a shape the daemon rejects.)
2. **Fix the failure classification too.** Even with the right shape, the harness must not report a **client-side rejection** (4xx from a malformed request, a 404 route, an auth gate on the harness itself) as though it were a site that failed to answer. Distinguish: `transport refused` / `harness request rejected` / `site answered` / `site genuinely did not answer`. A 4xx before the daemon ever touches a browser is **not** a round-trip outcome and must not produce an `UNCLASSIFIED` row that reads like a site verdict. This is the same class as the registry lane's finding that a gate which cannot fire is the defect this whole round exists to kill.
3. **Run it for real.** A live daemon IS up on `127.0.0.1:9797` and `gemini` genuinely answers. Run `--site gemini` (NOT `--dry-run`) and let it write a real measured row with `probeNonceMatched:true`. Then repeat for as many of the 7 receipted sites as you can get honest results for — `araprat, deepseek, duckduckgo, gemini, kimi, tencent-aistudio, youtube` — and for the capability surfaces use `--capability` with a real `--args` payload. **A site that fails, is login-gated, or challenges you gets recorded as its TRUE class** (`login-gated`, `challenge`, `UNCLASSIFIED`, whatever `classifyOutcome()` returns) — that is a correct measurement, not a failure of the harness. Never edit a row by hand to make the gate greener.
   - Budget: each probe drives a REAL browser against a REAL site. Be considerate — a handful of probes per site, no hammering, and if a site challenges or rate-limits, record that and move on.
   - If `gemini` works and others do not, that is a genuinely useful result: the gate will then report which sites are measured and which are not, which is exactly its job.
4. **Re-derive the gate's verdict honestly.** After the runs, report the real three-way state.

## HARD CONSTRAINTS
- You may edit `scripts/audit/record-roundtrip.mjs`, `capabilities/roundtrip.json` (only via the harness's own write path — **never hand-edit a row's class, and never hand-add a measured row**), `src/prompt/registry.ts`, `test/round-trip-record-truth.test.ts`, `test/site-status-truth.test.ts`, `test/model-verification-consistent.test.ts`.
- **DO NOT edit `package.json`** — a test-registration act landed there and it is the contested file. `test/round-trip-record-truth.test.ts` still needs registration; I own that.
- DO NOT edit `src/prompt/http.ts`, `src/prompt/pool.ts` (dirty, foreign residue), `src/cli.ts`, `src/runtime/*`, `src/capabilities/*` (the runner sources), `test/error-redaction.test.ts` (mid-edit by another lane; 2 pre-existing `tsc` errors), `test/no-internal-error-echo.test.ts`, `test/capability-untested-critical-path.test.ts`, `test/capability-output-truth.test.ts`, `test/gate-wiring.test.ts`, `test/production-readiness-gate.test.ts`, `test/credential-leak-gate.test.ts`.
- NEVER write to `data/**` beyond what the daemon itself does, never `git add -A`, never hand-edit `.brain/**`.
- Stage explicit paths; re-check `git status --short` before committing.

## VERIFICATION — quote the REAL output
Env quirk: `export TMPDIR=/home/me/.cache/orch/tmp` (set it; /tmp/codeg-acp returns ENOSPC on tsx IPC pipes). Every command carries a real timeout sized to its real duration; exit 124 is a NAMED FAILURE you report, never a silent retry.
1. **The proof the bug existed and is fixed:** run `--site gemini --dry-run` BEFORE your fix and quote `httpStatus:400 … probeNonceMatched:false`; run it AFTER and quote `httpStatus:200 … probeNonceMatched:true … answerChars>0`. Both runs, side by side.
2. The real run: quote the committed row for gemini from `capabilities/roundtrip.json` — `class`, `probeNonceMatched`, `answerChars`, `doneReason`, `observedPage`, `daemonCommit`, `measuredAt`. And for every other site you probed, quote its true class.
3. **A client-side rejection must NOT read as a site verdict.** Prove it: point the harness at a bogus route or a malformed body in a scratch run and show it refuses with a NAMED reason and writes nothing, rather than recording `UNCLASSIFIED`.
4. `timeout -k 5 420 node --import tsx --test test/round-trip-record-truth.test.ts test/model-verification-consistent.test.ts test/site-status-truth.test.ts test/registry.test.ts` and `test/no-fabricated-traffic.test.ts`.
5. `timeout -k 5 300 npx tsc --noEmit` and `timeout -k 5 300 npx tsc -p tsconfig.test.json --noEmit` (`error-redaction` has 2 pre-existing errors from another lane — say so and continue if those and only those appear).
6. **ANTI-VACUITY:** confirm the gate still goes RED when a measured row is deleted for a still-claimed site. If you closed gaps by measuring, a gap that reappears must be caught.

## REGISTRATION GATE — your FIRST ACTION, before reading anything else
Append one row to `.brain/agent-registry.md` (repo root, table style): agent id `l1-roundtrip-harness-wire`, level L1, rung EXECUTE, parent `L0-brain-restart`, artifact `scripts/audit/record-roundtrip.mjs` + `capabilities/roundtrip.json`, start time (ISO), status `running`. Flip that row to `done` with what you proved when finished. Register BEFORE your first read.

NOTE: `.brain/agent-registry.md` is CONTENDED — append only; never rewrite or sed it; if your row vanishes, re-append and say so.

## COMMIT
Work briskly, commit EARLY once verified. Message style: lowercase, imperative, e.g. `audit: the round-trip harness speaks the daemon's wire, so a 400 is a bug here and not a site that failed to answer`.

## REPORT BACK (≤300 words)
- the before/after dry-run for gemini, quoted (400 vs 200 + nonce matched)
- the measured row for gemini, quoted from the file
- per site probed: the TRUE class, and how many you got
- the client-side-rejection proof, quoted
- the three-way state now (CLAIMED / PUBLISHED / MEASURED), and **whether the gate is GREEN or honestly RED — if RED, exactly which sites and why**
- all tsc + suite exits
- commit sha
- anything found but not fixed (one line each)
- whether your registry row survived

Do not ask questions. Do not re-plan. Do not wait for approval.
