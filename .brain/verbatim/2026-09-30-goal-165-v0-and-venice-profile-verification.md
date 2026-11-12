You are an L1 goal-agent in /home/me/Documents/projects/ui2api. You own EXACTLY ONE goal (GOAL 165) end to end. Do NOT expand into a neighbour's goal, do NOT spawn subagents. Read only what you need and act early — the tree is clean and everything is committed at 5168940.

## THE GOAL (from .brain/verbatim-goals.md, ROUND N+112)

GOAL 165: the two profile fixes from GOAL 163 are DIAGNOSED BUT UNVERIFIED — and the fix for v0 rests on a bundle, not on the page.

**A selector that never ran is a hypothesis.** Two selectors now sit in `capabilities/v0/profile.json` and `capabilities/venice/profile.json` that have never served a request:
- **venice**: `div[class~="assistant"] [class*="prose"]` — live-proven against the real DOM to match exactly one node (the `PONG`) and exclude the user bubble and the footer, but NOT request-proven.
- **v0**: the activity/timeline attribute markers — **BUNDLE-DERIVED ONLY.** The one attempt to capture the live DOM attached to a stale landing-page pool tab (`v0.app/`, zero rows) instead of the driven `/chat` tab, so v0's selectors have never met the page they are supposed to describe.

## WHAT IT TAKES

1. **Deploy the current tree.** HEAD is already pushed at `5168940`. Poll `GITLAB_HOST=gitlab.pubg-sell.ir timeout -k 5 60 glab api "projects/5/pipelines?ref=main&per_page=1"` and the jobs endpoint until the **`deploy`** job is `success`. A pipeline id proves a job was CREATED, not that it passed. **This wait is the one legitimately blocking part of the goal** — the whole point is to measure the DEPLOYED service. Everything else, do in bounded steps.
2. **Confirm the running binary is the new one before measuring**: `GET /health` -> `liveness.build.commit` must be the new HEAD, and `grep -c` the deployed `dist` for a marker unique to this build. **If the stamp has not moved, STOP and report that — do not measure the old binary and call it a result.** That check is the lesson of GOAL 157.
3. **Re-measure `v0` and `venice`** — serially, one at a time, never concurrent. Before each request poll `GET /status` until `busy == 0 && queued == 0` (bounded, re-check; never fire into a busy pool). Use the same exact-token probe (`Reply with exactly: PONG`) so the result is comparable with the 2026-09-30 sweep. The harness is `scripts/audit/measure-models.mjs`; the prior sweep's method is `scripts/audit/model-answers-audit-2026-09-30.md` §2, and the addendum in §8 records what was measured last.
4. **Bracket the sweep with the `duckduckgo` control — probe it FIRST and LAST.** It answered 200 at both ends last time, which is what made both non-answers attributable to the models rather than the daemon. Without that bracket your two measurements cannot be attributed. This is not optional.
5. **Capture the DRIVEN tab's DOM this time — `/chat`, not the landing page.** That is the specific reason the last attempt failed: it attached to a stale pool tab. Find the tab the driver actually drove (the pool exposes worker state; `busyMs` and the page url/title are on `/status`) and capture THAT. This is the only way v0's selectors stop being a bundle hypothesis. Read-only CDP is fine and is what the last lane did successfully for venice.

## THE OUTCOMES — all three acceptable, all must be reported

- **Both answer with the real token.** The record upgrades honestly, and the unverified-selector residual is discharged.
- **Either returns the NAMED `non-answer` refusal.** The gate works and the site genuinely does not answer — a DIFFERENT and BETTER finding than "silently wrong", and it must be reported as such, not as a failure.
- **Either still returns a 2xx with wrong text, or now matches ZERO nodes.** The selectors are wrong. **The honest response is to find out why — not to widen them until the string matches.** A profile edit made to make a measurement pass is the exact failure this goal exists to catch.

## HONESTY CONSTRAINTS (binding)

- **A profile edit made to make a measurement pass is the failure this goal exists to catch.** The selectors are hypotheses until a round trip confirms them.
- The operator's standing rule: **a challenge on a real logged-in account is the one failure this project cannot undo.** Serial only, two models, never concurrent, at most one retry each, never fire into a busy pool. At most ~6 live requests for the whole goal, and say how many you used.
- The sweep is a DATED RECORD, never a CI test. A browser round trip per model would be flaky forever.
- **Never fabricate a round trip.** A timeout is reported with its numbers; an unmeasurable thing is named.
- If the deploy is not possible or the stamp does not move, that is a NAMED OUTCOME to report — not a reason to measure the old binary anyway.

## FILES

- You own: `capabilities/model-verification.json`, `capabilities/v0/profile.json` and `capabilities/venice/profile.json` (ONLY for a DIAGNOSED correction, with the cause written down — never a widened selector chosen because it made the string match), and `scripts/audit/model-answers-audit-2026-09-30.md` (APPEND a new dated section; the prior sections are history and must not be rewritten — the contrast between sweeps is itself the evidence).
- You must NOT edit: `src/**`, `test/**`, and `.brain/verbatim-goals.md` (the orchestrator owns the index). The GOAL-160 gate and the GOAL-163 class vocabulary are pinned and correct; **changing a gate to pass your measurement is the exact failure this goal exists to catch.** If you believe a gate is wrong, REPORT it.
- Scratch scripts go OUTSIDE the repo (e.g. `/tmp`) or in a directory you delete before reporting. Do not leave a `.tmp-*` directory in the tree.
- Repo state: committed at `5168940`, tree clean. Do NOT `git add -A`, do NOT commit — leave work in the tree and report the exact file list.

## RULES
- EVERY command gets a real timeout sized to what it really does. A pipeline is minutes: `timeout -k 10 900 glab api ...` or a short poll loop with real sleeps, never an open-ended wait. Exit 124 is a NAMED FAILURE you report.
- Never fabricate a verification, a test pass, or a measurement.

## DELIVER
1. Deploy evidence: pipeline id, `deploy` job status, the `liveness.build.commit` stamp and the `grep -c` count proving the running binary is the new one. If this failed, LEAD with that.
2. Per model: exact request, HTTP status, measured ms, pool state at request time, and the response body or its first 200 chars.
3. The `duckduckgo` control, first and last, with the same fields.
4. **The driven-tab DOM capture for v0** — what the page actually showed, which selectors matched and which did not. If the capture failed again, say so plainly; that is a finding, not an inconvenience.
5. Which of the three outcomes it was, per model, stated plainly.
6. The record rewrite: exact new `class` / `measuredAt` / `evidence` / `daemonCommit` per model — read from the service, never typed — and confirmation that `ANSWERS` did not gain a row without a real measured answer.
7. Live requests used, out of the budget.
8. What you could NOT measure, named plainly.
