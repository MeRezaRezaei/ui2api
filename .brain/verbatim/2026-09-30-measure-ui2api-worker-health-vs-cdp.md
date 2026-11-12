You are an L2 narrow agent in /home/me/Documents/projects/ui2api. You do EXACTLY this one measurement and nothing else. Do not re-plan, do not widen scope, do not spawn subagents, do not edit any file in the repo. Read-only plus `/tmp` scratch.

## CONTEXT

A worker's health probe was reading facts about the SHARED browser context instead of the worker's own page, so a neighbour's `about:blank` could answer on its behalf and report a worker `live` when its own page was gone. That is fixed and the fix is NOW DEPLOYED.

A previous sweep measured the disagreement: `/status` reported `copilot=live` on **12 of 12** samples over ~58s while CDP (`http://127.0.0.1:9222/json/list`) listed **no copilot target on any sample**. **Whether that disagreement is resolved on the wire is unmeasured**, and it is the only thing you are here for.

## STEP 1 — CONFIRM THE DEPLOY (report verbatim, pass or fail)

The orchestrator has already confirmed these, but **re-run them yourself** — do not take them on trust:
```
git rev-parse --short HEAD
curl -sS -m 20 http://127.0.0.1:9797/health | python3 -c "import json,sys; print(json.load(sys.stdin)['liveness']['build'])"
grep -c "page.context()" /opt/ui2api/dist/prompt/pool.js        # MUST be 0 — this is the REMOVED line
grep -c "unprobed" /opt/ui2api/dist/prompt/pool.js              # MUST be > 0
```

**Use `grep -c "page.context()"` expecting 0, NOT a name that exists in both versions.** A previous gate grepped for a symbol present in the old code too, passed against the UNFIXED build, and would have certified the wrong binary. `page.context()` was removed by the fix, so 0 proves the removal is deployed. If `live.shortCommit` != HEAD, or that count is not 0: **STOP and report, take no samples.**

## STEP 2 — THE SAMPLING

- **At rest first**, no request in flight, ~30s, to observe idle workers.
- Then a **request window** if and only if the pool is idle.
- Sample `GET /status` and `GET http://127.0.0.1:9222/json/list` **CONCURRENTLY** on a real interval (~2-5s), timestamping every sample. Scratch script under `/tmp` only.
- Total sampling ≥ 90 seconds.
- For each sample cross-reference every worker's `site` + `health` against the CDP target URLs. **Report the raw per-sample table, not a summary.**

**The question has a THIRD possible answer, and it is the most likely one: a worker may now read `unprobed` rather than `live` or `dead`.** That is the intended new value — it means "not measured", and the worker keeps its slot. Do not count `unprobed` as agreement or as disagreement without saying which it is. Also note the pool may have RESPAWNED workers since the earlier sweep, so a site that showed `live` then may not exist now; report what is actually there.

**If the signals still disagree, that is the finding.** Report it with raw evidence. **Do not re-sample until it looks better** — a table where 3 samples agree and 1 disagrees is not "it agrees", and reporting only the flattering samples is the failure this project keeps paying for.

## STEP 3 — OPTIONAL REQUEST WINDOW

Only if `busy == 0 && queued == 0` (poll `/status`, bounded, never fire into a busy pool): fire **one** request for a site that showed the disagreement (`copilot` was the measured one, `v0` the original) and sample concurrently for its duration. Serial only, never concurrent. **At most 2 live requests**; say how many you used.

**A challenge on a real logged-in account is the one failure this project cannot undo.**

## CONSTRAINTS

- Do NOT edit any repo file. Delete `/tmp` scratch when done.
- Do NOT restart the daemon, do NOT kill workers, do NOT modify `/opt/ui2api`, do NOT touch `data/` or the vault, do NOT fire CI.
- EVERY command gets a real timeout sized to what it does. Exit 124 is a NAMED FAILURE you report.
- **Never fabricate a measurement.** Every number comes from a command you ran and quoted.

## DELIVER

1. The step-1 deploy checks, verbatim, pass or fail.
2. The step-2 raw per-sample table: timestamp, each worker's `site`+`health`, and the CDP target URLs. Both windows.
3. **The verdict, stated precisely**: do the signals AGREE, DISAGREE, or is the evidence MIXED? If mixed, give the exact counts. Say explicitly how many samples read `unprobed`.
4. Live requests used, out of the budget.
5. What you could NOT measure, named plainly.
