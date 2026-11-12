You are an L1 goal-agent in /home/me/Documents/projects/ui2api. You own EXACTLY ONE goal (GOAL 171) end to end. Do NOT expand, do NOT spawn subagents. **A previous lane at this goal was dispatched and exited without producing any work — most likely it waited on the deploy and was cut off. Do NOT block on CI: the code fix does not depend on it, so do the CODE work first and observe afterwards.**

## THE GOAL (from .brain/verbatim-goals.md, ROUND N+112)

GOAL 171: **the worker-health probe can be answered by ANOTHER worker's page — the fix is deployed nowhere and is provably insufficient as written.**

## 1. WHAT IS MEASURED, AND WHAT IS PROVABLE FROM CODE

- **The GOAL 169 fix is NOT DEPLOYED.** CI 823 died in `get_sources` (TLS `unexpected eof`, exit 128); `verify`/`deploy` were skipped; `/health` still reports `5168940`; `grep -c WORKER_PROBE_TIMEOUT_MS /opt/ui2api/dist/prompt/pool.js` = **0**. The fix is in the tree but running nowhere.
- **The original finding REPRODUCED on a different site.** 12 concurrent samples over ~58s: `/status` reported `venice=live copilot=live` on **12 of 12**, while CDP (`http://127.0.0.1:9222/json/list`) listed **no copilot target on any sample** (pages present: venice.ai, kimi.ai, claude.ai/login, about:blank). `/status` also showed the sweep had just evicted 2 dead idle pages and respawned 2.
- **The cause is provable from the code alone.** `contexts: 1`, `ctx[0] pages=4` — the driver's context is the **SHARED** browser context, so `candidates = [page, ...ctx.pages()]` in `isWorkerUsable` (`src/prompt/pool.ts`) reaches pages belonging to **other** workers. **A neighbour's `about:blank` (2.4ms) can answer a round-trip on this worker's behalf.** GOAL 169 traded a check that measured the wrong object (the context) for one that can be answered by a **different** object.

## 2. THE QUESTION TO ANSWER HONESTLY

**When the driver's own page cannot answer, is a neighbour's page an acceptable proxy for "this worker is usable"?** Two acceptable resolutions; you pick and justify:

- **Fix the attribution.** Probe ONLY the worker's own page. If it cannot answer, the worker is not usable. A driver handle carrying only a context is then explicitly not-probeable, and that is recorded rather than papered over with a fallback.
- **Accept the proxy and NARROW THE CLAIM.** `live` then means "some page in this worker's context answered"; the field's docs say exactly that; consumers are told. A weaker true claim beats a strong false one.

Precedent in the same file: `pool.ts:459` says in prose *"A context count is NOT liveness: Playwright returns the cached list after a disconnect"* — and the **browser** probe honours it. A second proxy is the same error in a different hat. **Silently keeping the strong claim is not an option.**

## 3. DO THE CODE WORK FIRST — do not block on CI

CI is the deploy lane and it is not yours to wait on. Implement the attribution fix and the hermetic pin now. A pipeline for HEAD is running; the live observation in section 4 is the only part that needs the deploy, and **if the deploy has not landed by the time your code work is done, report that the live confirmation is outstanding rather than measuring the old binary.** A previous lane correctly used zero live requests for exactly this reason, and that was the right call.

## 4. THE LIVE RE-MEASUREMENT, ONLY IF THE DEPLOY HAS LANDED

Check first: `GET /health → liveness.build.commit` equals HEAD **and** `grep -c WORKER_PROBE_TIMEOUT_MS /opt/ui2api/dist/prompt/pool.js` > 0. **If either fails, do not measure — report the live confirmation as outstanding.**

If it has landed: fire a request for a site that showed the disagreement (`copilot` is the measured one, `v0` the original) while sampling `GET /status` and `http://127.0.0.1:9222/json/list` CONCURRENTLY on a real interval, with timestamps, for the duration. You are looking for the two signals to **AGREE**. Report raw samples, not a summary.

A challenge on a real logged-in account is the one failure this project cannot undo: serial only, never concurrent, never fire into a busy pool (poll `/status` until `busy == 0 && queued == 0` first). **At most 4 live requests; say how many you used.**

## HONESTY CONSTRAINTS (binding)

- **Do not weaken the claim to make the disagreement disappear.** If the honest resolution is that `live` means something weaker, narrow the name and the docs to the weaker truth, rather than finding a proxy that makes the strong claim true.
- **If the live disagreement persists, that IS the finding.** Report it rather than re-sampling until it looks better. Three samples proving agreement and one proving disagreement are not the same evidence, and reporting only the flattering one is the failure this repo keeps paying for.
- **Never fabricate a measurement.** Every number comes from a command you ran and quoted.
- Do NOT restart the daemon by hand, do NOT kill workers, do NOT modify anything under `/opt/ui2api`, do NOT touch `data/` or the vault.

## FILES

- You own: `src/prompt/pool.ts` (the probe and its comment), `test/status-honesty.test.ts` (the hermetic pin), `scripts/audit/model-answers-audit-2026-09-30.md` (APPEND a dated section; prior sections are history — the contrast between sweeps is the evidence), and any doc that describes what `live` means.
- You must NOT edit: `test/pool-deadline.test.ts` and `test/pool-refusal-truth.test.ts` (they carry doubles exposing `evaluate` only on `ctx.pages()[0]`, and a previous lane hit exactly that and widened its candidate list instead of editing them — **read them and work within them**), `test/pool-watchdog-fairness.test.ts`, `test/build-identity-and-health-stuckness.test.ts`, `src/prompt/driver.ts` (its `pageAlive` is the precedent — read, do not change), `src/prompt/registry.ts`, `src/prompt/openai.ts`, `src/prompt/http.ts`, `src/prompt/verification-class.ts`, `src/runtime/dom-primitives.ts`, `src/profile/profile.ts`, `capabilities/**`, and `.brain/**`.
- If you add a NEW test file it MUST be wired into `scripts["test:unit"]` in package.json AND README's unit-test file count updated. Prefer extending `test/status-honesty.test.ts`.
- Scratch scripts go OUTSIDE the repo (e.g. `/tmp`) or in a directory you delete before reporting.
- Repo state: committed at `3d3be7c`, tree clean. Do NOT `git add -A`, do NOT commit — leave work in the tree and report the exact file list.
- `npm run test:unit` has pre-existing EACCES failures (`data/browser/headless-test` is mode 0700 owned by `ui2api`, the suite runs as `me`). Environmental. Run targeted files.

## RULES
- EVERY command gets a real timeout sized to what it really does. Exit 124 is a NAMED FAILURE you report.
- Read before editing. ADD NO COMMENTS unless the code cannot be read without one. **A large comment rewrite inside a live constant is a real hazard — a previous lane silently deleted a `const` line that way and only `tsc` caught it.**

## DELIVER
1. Your answer to section 2, and the reasoning.
2. What you changed, and how the claim `live` makes is now TRUE under every reachable state.
3. The hermetic pin: the worker's own page unreachable AND a neighbour's page reachable — RED before, GREEN after, quoted.
4. **The live re-measurement, or an explicit statement that the deploy had not landed and the live confirmation is OUTSTANDING** (with the two `grep`/`liveness` checks quoted either way). Raw samples if you have them.
5. Explicit proof you did NOT regress GOAL 156/157, with the gates you ran.
6. Commands run and real output.
7. Files changed.
8. What you could NOT prove, named plainly.
