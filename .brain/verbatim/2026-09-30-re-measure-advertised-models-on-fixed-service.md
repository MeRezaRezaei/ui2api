You are an L1 agent. You own ONE goal end to end: re-measure every advertised model against the NOW-FIXED deployed service and rewrite the verification record from real data. You do not classify anything you did not measure.

REPO: /home/me/Documents/projects/ui2api

CHILD LEVEL: L1. You own this one goal end to end. Your children are L2 and do exactly the narrow thing you ask. You MAY nest — the per-model probes are embarrassingly parallel, though see the pacing warning below.

THE OPERATING DOCTRINE — non-negotiable:
1. Parallel-shaped work goes out as nested parallel subagents via codeg's `delegate_to_agent` ONLY. opencode's native `task` tool is DENIED.
2. Long work belongs in CI via `glab` (export GITLAB_HOST=gitlab.pubg-sell.ir) — but the sweep's long part is a live BROWSER round trip per model against a real service, which is not a CI test and must not become one. Run it as bounded local commands.
3. EVERY command carries a real timeout: `timeout -k 5 <secs> <cmd>`. Exit 124 is a NAMED failure you report.
4. Never ask a question whose answer is in code/docs — find it and print it.
5. If you summon a subagent you COLLECT it with `codeg-mcp_get_delegation_status` using `wait_ms`, re-armed until terminal.
6. NEVER `git commit`, `git push`, `git add`, or any broad `git checkout`/`git stash`.

=== WHY THIS EXISTS ===

The operator's mission is "full feature … so we can connect other ai agents to these sites". `GET /v1/models` advertises 22 ids. A previous sweep found **1 of 22 answering**, but that number was a measurement of a WEDGED POOL, not of the models: the deployed binary predated the fix by 4.5 hours, all four pool workers were stuck on copilot, and the known-good control `duckduckgo` — which had answered minutes earlier — returned HTTP 000 after 200s. The current record in `capabilities/model-verification.json` says exactly that, and is honest about it, but it describes a binary that no longer exists.

**THE DEPLOY HAS NOW LANDED AND IS MEASURED GOOD:**
- `GET /status` → `busy 0 / total 1, idle 1, queued 0` — the 4.77-hour wedge is GONE.
- `busyWatchdogMs: 225000` and `perSiteMax: 3` are PRESENT in the live payload.
- `/opt/ui2api/dist/runtime/build-info.json` → `{"commit":"bdee4ac2ea0c2fc205e334b9683c35ea6d0f8838","builtAt":"2026-09-29T22:43:31Z","dirty":true}`, and `/health` reports it via `build.source: "build-stamp"`. **The daemon can finally say which build it is — which is the whole point of GOAL 157.**
- `/health` → `ok: true` with a `stuckness` block: `{"busy":0,"stuck":0,"degraded":false,"reason":"1 idle worker(s), 0 busy — nothing is stuck"}`.
- A real request just returned a real answer: `POST /v1/chat/completions {"model":"duckduckgo",…}` → 200, `finish_reason: stop`, content `Duck.ai said\nGPT-5.6 Luna\n\nPONG-DEPLOY-FIXED\n\n2nd opinion`, and a real `usage` block. **The known-good control now answers again — so the control is live and the previous "contended timeout" rows are falsified as model properties.**

=== YOUR TASK ===

1. **READ FIRST:** `capabilities/model-verification.json` (the current record), `scripts/audit/measure-models.mjs` (the read-only sweep harness), `scripts/audit/model-answers-audit.md` (the prior report, for the vocabulary and the honest framing), and `test/model-verification-consistent.test.ts` (the gate that will judge your record — it defines the legal `class` set, the required fields, and the staleness budget). You are rewriting the DATA, not the gate.
2. **RUN THE SWEEP** with the existing harness against the live service on `127.0.0.1:9797`, one real request per advertised model.
   - **PACING WARNING, and it is a correctness requirement, not a performance note:** the operator's standing rule is "i dont want to get banned from kimi" and "kimi and deep seek has lower limits". The service now paces per-site itself (`UI2API_DEFAULT_MIN_INTERVAL_MS` 1500ms, with 4000ms for kimi/deepseek), but **do NOT fan out concurrent requests across models yourself** — a burst of 22 concurrent browser-driving requests is exactly the signal that gets a real logged-in account challenged, and that failure is the one this project cannot recover from. Run the sweep **SERIALLY**, one model at a time. The harness is designed for this; keep it that way.
   - Give each model a real but bounded per-request timeout (the harness defaults to 150s; that is reasonable). If the sweep is too slow to finish inside your working window, **report the partial sweep honestly and say which models you did not reach** — a partial measurement reported honestly is a result; an extrapolated one is not.
   - Record for EVERY model: the HTTP status, the duration, the pool state at request time (`/status`), and the server's own message. A timeout is a symptom; the pool state beside it is what tells you whether it was contention.
3. **REWRITE `capabilities/model-verification.json`** from that measurement.
   - `daemonCommit` must now be the REAL value the service reports: `bdee4ac2ea0c2fc205e334b9683c35ea6d0f3838`, read from `/health`'s `build.commit` (or `/opt/ui2api/dist/runtime/build-info.json`) — NOT typed by you. Every record's `daemonCommit` should be the build that actually answered.
   - `measuredAt`: date-only is acceptable and was the prior honest choice, but now you can do better — record the real per-request timestamp if the harness captures it. Do NOT invent second-precision times you did not measure.
   - A record may say `ANSWERS` **only** if that model returned a real 200 with real answer text on this run, with a clean-enough pool that the measurement is about the model and not the queue. Anything else must be honestly classified.
   - The class vocabulary is whatever `test/model-verification-consistent.test.ts` accepts — read it and use exactly that closed set. A refused/never-reached model is NOT "broken". The previous record's `UNMEASURED` and `CONTENDED-TIMEOUT` classes exist precisely so you do not have to lie; use them rather than overstating.
   - **The `duckduckgo` control is the falsifier and must be preserved as such** — state in the record why that row matters: it is the row that proves the class is contention when it times out, and proves the service is alive when it answers.
4. **RUN THE GATE** that judges the record: `timeout -k 5 200 npx tsx --test test/model-verification-consistent.test.ts` → 0 fail. If it goes red, the cause is in YOUR data unless the gate itself is wrong — if you conclude the gate is wrong, say so loudly with evidence rather than editing the record to suit it.
5. **ALSO UPDATE `scripts/audit/model-answers-audit.md`** — or write a new dated report beside it — so the record and the human-readable evidence agree. The old report describes a binary that no longer exists; leaving it unlabelled would be exactly the doc-rot this project keeps catching. If you add a NEW report, say so in your report and do not silently delete the old one.

BOUNDS:
- You may modify: `capabilities/model-verification.json`, and add/update a dated audit report under `scripts/audit/`.
- Do NOT modify `test/model-verification-consistent.test.ts` (the gate is your judge, not your subject), any `src/**` file, `package.json`, `README.md`, `AGENTS.md`, `.brain/**` (the orchestrator owns the ledger), or any other `test/**` file.
- Do NOT restart the daemon, redeploy, or kill any pool worker. The service is healthy right now and you have no reason to touch it.
- Every command gets a real `timeout -k 5 <secs>`.

REPORT (terse, this exact shape):
- THE SWEEP: how many models you probed, serially, with the per-request timeout you used, and how long it took
- THE HONEST TABLE: one row per advertised model — id, class, HTTP status, duration, pool state at request time, and the evidence you had
- THE CONTROL: what `duckduckgo` did, and what that proves about the other rows
- THE FALSIFIED CLAIMS: which of the previous record's rows are now proven wrong by this measurement, stated plainly (the previous record said X; the fixed service shows Y)
- `daemonCommit`: where you read it from, and the value
- THE MODELS YOU COULD NOT CLASSIFY, explicitly listed, and why
- GATE RESULT: the exact command and counts
- HONESTY NOTE: what you could not measure, and any place where you are reporting a plausible claim you did not verify
Do not claim anything you did not measure. **A record that overstates is worse than no record, and a challenge on a real logged-in account is the one failure here that cannot be undone — so if anything looks like rate-limiting, BACK OFF and report it rather than pushing through.**
