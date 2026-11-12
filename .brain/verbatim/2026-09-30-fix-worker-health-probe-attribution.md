You are an L1 goal-agent in /home/me/Documents/projects/ui2api. You own EXACTLY ONE goal (GOAL 171) end to end. Do NOT expand into a neighbour's goal, do NOT spawn subagents. Act early. **The ordering in this goal is load-bearing — read section 3 before doing anything else.**

## THE GOAL (from .brain/verbatim-goals.md, ROUND N+112)

GOAL 171: **the worker-health probe can be answered by ANOTHER worker's page** — the fix is deployed nowhere and is provably insufficient as written.

## 1. WHAT IS MEASURED, AND WHAT IS PROVABLE FROM CODE

- **The GOAL 169 fix is NOT DEPLOYED.** CI 823 died in `get_sources` (TLS `unexpected eof`, exit 128); `verify` and `deploy` were **skipped**; `/health` still reports `5168940`; `grep -c WORKER_PROBE_TIMEOUT_MS /opt/ui2api/dist/prompt/pool.js` = **0**. **The fix is in the tree but running nowhere.**
- **The original finding REPRODUCED on a different site.** 12 concurrent samples over ~58s: `/status` reported `venice=live copilot=live` on **12 of 12**, while CDP (`http://127.0.0.1:9222/json/list`) listed **no copilot target on any sample** (pages present: venice.ai, kimi.ai, claude.ai/login, about:blank). `/status` also showed the sweep had just evicted 2 dead idle pages and respawned 2.
- **The cause is provable from the code alone.** `contexts: 1`, `ctx[0] pages=4` — the driver's context is the **SHARED** browser context, so `candidates = [page, ...ctx.pages()]` in `isWorkerUsable` (`src/prompt/pool.ts`) reaches pages belonging to **other** workers. **A neighbour's `about:blank` (2.4ms) can answer a round-trip on this worker's behalf.** The GOAL 169 fix therefore traded a check that measured the wrong object (the context) for one that can be answered by a **different** object.

## 2. THE QUESTION TO ANSWER HONESTLY — do not skip this

**When the driver's own page cannot answer, is a neighbour's page an acceptable proxy for "this worker is usable"?** Two acceptable resolutions, and you pick:

- **Fix the attribution.** Probe ONLY the worker's own page. If it cannot answer, the worker is not usable. A driver handle that carries only a context is then explicitly not-probeable, and that fact is recorded rather than papered over with a fallback.
- **Accept the proxy and NARROW THE CLAIM.** Then `live` means "some page in this worker's context answered", the field's docs say exactly that, and any consumer is told. A weaker true claim beats a strong false one.

**Silently keeping the strong claim is not an option.** Note the precedent: `pool.ts:459` already says in prose *"A context count is NOT liveness: Playwright returns the cached list after a disconnect"*, and the **browser** probe honours it. A second proxy is the same error wearing a different hat. If you choose to accept the proxy, say so explicitly and name the trade.

## 3. THE ORDER IS LOAD-BEARING — measuring before deploying measures the OLD binary

This exact mistake was made once already this fold: GOAL 170 correctly used **zero** live requests because the deploy had failed, rather than report a measurement of the old build as evidence about the new probe. Do not repeat it.

1. **Deploy FIRST and PROVE it landed.** A pipeline for HEAD (`3d3be7c`) is already running as 831. Poll `GITLAB_HOST=gitlab.pubg-sell.ir timeout -k 5 60 glab api "projects/5/pipelines?ref=main&per_page=1"` and the jobs endpoint until the **`deploy`** job is `success`. A pipeline id proves a job was CREATED, not that it passed — a TLS fetch failure is infrastructure and must be re-run, not reasoned around. Then confirm: `GET /health → liveness.build.commit` equals the new HEAD, **and** `grep -c WORKER_PROBE_TIMEOUT_MS /opt/ui2api/dist/prompt/pool.js` > 0. **If either check fails, STOP and report that. Do not measure and do not report a measurement of the old binary.**
2. **Then** implement the attribution fix.
3. **Then** re-measure live.

## 4. THE LIVE RE-MEASUREMENT, WHEN YOU GET THERE

Fire a request for a site that showed the disagreement (`copilot` is the measured one; `v0` is the original) while sampling `GET /status` and `http://127.0.0.1:9222/json/list` CONCURRENTLY on a real interval, with timestamps, for the duration. **You are looking for the two signals to AGREE.** Report the raw samples, not a summary.

A challenge on a real logged-in account is the one failure this project cannot undo: serial only, never concurrent, never fire into a busy pool (poll `/status` until `busy == 0 && queued == 0` first). **At most 4 live requests for the whole goal; say how many you used.**

## HONESTY CONSTRAINTS (binding)

- **Do not weaken the claim to make the disagreement disappear.** If the honest resolution is that `live` means something weaker, narrow the name and the docs to the weaker truth, rather than finding a proxy that makes the strong claim true.
- **If the live disagreement persists after the fix, that IS the finding.** Report it rather than re-sampling until it looks better. Three samples proving agreement and one proving disagreement are not the same evidence, and reporting only the flattering one is the failure this repo keeps paying for.
- **Never fabricate a measurement.** Every number comes from a command you ran and quoted.
- Do NOT restart the daemon by hand, do NOT kill workers, do NOT modify anything under `/opt/ui2api`, do NOT touch `data/` or the vault. The deploy happens through CI.

## FILES

- You own: `src/prompt/pool.ts` (the probe and its comment), `test/status-honesty.test.ts` (the hermetic pin), `scripts/audit/model-answers-audit-2026-09-30.md` (APPEND a dated section; prior sections are history — the contrast between sweeps is the evidence), and any doc that describes what `live` means.
- You must NOT edit: `test/pool-deadline.test.ts` and `test/pool-refusal-truth.test.ts` (they carry doubles that only expose `evaluate` on `ctx.pages()[0]`, and a previous lane hit exactly that and widened its candidate list instead of editing them — **read them and work within them**), `test/pool-watchdog-fairness.test.ts`, `test/build-identity-and-health-stuckness.test.ts`, `src/prompt/driver.ts` (its `pageAlive` is the precedent you compare against — read, do not change), `src/prompt/registry.ts`, `src/prompt/openai.ts`, `src/prompt/http.ts`, `src/prompt/verification-class.ts`, `src/runtime/dom-primitives.ts`, `src/profile/profile.ts`, `capabilities/**`, and `.brain/**` (the orchestrator owns the goals index).
- If you add a NEW test file it MUST be wired into `scripts["test:unit"]` in package.json AND README's unit-test file count updated, or the GOAL 145 pin reports it unrun. Prefer extending `test/status-honesty.test.ts`.
- Scratch scripts go OUTSIDE the repo (e.g. `/tmp`) or in a directory you delete before reporting. Do not leave a `.tmp-*` directory in the tree.
- Repo state: committed at `3d3be7c`, tree clean. Do NOT `git add -A`, do NOT commit — leave work in the tree and report the exact file list.
- `npm run test:unit` on this box has pre-existing EACCES failures (`data/browser/headless-test` is mode 0700 owned by `ui2api`, the suite runs as `me`). Environmental. Run targeted files.

## RULES
- EVERY command gets a real timeout sized to what it really does. A pipeline is minutes; a live request is up to 200s. Exit 124 is a NAMED FAILURE you report.
- Read before editing. ADD NO COMMENTS unless the code cannot be read without one; where a comment explains a HONESTY rule, write prose that names the reason. **A large comment rewrite inside a live constant is a real hazard — a previous lane silently deleted a `const` line that way and only `tsc` caught it.**
- Never fabricate a verification, a test pass, or a measurement.

## DELIVER
1. **Deploy proof FIRST**: pipeline id, `deploy` job status, `liveness.build.commit`, and the `grep -c` count. If this failed, LEAD with that and stop — a measurement of the old binary is worse than no measurement.
2. Your answer to the question in section 2, and the reasoning.
3. What you changed, and how the claim `live` makes is now TRUE under every reachable state.
4. The hermetic pin: the worker's own page unreachable AND a neighbour's page reachable — RED before, GREEN after, quoted.
5. The live re-measurement: the concurrent `/status` + `/json/list` samples with timestamps, and whether the two now AGREE or DISAGREE. Raw evidence.
6. Explicit proof you did NOT regress GOAL 156/157, with the gates you ran.
7. Commands run and real output.
8. Files changed.
9. What you could NOT prove, named plainly.
