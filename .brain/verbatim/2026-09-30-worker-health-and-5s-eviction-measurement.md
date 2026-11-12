You are an L1 goal-agent in /home/me/Documents/projects/ui2api. You own EXACTLY ONE goal (GOAL 170) end to end. Do NOT expand into a neighbour's goal, do NOT spawn subagents. Act early; this goal is mostly measurement.

## THE GOAL (from .brain/verbatim-goals.md, ROUND N+112)

GOAL 170: the worker-health fix is **hermetic-only**, and the 5s probe bound is a **NEW eviction policy adopted by analogy rather than measurement**.

Two separate unproven things, and they are different kinds of unproven:

**(1) No live proof the health signal is now true.** GOAL 169 replaced `isWorkerUsable`'s discarded CDP answer with a real one, pinned hermetically against a faithful double. But **no live site was driven**, so "a real vanished target now reads `dead`" is unproven — and the sweep that produced the original finding (`v0`, 4 requests, **no v0 tab visible to CDP** while `/status` reported the worker `live`) is exactly the evidence that is missing.

**(2) A number in the code is a consistency argument, not a correctness one.** `WORKER_PROBE_TIMEOUT_MS = 5_000` was chosen to match the existing `pageAlive(ms = 5000)` precedent in `src/prompt/driver.ts`. **That is a CONSISTENCY argument.** The consequence is real: a page merely slow to answer a trivial `evaluate` (>5s) is now **evicted from the warm pool** where before it was kept. That is a capacity regression traded for an honesty gain, and the trade is only justified if the eviction rate is measured to be near zero.

## WHAT IT TAKES

1. **Confirm the deploy first.** HEAD is pushed at `74f7f1a`. Poll `GITLAB_HOST=gitlab.pubg-sell.ir timeout -k 5 60 glab api "projects/5/pipelines?ref=main&per_page=1"` and the jobs endpoint until the **`deploy`** job is `success`. Then confirm the running binary is the new one: `GET /health → liveness.build.commit` must equal the new HEAD, and `grep -c WORKER_PROBE_TIMEOUT_MS /opt/ui2api/dist/prompt/pool.js` must be > 0. **If the stamp has not moved, STOP and report that — do not measure the old binary and call it a result.**
2. **Part (1) — the live health proof.** Fire ONE `v0` request (the site that produced the finding) while sampling `GET /status` and `http://127.0.0.1:9222/json/list` CONCURRENTLY, on a real interval, for the duration of the request. You are looking for the moment the two disagree or agree: a worker the pool calls `live` while no CDP target exists for the site, and then whether the new probe reports otherwise. **Record both signals with timestamps** so the comparison is real and not a single lucky sample. One request; at most 3 total across this goal.
3. **Part (2) — measure the latency the 5s bound is really guarding.** `page.evaluate(() => 1)` round-trip latency, per site, on the pages the pool is actually holding. Read the current workers from `/status`, take their sites, and sample the round-trip. **The question is narrow and quantitative: does any real site exceed 5s on a trivial evaluate?** If the answer is yes, that number is a real capacity cost and must be reported as such, not smoothed over. If it cannot be measured on this box, **say so plainly and leave the number under review rather than leaving it in place because it looked like the neighbour's.**
4. **Report the eviction consequence honestly.** If latency measurement shows a real risk, the honest options are: raise the bound with the measurement as its reason, or keep it and name the eviction risk in the code. **Do not silently keep a number you cannot justify.**

## HONESTY CONSTRAINTS (binding)

- **A consistency argument is not a measurement.** If 5s cannot be justified by a measurement, it must be recorded as un-justified — in the code, not only in a commit message.
- **Never fabricate a round trip or a latency number.** Every number you report must come from a command you ran and quoted.
- **A challenge on a real logged-in account is the one failure this project cannot undo.** Serial only, one model at a time, never concurrent, never fire into a busy pool (poll `/status` until `busy == 0 && queued == 0` first). At most 3 live requests for the whole goal; say how many you used.
- **Do NOT restart the daemon, do NOT kill workers, do NOT modify anything under `/opt/ui2api`, do NOT touch `data/` or the vault.** The deploy already happened; this goal only observes.
- The sweep is a DATED RECORD, never a CI test.

## FILES

- You own: `src/prompt/pool.ts` (ONLY the probe bound and its comment, and only if a measurement justifies changing it or if the justification must be recorded in code), `scripts/audit/model-answers-audit-2026-09-30.md` (APPEND a dated section; prior sections are history and must not be rewritten), and a new dated audit file if that reads better.
- You must NOT edit: `test/status-honesty.test.ts`, `test/verification-class.test.ts`, `test/model-verification-consistent.test.ts`, `src/prompt/driver.ts` (its `pageAlive` is the precedent you are comparing against — read it, do not change it), `src/prompt/registry.ts`, `src/prompt/openai.ts`, `src/prompt/http.ts`, `src/prompt/verification-class.ts`, `src/runtime/dom-primitives.ts`, `src/profile/profile.ts`, `capabilities/**`, and `.brain/**` (the orchestrator owns the goals index).
- `capabilities/model-verification.json` is **off-limits** unless a measurement here changes a row's class, and a row is re-derived by `classifyOutcome` — never hand-filed.
- Scratch scripts go OUTSIDE the repo (e.g. `/tmp`) or in a directory you delete before reporting. Do not leave a `.tmp-*` directory in the tree.
- Repo state: committed at `74f7f1a`, tree clean. Do NOT `git add -A`, do NOT commit — leave work in the tree and report the exact file list.
- `npm run test:unit` on this box has pre-existing EACCES failures (`data/browser/headless-test` is mode 0700 owned by `ui2api`, the suite runs as `me`). Environmental. Run targeted files.

## RULES
- EVERY command gets a real timeout sized to what it really does. A pipeline is minutes; a live request is up to 200s. Exit 124 is a NAMED FAILURE you report.
- Never fabricate a verification, a test pass, or a measurement.

## DELIVER
1. Deploy evidence: pipeline id, `deploy` job status, `liveness.build.commit`, and the `grep -c` count. If this failed, LEAD with that.
2. Part (1): the concurrent `/status` + `/json/list` samples with timestamps, and whether the health signal and the CDP reality AGREED or DISAGREED — with the raw evidence, not a summary.
3. Part (2): the measured per-site `page.evaluate` round-trip latency, the sample count, and the answer to the narrow question — does any real site exceed 5s? If unmeasurable, say so plainly.
4. What you did about the 5s bound, and the REASON in measurement terms (or the reason it is recorded as un-justified).
5. Live requests used, out of the budget.
6. Commands run and real output.
7. Files changed.
8. What you could NOT prove, named plainly.
